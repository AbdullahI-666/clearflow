export interface CnicValidationResult {
  valid: boolean;
  normalized?: string;
  formatted?: string;
  masked?: string;
  gender?: 'Male' | 'Female';
  message?: string;
}

const OBVIOUS_FAKE_CNICS = new Set(['0000000000000', '1234567890123']);

/**
 * Validates and normalizes a Pakistani CNIC.
 * Accepts 12345-1234567-1 or 13 digits without dashes.
 * Stores 13 digits, displays formatted (12345-1234567-1) or masked (12345-*******-1).
 */
export function normalizeAndValidateCnic(rawInput: unknown): CnicValidationResult {
  if (typeof rawInput !== 'string') {
    return { valid: false, message: 'CNIC number is required.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, message: 'CNIC number is required.' };
  }

  const withDashes = /^\d{5}-\d{7}-\d$/.test(trimmed);
  const plainDigits = /^\d{13}$/.test(trimmed);
  if (!withDashes && !plainDigits) {
    return {
      valid: false,
      message: 'CNIC must be 13 digits (e.g. 35202-1234567-1 or 3520212345671).',
    };
  }

  const digits = trimmed.replace(/-/g, '');

  if (!/^[1-8]/.test(digits)) {
    return {
      valid: false,
      message: 'CNIC first digit must be between 1 and 8 (valid province/region code).',
    };
  }

  if (/^(\d)\1{12}$/.test(digits) || OBVIOUS_FAKE_CNICS.has(digits)) {
    return {
      valid: false,
      message: 'Please enter a valid Pakistani CNIC number.',
    };
  }

  const lastDigit = parseInt(digits[12], 10);
  const gender: 'Male' | 'Female' = lastDigit % 2 === 1 ? 'Male' : 'Female';
  const formatted = `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
  const masked = `${digits.slice(0, 5)}-*******-${digits.slice(12)}`;

  return {
    valid: true,
    normalized: digits,
    formatted,
    masked,
    gender,
  };
}

export function formatCnic(digits?: string | null): string {
  if (!digits) return '';
  const clean = String(digits).replace(/-/g, '');
  if (!/^\d{13}$/.test(clean)) return String(digits);
  return `${clean.slice(0, 5)}-${clean.slice(5, 12)}-${clean.slice(12)}`;
}

export function maskCnic(digits?: string | null): string {
  if (!digits) return '';
  const clean = String(digits).replace(/-/g, '');
  if (!/^\d{13}$/.test(clean)) return '***';
  return `${clean.slice(0, 5)}-*******-${clean.slice(12)}`;
}

/**
 * Normalizes Pakistani mobile numbers (03XX-XXXXXXX, 03XXXXXXXXX, +923XXXXXXXXX) to +923XXXXXXXXX.
 */
export function normalizeAndValidatePkMobile(rawInput: unknown): { valid: boolean; normalized?: string; message?: string } {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return { valid: false, message: 'Mobile number is required.' };
  }
  const compact = rawInput.trim().replace(/[\s-]/g, '');
  if (/^\+923\d{9}$/.test(compact)) {
    return { valid: true, normalized: compact };
  }
  if (/^03\d{9}$/.test(compact)) {
    return { valid: true, normalized: `+92${compact.slice(1)}` };
  }
  return {
    valid: false,
    message: 'Enter a valid Pakistani mobile number (03XX-XXXXXXX, 03XXXXXXXXX, or +923XXXXXXXXX).',
  };
}
