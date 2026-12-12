import fs from 'fs';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { dbQuery } from '../config/db.js';
import { IN_MEMORY_USERS, mapRow, savePersistedUsers } from '../services/auth.service.js';
import { formatCnic, maskCnic } from '../utils/cnic.js';
import { resolvePrivateImagePath } from '../utils/privateUploads.js';
import * as notifService from '../services/notification.service.js';

function isFieldTeamUser(u: any): boolean {
  const r = String(u?.role || '').toLowerCase();
  return r === 'fieldteam' || r === 'field_team' || r === 'worker';
}

async function loadAllFieldTeamApplicants(): Promise<any[]> {
  const byEmail = new Map<string, any>();

  try {
    const rows = await dbQuery(
      `SELECT * FROM users WHERE role = 'FieldTeam' ORDER BY created_at DESC`
    );
    if (rows) {
      for (const r of rows) {
        const mapped = mapRow(r);
        if (mapped) byEmail.set(mapped.email.toLowerCase(), mapped);
      }
    }
  } catch (_) {}

  for (const u of IN_MEMORY_USERS) {
    if (isFieldTeamUser(u)) {
      const key = String(u.email || '').toLowerCase();
      if (!byEmail.has(key)) {
        byEmail.set(key, u);
      }
    }
  }

  return Array.from(byEmail.values());
}

async function findApplicantById(id: string): Promise<any | null> {
  const mem = IN_MEMORY_USERS.find(
    (u) => isFieldTeamUser(u) && (String(u._id) === String(id) || String((u as any).id) === String(id))
  );
  if (mem) return mem;

  try {
    const rows = await dbQuery(
      `SELECT * FROM users WHERE id::text = $1 AND role = 'FieldTeam' LIMIT 1`,
      [id]
    );
    if (rows && rows.length > 0) return mapRow(rows[0]);
  } catch (_) {}
  return null;
}

export const listRegistrations = async (req: AuthRequest, res: Response) => {
  const statusFilter = String(req.query.status || 'all').toLowerCase();
  const all = await loadAllFieldTeamApplicants();

  const normalized = all.map((u) => {
    const regStatus = (u.registrationStatus || 'approved').toLowerCase();
    return {
      _id: u._id || u.id,
      id: u._id || u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      city: u.city || '',
      serviceCategories: u.serviceCategories || [],
      experienceYears: u.experienceYears || '',
      maskedCnic: u.cnic ? maskCnic(u.cnic) : 'Not provided',
      registrationStatus: regStatus,
      rejectionReason: u.rejectionReason || '',
      reviewedBy: u.reviewedBy || null,
      reviewedAt: u.reviewedAt || null,
      createdAt: u.createdAt || u.registeredAt || new Date(),
    };
  });

  const pendingCount = normalized.filter((u) => u.registrationStatus === 'pending').length;
  const filtered =
    statusFilter === 'pending' || statusFilter === 'approved' || statusFilter === 'rejected'
      ? normalized.filter((u) => u.registrationStatus === statusFilter)
      : normalized;

  res.json(
    ApiResponse.success(
      {
        registrations: filtered,
        counts: {
          pending: pendingCount,
          approved: normalized.filter((u) => u.registrationStatus === 'approved').length,
          rejected: normalized.filter((u) => u.registrationStatus === 'rejected').length,
          total: normalized.length,
        },
      },
      'Field team registrations retrieved'
    )
  );
};

export const getPendingCount = async (_req: AuthRequest, res: Response) => {
  const all = await loadAllFieldTeamApplicants();
  const pendingCount = all.filter(
    (u) => (u.registrationStatus || 'approved').toLowerCase() === 'pending'
  ).length;
  res.json(ApiResponse.success({ pendingCount }, 'Pending registration count retrieved'));
};

export const getRegistrationDetail = async (req: AuthRequest, res: Response) => {
  const applicant = await findApplicantById(String(req.params.id));
  if (!applicant) {
    throw new ApiError(404, 'Field team registration not found');
  }

  const id = applicant._id || applicant.id;
  res.json(
    ApiResponse.success(
      {
        _id: id,
        id,
        name: applicant.name,
        email: applicant.email,
        phone: applicant.phone,
        city: applicant.city || '',
        address: applicant.address || '',
        serviceCategories: applicant.serviceCategories || [],
        experienceYears: applicant.experienceYears || '',
        cnic: applicant.cnic ? formatCnic(applicant.cnic) : '',
        maskedCnic: applicant.cnic ? maskCnic(applicant.cnic) : '',
        cnicGender: applicant.cnicGender || '',
        emergencyContactName: applicant.emergencyContactName || '',
        emergencyContactPhone: applicant.emergencyContactPhone || '',
        applicantNote: applicant.applicantNote || '',
        consentAccepted: Boolean(applicant.consentAccepted),
        registrationStatus: (applicant.registrationStatus || 'approved').toLowerCase(),
        rejectionReason: applicant.rejectionReason || '',
        reviewedBy: applicant.reviewedBy || null,
        reviewedAt: applicant.reviewedAt || null,
        hasCnicFront: Boolean(applicant.cnicFrontPath),
        hasCnicBack: Boolean(applicant.cnicBackPath),
        hasProfilePhoto: Boolean(applicant.profilePhotoPath),
        createdAt: applicant.createdAt || applicant.registeredAt,
      },
      'Registration details retrieved'
    )
  );
};

export const getPrivateFile = async (req: AuthRequest, res: Response) => {
  const applicant = await findApplicantById(String(req.params.id));
  if (!applicant) {
    throw new ApiError(404, 'Field team registration not found');
  }

  const fileType = String(req.params.type || '').toLowerCase();
  let relPath: string | undefined;
  if (fileType === 'front') relPath = applicant.cnicFrontPath;
  else if (fileType === 'back') relPath = applicant.cnicBackPath;
  else if (fileType === 'profile') relPath = applicant.profilePhotoPath;
  else throw new ApiError(400, 'Invalid file type requested');

  const fullPath = resolvePrivateImagePath(relPath);
  if (!fullPath) {
    throw new ApiError(404, 'Requested document not found');
  }

  const ext = fullPath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';
  res.setHeader('Content-Type', ext);
  res.setHeader('Cache-Control', 'no-store');
  res.send(fs.readFileSync(fullPath));
};

export const approveRegistration = async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  const adminId = req.user?.userId || 'admin';
  const applicant = await findApplicantById(id);
  if (!applicant) {
    throw new ApiError(404, 'Field team registration not found');
  }

  const now = new Date();
  applicant.registrationStatus = 'approved';
  applicant.rejectionReason = '';
  applicant.reviewedBy = adminId;
  applicant.reviewedAt = now;
  applicant.cnicVerified = true;
  applicant.verificationStatus = 'Verified';
  applicant.isVerified = true;
  savePersistedUsers();

  try {
    await dbQuery(
      `UPDATE users
       SET registration_status = 'approved',
           rejection_reason = '',
           reviewed_by = CASE WHEN $2 ~* '^[0-9a-f-]{36}$' THEN $2::uuid ELSE NULL END,
           reviewed_at = $3,
           cnic_verified = true,
           verification_status = 'Verified',
           is_verified = true,
           updated_at = NOW()
       WHERE id::text = $1 OR LOWER(email) = LOWER($4)`,
      [id, adminId, now, applicant.email]
    );
  } catch (_) {}

  try {
    await notifService.create({
      userId: String(applicant._id || applicant.id),
      type: 'RegistrationApproved',
      title: 'Field Team Registration Approved',
      message: 'Your ClearFlow field team registration has been approved. You can now sign in and accept jobs.',
      link: '/login',
      sendEmail: true,
      metadata: { registrationStatus: 'approved', reviewedBy: adminId, reviewedAt: now.toISOString() },
    });
  } catch (_) {}

  res.json(
    ApiResponse.success(
      {
        id: applicant._id || applicant.id,
        registrationStatus: 'approved',
        reviewedBy: adminId,
        reviewedAt: now,
      },
      'Field team registration approved'
    )
  );
};

export const rejectRegistration = async (req: AuthRequest, res: Response) => {
  const id = String(req.params.id);
  const adminId = req.user?.userId || 'admin';
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim() : '';

  if (!reason) {
    throw new ApiError(400, 'Rejection reason is required');
  }

  const applicant = await findApplicantById(id);
  if (!applicant) {
    throw new ApiError(404, 'Field team registration not found');
  }

  const now = new Date();
  applicant.registrationStatus = 'rejected';
  applicant.rejectionReason = reason;
  applicant.reviewedBy = adminId;
  applicant.reviewedAt = now;
  applicant.cnicVerified = false;
  applicant.verificationStatus = 'Rejected';
  savePersistedUsers();

  try {
    await dbQuery(
      `UPDATE users
       SET registration_status = 'rejected',
           rejection_reason = $2,
           reviewed_by = CASE WHEN $3 ~* '^[0-9a-f-]{36}$' THEN $3::uuid ELSE NULL END,
           reviewed_at = $4,
           cnic_verified = false,
           verification_status = 'Rejected',
           updated_at = NOW()
       WHERE id::text = $1 OR LOWER(email) = LOWER($5)`,
      [id, reason, adminId, now, applicant.email]
    );
  } catch (_) {}

  try {
    await notifService.create({
      userId: String(applicant._id || applicant.id),
      type: 'RegistrationRejected',
      title: 'Field Team Registration Rejected',
      message: `Your registration was rejected. Reason: ${reason}`,
      link: '/login',
      sendEmail: true,
      metadata: { registrationStatus: 'rejected', rejectionReason: reason, reviewedBy: adminId, reviewedAt: now.toISOString() },
    });
  } catch (_) {}

  res.json(
    ApiResponse.success(
      {
        id: applicant._id || applicant.id,
        registrationStatus: 'rejected',
        rejectionReason: reason,
        reviewedBy: adminId,
        reviewedAt: now,
      },
      'Field team registration rejected'
    )
  );
};
