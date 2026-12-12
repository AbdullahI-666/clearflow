export interface FieldErrorMap {
  [field: string]: string;
}

const OBVIOUS_FAKES = new Set(['0000000000000', '1234567890123']);

export function validateCnicClient(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'CNIC number is required.';
  if (!/^\d{5}-\d{7}-\d$/.test(trimmed) && !/^\d{13}$/.test(trimmed)) {
    return 'CNIC must be 13 digits (e.g. 35202-1234567-1 or 3520212345671).';
  }
  const digits = trimmed.replace(/-/g, '');
  if (!/^[1-8]/.test(digits)) {
    return 'CNIC first digit must be between 1 and 8.';
  }
  if (/^(\d)\1{12}$/.test(digits) || OBVIOUS_FAKES.has(digits)) {
    return 'Please enter a valid Pakistani CNIC number.';
  }
  return null;
}

export function validatePkMobileClient(raw: string): string | null {
  const compact = (raw || '').trim().replace(/[\s-]/g, '');
  if (!compact) return 'Mobile number is required.';
  if (!/^\+923\d{9}$/.test(compact) && !/^03\d{9}$/.test(compact)) {
    return 'Use 03XX-XXXXXXX, 03XXXXXXXXX, or +923XXXXXXXXX.';
  }
  return null;
}

export function validateImageFileClient(file: File | null, label: string, required: boolean): string | null {
  if (!file) {
    return required ? `${label} (JPG or PNG, max 5 MB) is required.` : null;
  }
  const validType = file.type === 'image/jpeg' || file.type === 'image/png';
  if (!validType) {
    return `${label} must be a JPG or PNG file.`;
  }
  if (file.size > 5 * 1024 * 1024) {
    return `${label} must not exceed 5 MB.`;
  }
  return null;
}
