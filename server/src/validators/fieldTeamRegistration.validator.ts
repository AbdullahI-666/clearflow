import { normalizeAndValidateCnic, normalizeAndValidatePkMobile } from '../utils/cnic.js';
import { detectImageTypeFromBuffer, MAX_IMAGE_BYTES } from '../utils/privateUploads.js';

export interface FieldError {
  field: string;
  message: string;
}

export interface ValidatedFieldTeamPayload {
  name: string;
  cnic: string;
  cnicGender: 'Male' | 'Female';
  phone: string;
  email: string;
  password: string;
  serviceCategories: string[];
  city: string;
  experienceYears: string;
  address: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  applicantNote: string;
  consentAccepted: boolean;
}

export function validateFieldTeamRegistration(
  body: Record<string, any>,
  files?: {
    cnicFront?: Express.Multer.File[];
    cnicBack?: Express.Multer.File[];
    profilePhoto?: Express.Multer.File[];
  }
): { valid: boolean; errors: FieldError[]; data?: ValidatedFieldTeamPayload } {
  const errors: FieldError[] = [];

  // 1. Full name: letters, spaces, dots and hyphens, 3 to 60 characters
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!/^[A-Za-z.\- ]{3,60}$/.test(name)) {
    errors.push({
      field: 'name',
      message: 'Full name must be 3 to 60 characters using letters, spaces, dots, or hyphens only.',
    });
  }

  // 2. CNIC
  const cnicRes = normalizeAndValidateCnic(body.cnic);
  if (!cnicRes.valid) {
    errors.push({ field: 'cnic', message: cnicRes.message || 'Invalid CNIC number.' });
  }

  // 3. Mobile number
  const phoneRes = normalizeAndValidatePkMobile(body.phone);
  if (!phoneRes.valid) {
    errors.push({ field: 'phone', message: phoneRes.message || 'Invalid Pakistani mobile number.' });
  }

  // 4. Email
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address.' });
  }

  // 5. Password: at least 8 characters with a letter and a number + confirmPassword
  const password = typeof body.password === 'string' ? body.password : '';
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
    errors.push({
      field: 'password',
      message: 'Password must be at least 8 characters and include at least one letter and one number.',
    });
  }
  const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
  if (confirmPassword !== password) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match.' });
  }

  // 6. Service categories (one or more)
  let rawCats: unknown = body.serviceCategories ?? body.categories;
  if (typeof rawCats === 'string') {
    const s = rawCats.trim();
    if (s.startsWith('[')) {
      try {
        rawCats = JSON.parse(s);
      } catch {
        rawCats = s.split(',').map((x) => x.trim()).filter(Boolean);
      }
    } else {
      rawCats = s.split(',').map((x) => x.trim()).filter(Boolean);
    }
  }
  const serviceCategories = Array.isArray(rawCats)
    ? Array.from(new Set(rawCats.map((c) => String(c).trim()).filter(Boolean)))
    : [];
  if (serviceCategories.length === 0) {
    errors.push({ field: 'serviceCategories', message: 'Select at least one service category.' });
  }

  // 7. City / working area
  const city = typeof body.city === 'string' ? body.city.trim() : '';
  if (!city || city.length < 2 || city.length > 80) {
    errors.push({ field: 'city', message: 'City / working area is required.' });
  }

  // 8. CNIC front photo (compulsory: JPG/PNG by magic bytes, max 5 MB)
  const frontFile = files?.cnicFront?.[0];
  if (!frontFile) {
    errors.push({ field: 'cnicFront', message: 'CNIC front photo (JPG or PNG, max 5 MB) is required.' });
  } else {
    if (frontFile.size > MAX_IMAGE_BYTES) {
      errors.push({ field: 'cnicFront', message: 'CNIC front photo must not exceed 5 MB.' });
    } else if (!detectImageTypeFromBuffer(frontFile.buffer)) {
      errors.push({ field: 'cnicFront', message: 'CNIC front photo must be a valid JPG or PNG image.' });
    }
  }

  // 9. Consent checkbox
  const consentAccepted = body.consent === true || body.consent === 'true' || body.consent === 'on';
  if (!consentAccepted) {
    errors.push({
      field: 'consent',
      message: 'You must confirm the information is correct and agree to verification.',
    });
  }

  // Optional fields
  const backFile = files?.cnicBack?.[0];
  if (backFile) {
    if (backFile.size > MAX_IMAGE_BYTES) {
      errors.push({ field: 'cnicBack', message: 'CNIC back photo must not exceed 5 MB.' });
    } else if (!detectImageTypeFromBuffer(backFile.buffer)) {
      errors.push({ field: 'cnicBack', message: 'CNIC back photo must be a valid JPG or PNG image.' });
    }
  }

  const profileFile = files?.profilePhoto?.[0];
  if (profileFile) {
    if (profileFile.size > MAX_IMAGE_BYTES) {
      errors.push({ field: 'profilePhoto', message: 'Profile photo must not exceed 5 MB.' });
    } else if (!detectImageTypeFromBuffer(profileFile.buffer)) {
      errors.push({ field: 'profilePhoto', message: 'Profile photo must be a valid JPG or PNG image.' });
    }
  }

  let experienceYears = '';
  if (body.experienceYears !== undefined && String(body.experienceYears).trim() !== '') {
    const rawExp = String(body.experienceYears).trim();
    if (!/^\d+$/.test(rawExp)) {
      errors.push({ field: 'experienceYears', message: 'Years of experience must be a whole number (0 to 50).' });
    } else {
      const n = Number(rawExp);
      if (n < 0 || n > 50) {
        errors.push({ field: 'experienceYears', message: 'Years of experience must be between 0 and 50.' });
      } else {
        experienceYears = String(n);
      }
    }
  }

  const address = typeof body.address === 'string' ? body.address.trim() : '';
  if (address.length > 200) {
    errors.push({ field: 'address', message: 'Home address must be 200 characters or fewer.' });
  }

  const emergencyContactName =
    typeof body.emergencyContactName === 'string' ? body.emergencyContactName.trim() : '';
  if (emergencyContactName.length > 80) {
    errors.push({ field: 'emergencyContactName', message: 'Emergency contact name is too long.' });
  }

  let emergencyContactPhone = '';
  if (body.emergencyContactPhone !== undefined && String(body.emergencyContactPhone).trim() !== '') {
    const emPhoneRes = normalizeAndValidatePkMobile(String(body.emergencyContactPhone));
    if (!emPhoneRes.valid) {
      errors.push({
        field: 'emergencyContactPhone',
        message: emPhoneRes.message || 'Invalid emergency contact mobile number.',
      });
    } else {
      emergencyContactPhone = emPhoneRes.normalized || '';
    }
  }

  const applicantNote = typeof body.note === 'string'
    ? body.note.trim()
    : typeof body.applicantNote === 'string'
    ? body.applicantNote.trim()
    : '';
  if (applicantNote.length > 300) {
    errors.push({ field: 'note', message: 'Note to administrator must be 300 characters or fewer.' });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: [],
    data: {
      name,
      cnic: cnicRes.normalized!,
      cnicGender: cnicRes.gender!,
      phone: phoneRes.normalized!,
      email,
      password,
      serviceCategories,
      city,
      experienceYears,
      address,
      emergencyContactName,
      emergencyContactPhone,
      applicantNote,
      consentAccepted,
    },
  };
}
