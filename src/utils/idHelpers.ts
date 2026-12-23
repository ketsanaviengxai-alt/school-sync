import { UserRole } from '../types';

/**
 * Standardized User ID Prefixes for Tanmixay Secondary School (ມ.ສ ຕານມີໄຊ)
 * - TMX + sequential digits (e.g. TMX01, TMX02...) -> Student / Parent
 * - TCH + sequential digits (e.g. TCH01, TCH02...) -> Teacher
 * - AC  + sequential digits (e.g. AC01, AC02...)   -> Academic / Admin Staff (ວິຊາການ)
 */
export const ID_PREFIXES: Record<UserRole, string> = {
  student: 'TMX',
  teacher: 'TCH',
  admin: 'AC',
};

const ROLE_ID_PATTERNS: { role: UserRole; prefix: string; regex: RegExp }[] = [
  { role: 'student', prefix: 'TMX', regex: /^TMX0*[1-9]\d*$/ },
  { role: 'teacher', prefix: 'TCH', regex: /^TCH0*[1-9]\d*$/ },
  { role: 'admin', prefix: 'AC', regex: /^AC0*[1-9]\d*$/ },
];

export interface RoleDetectionResult {
  normalizedId: string;
  role: UserRole | null;
  error?: string;
}

/**
 * Normalizes a raw ID input by trimming whitespace and uppercasing.
 */
export function normalizeLoginId(rawInput: string): string {
  return rawInput.trim().toUpperCase();
}

/**
 * Automatically detects the user role from the ID prefix and validates format.
 * Returns a clear Lao error message when empty, missing sequential numbers, or using an unknown prefix.
 */
export function detectRoleFromId(rawInput: string): RoleDetectionResult {
  const normalizedId = normalizeLoginId(rawInput);

  if (!normalizedId) {
    return {
      normalizedId,
      role: null,
      error: 'ກະລຸນາປ້ອນລະຫັດເຂົ້າສູ່ລະບົບ ແລະ ລະຫັດຜ່ານໃຫ້ຄົບຖ້ວນ',
    };
  }

  for (const entry of ROLE_ID_PATTERNS) {
    if (entry.regex.test(normalizedId)) {
      return {
        normalizedId,
        role: entry.role,
      };
    }
  }

  const startsWithKnownPrefix = ROLE_ID_PATTERNS.some((entry) =>
    normalizedId.startsWith(entry.prefix)
  );

  if (startsWithKnownPrefix) {
    return {
      normalizedId,
      role: null,
      error: `ຮູບແບບລະຫັດ "${normalizedId}" ບໍ່ຖືກຕ້ອງ — ກະລຸນາໃສ່ຕົວເລກລຳດັບຕໍ່ທ້າຍ ເຊັ່ນ: TMX01, TCH01 ຫຼື AC01`,
    };
  }

  return {
    normalizedId,
    role: null,
    error: `ບໍ່ຮູ້ຈັກຄຳນຳໜ້າລະຫັດ "${normalizedId}" — ກະລຸນາໃຊ້ TMX (ນັກຮຽນ/ຜູ້ປົກຄອງ), TCH (ຄູ-ອາຈານ) ຫຼື AC (ວິຊາການ) ເຊັ່ນ: TMX01, TCH01, AC01`,
  };
}

/**
 * Validates whether a given code matches the expected prefix + sequential number convention for a role.
 */
export function isValidRoleCode(role: UserRole, rawCode: string): boolean {
  const result = detectRoleFromId(rawCode);
  return result.role === role;
}

/**
 * Generic sequential ID generator for all D1–D17 data stores (e.g., SUB01, AY01, GR01, CLS01, HR01, TA01, SCH01, REG01, STS01).
 */
export function generateSequentialId(
  prefix: string,
  existingIds: string[],
  minDigits = 2
): string {
  const cleanPrefix = prefix.trim().toUpperCase();
  const escapedPrefix = cleanPrefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(`^${escapedPrefix}(\\d+)$`, 'i');

  let maxNumber = 0;
  for (const id of existingIds) {
    const match = normalizeLoginId(id).match(matcher);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  }

  return `${cleanPrefix}${String(maxNumber + 1).padStart(minDigits, '0')}`;
}

/**
 * Generates the next sequential ID for a user role (e.g., TMX11, TCH05, AC03).
 */
export function generateNextSequentialCode(
  role: UserRole,
  existingCodes: string[]
): string {
  return generateSequentialId(ID_PREFIXES[role], existingCodes, 2);
}
