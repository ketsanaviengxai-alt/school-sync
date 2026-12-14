import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthAccount, PersistedSchoolData } from '../types';

/**
 * Storage Service Layer (AsyncStorage)
 * Designed with a clean repository interface so Firebase / REST API
 * can be swapped in later without changing UI components.
 */

const DATA_STORAGE_KEY = '@tanmixay_school_sync_data_v2';
const SESSION_STORAGE_KEY = '@tanmixay_school_sync_session_v2';

export const CURRENT_SCHEMA_VERSION = 2;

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
      if (!raw) return null;
      const parsed = JSON.parse(raw) as PersistedSchoolData;
      if (!parsed || parsed.version !== CURRENT_SCHEMA_VERSION) {
        return null;
      }
      return parsed;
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
    } catch (err) {
      console.warn('[storageService] Failed to clear school data:', err);
    }
  },

  async loadSession(): Promise<AuthAccount | null> {
    try {
      const raw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw) as AuthAccount;
    } catch (err) {
      console.warn('[storageService] Failed to load auth session:', err);
      return null;
    }
  },

  async saveSession(account: AuthAccount | null): Promise<void> {
    try {
      if (!account) {
        await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
        return;
      }
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } catch (err) {
      console.warn('[storageService] Failed to save auth session:', err);
    }
  },
};
