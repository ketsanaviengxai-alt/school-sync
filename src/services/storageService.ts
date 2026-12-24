import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthAccount, PersistedSchoolData } from '../types';
import { detectRoleFromId } from '../utils/idHelpers';

/**
 * Storage Service Layer (AsyncStorage) — Persists D1–D17 school data & auth session.
 * Clean repository interface so Firebase / REST API can be swapped in later.
 */

const DATA_STORAGE_KEY = '@tanmixay_school_sync_data_v6';
const SESSION_STORAGE_KEY = '@tanmixay_school_sync_session_v6';
const LEGACY_DATA_STORAGE_KEY = '@tanmixay_school_sync_data_v5';
const LEGACY_SESSION_STORAGE_KEY = '@tanmixay_school_sync_session_v5';

export const CURRENT_SCHEMA_VERSION = 6;
export const DEFAULT_TUITION_FEE = 500000; // LAK per semester registration

/** v5 → v6: registrations gain verification + payment fields. */
function migrateV5ToV6(data: PersistedSchoolData): PersistedSchoolData {
  return {
    ...data,
    version: CURRENT_SCHEMA_VERSION,
    registrations: (data.registrations ?? []).map((r) => ({
      ...r,
      verificationStatus: r.verificationStatus ?? 'verified',
      paymentStatus: r.paymentStatus ?? 'paid',
      amountDue: r.amountDue ?? DEFAULT_TUITION_FEE,
      amountPaid: r.amountPaid ?? DEFAULT_TUITION_FEE,
    })),
  };
}

export interface SchoolStorageRepository {
  loadData(): Promise<PersistedSchoolData | null>;
  saveData(data: PersistedSchoolData): Promise<void>;
  clearData(): Promise<void>;
  loadSession(): Promise<AuthAccount | null>;
  saveSession(account: AuthAccount | null): Promise<void>;
}

export const storageService: SchoolStorageRepository = {
  async loadData(): Promise<PersistedSchoolData | null> {
    try {
      const raw = await AsyncStorage.getItem(DATA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PersistedSchoolData;
        return parsed?.version === CURRENT_SCHEMA_VERSION ? parsed : null;
      }
      // Migrate legacy v5 snapshot, if any
      const legacyRaw = await AsyncStorage.getItem(LEGACY_DATA_STORAGE_KEY);
      if (!legacyRaw) return null;
      const legacy = JSON.parse(legacyRaw) as PersistedSchoolData;
      if (!legacy || legacy.version !== 5) return null;
      const migrated = migrateV5ToV6(legacy);
      await AsyncStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(migrated));
      await AsyncStorage.removeItem(LEGACY_DATA_STORAGE_KEY);
      return migrated;
    } catch (err) {
      console.warn('[storageService] Failed to load school data:', err);
      return null;
    }
  },

  async saveData(data: PersistedSchoolData): Promise<void> {
    try {
      await AsyncStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('[storageService] Failed to save school data:', err);
    }
  },

  async clearData(): Promise<void> {
    try {
      await AsyncStorage.removeItem(DATA_STORAGE_KEY);
      await AsyncStorage.removeItem(LEGACY_DATA_STORAGE_KEY);
    } catch (err) {
      console.warn('[storageService] Failed to clear school data:', err);
    }
  },

  async loadSession(): Promise<AuthAccount | null> {
    try {
      const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthAccount;
      if (!parsed?.identifier) return null;
      const detected = detectRoleFromId(parsed.identifier);
      if (!detected.role || detected.role !== parsed.role) {
        return null;
      }
      return { ...parsed, identifier: detected.normalizedId };
    } catch (err) {
      console.warn('[storageService] Failed to load auth session:', err);
      return null;
    }
  },

  async saveSession(account: AuthAccount | null): Promise<void> {
    try {
      if (!account) {
        await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
        await AsyncStorage.removeItem(LEGACY_SESSION_STORAGE_KEY);
        return;
      }
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } catch (err) {
      console.warn('[storageService] Failed to save auth session:', err);
    }
  },
};
