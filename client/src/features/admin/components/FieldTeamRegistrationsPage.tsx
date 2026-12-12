import React, { useEffect, useState } from 'react';
import { apiClient } from '@/infrastructure/api/client';
import { ENDPOINTS } from '@/infrastructure/api/endpoints';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  Eye,
  X,
  UserCheck,
  Loader2,
  FileImage,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type TabStatus = 'pending' | 'approved' | 'rejected';

interface RegistrationSummary {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  serviceCategories: string[];
  experienceYears: string;
  maskedCnic: string;
  registrationStatus: TabStatus;
  rejectionReason?: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt?: string;
}

interface RegistrationDetail extends RegistrationSummary {
  cnic: string;
  cnicGender?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  applicantNote?: string;
  consentAccepted?: boolean;
  hasCnicFront?: boolean;
  hasCnicBack?: boolean;
  hasProfilePhoto?: boolean;
}

export const FieldTeamRegistrationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabStatus>('pending');
  const [items, setItems] = useState<RegistrationSummary[]>([]);
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<RegistrationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [photoUrls, setPhotoUrls] = useState<{ front?: string; back?: string; profile?: string }>({});
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectBox, setShowRejectBox] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchList = async (status: TabStatus = activeTab) => {
    setLoading(true);
    try {
      const res = await apiClient.get(`${ENDPOINTS.ADMIN_FIELD_TEAM.LIST}?status=${status}`);
      if (res.data?.success) {
        setItems(res.data.data?.registrations || []);
        if (res.data.data?.counts) setCounts(res.data.data.counts);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to load field team registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(activeTab);
  }, [activeTab]);

  // Revoke object URLs when modal closes
  useEffect(() => {
    return () => {
      Object.values(photoUrls).forEach((u) => u && URL.revokeObjectURL(u));
    };
  }, [photoUrls]);

  const loadProtectedImage = async (id: string, type: 'front' | 'back' | 'profile'): Promise<string | undefined> => {
    try {
      const res = await apiClient.get(ENDPOINTS.ADMIN_FIELD_TEAM.FILE(id, type), {
        responseType: 'blob',
      });
      return URL.createObjectURL(res.data);
    } catch {
      return undefined;
    }
  };

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setShowRejectBox(false);
    setRejectReason('');
    Object.values(photoUrls).forEach((u) => u && URL.revokeObjectURL(u));
    setPhotoUrls({});
    try {
      const res = await apiClient.get(ENDPOINTS.ADMIN_FIELD_TEAM.DETAIL(id));
      if (res.data?.success) {
        const d: RegistrationDetail = res.data.data;
        setSelected(d);
        const nextPhotos: { front?: string; back?: string; profile?: string } = {};
        if (d.hasCnicFront) nextPhotos.front = await loadProtectedImage(id, 'front');
        if (d.hasCnicBack) nextPhotos.back = await loadProtectedImage(id, 'back');
        if (d.hasProfilePhoto) nextPhotos.profile = await loadProtectedImage(id, 'profile');
        setPhotoUrls(nextPhotos);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to load registration details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setActionLoading(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN_FIELD_TEAM.APPROVE(id));
      toast.success('Field team registration approved');
      setSelected(null);
      window.dispatchEvent(new CustomEvent('clearflow:registrations-updated'));
      fetchList(activeTab);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id: string) => {
    if (!rejectReason.trim()) {
      toast.error('Please enter a rejection reason');
      return;
    }
    setActionLoading(true);
    try {
      await apiClient.post(ENDPOINTS.ADMIN_FIELD_TEAM.REJECT(id), { reason: rejectReason.trim() });
      toast.success('Field team registration rejected');
      setSelected(null);
      setShowRejectBox(false);
      setRejectReason('');
      window.dispatchEvent(new CustomEvent('clearflow:registrations-updated'));
      fetchList(activeTab);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Rejection failed');
    } finally {
      setActionLoading(false);
    }
  };

  const tabs: { key: TabStatus; label: string; count: number; icon: React.ReactNode }[] = [
    { key: 'pending', label: 'Pending', count: counts.pending, icon: <Clock className="w-4 h-4" /> },
    { key: 'approved', label: 'Approved', count: counts.approved, icon: <CheckCircle2 className="w-4 h-4" /> },
    { key: 'rejected', label: 'Rejected', count: counts.rejected, icon: <XCircle className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-purple-600" />
            Field Team Registrations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review Pakistani CNIC documents and approve or reject field technician applications.
          </p>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors',
              activeTab === tab.key
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            <span
              className={cn(
                'px-2 py-0.5 rounded-full text-xs font-bold',
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700'
              )}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Registrations Table / List */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="w-5 h-5 animate-spin" />
            Loading registrations...
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No {activeTab} field team registrations found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Masked CNIC</th>
                  <th className="px-4 py-3">Mobile & City</th>
                  <th className="px-4 py-3">Skills</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-slate-500">{item.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {item.maskedCnic}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-800 dark:text-slate-200">{item.phone || '—'}</div>
                      <div className="text-xs text-slate-500">{item.city || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(item.serviceCategories || []).map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-medium"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize',
                          item.registrationStatus === 'approved' && 'bg-emerald-100 text-emerald-800',
                          item.registrationStatus === 'pending' && 'bg-amber-100 text-amber-800',
                          item.registrationStatus === 'rejected' && 'bg-red-100 text-red-800'
                        )}
                      >
                        {item.registrationStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => openDetail(item.id)}>
                        <Eye className="w-4 h-4 mr-1" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Detail Modal */}
      {(selected || detailLoading) && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Applicant Verification Details
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading || !selected ? (
              <div className="py-12 flex items-center justify-center gap-2 text-slate-500">
                <Loader2 className="w-5 h-5 animate-spin" />
                Loading applicant details...
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-slate-500 block">Full Name</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{selected.name}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Email</span>
                    <span className="font-medium">{selected.email}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Full CNIC (Admin Only)</span>
                    <span className="font-mono font-bold text-purple-700 dark:text-purple-300">
                      {selected.cnic || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Derived Gender</span>
                    <span className="font-medium">{selected.cnicGender || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Mobile</span>
                    <span className="font-medium">{selected.phone || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">City / Working Area</span>
                    <span className="font-medium">{selected.city || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Experience (Years)</span>
                    <span className="font-medium">{selected.experienceYears || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Home Address</span>
                    <span className="font-medium">{selected.address || '—'}</span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Emergency Contact</span>
                    <span className="font-medium">
                      {selected.emergencyContactName || '—'}{' '}
                      {selected.emergencyContactPhone ? `(${selected.emergencyContactPhone})` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500 block">Status</span>
                    <span className="font-semibold capitalize">{selected.registrationStatus}</span>
                  </div>
                </div>

                {selected.applicantNote && (
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 text-sm">
                    <span className="text-xs text-slate-500 block mb-1">Applicant Note</span>
                    <p>{selected.applicantNote}</p>
                  </div>
                )}

                {selected.rejectionReason && (
                  <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
                    <span className="text-xs font-semibold block mb-1">Rejection Reason</span>
                    <p>{selected.rejectionReason}</p>
                  </div>
                )}

                {selected.reviewedAt && (
                  <p className="text-xs text-slate-500">
                    Reviewed by {selected.reviewedBy || 'Admin'} at{' '}
                    {new Date(selected.reviewedAt).toLocaleString()}
                  </p>
                )}

                {/* Private CNIC / Profile Photos */}
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold flex items-center gap-1.5">
                    <FileImage className="w-4 h-4 text-purple-600" />
                    Submitted Documents (Private Storage)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {photoUrls.front && (
                      <div className="border rounded-lg p-2">
                        <span className="text-xs text-slate-500 block mb-1">CNIC Front</span>
                        <img src={photoUrls.front} alt="CNIC Front" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                    {photoUrls.back && (
                      <div className="border rounded-lg p-2">
                        <span className="text-xs text-slate-500 block mb-1">CNIC Back</span>
                        <img src={photoUrls.back} alt="CNIC Back" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                    {photoUrls.profile && (
                      <div className="border rounded-lg p-2">
                        <span className="text-xs text-slate-500 block mb-1">Profile Photo</span>
                        <img src={photoUrls.profile} alt="Profile" className="w-full h-32 object-cover rounded" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {selected.registrationStatus !== 'approved' && (
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                    {showRejectBox && (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-red-600 block">
                          Rejection Reason (Required)
                        </label>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="Explain why this application is rejected (shown to applicant)..."
                          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2.5 text-sm"
                          rows={3}
                        />
                      </div>
                    )}
                    <div className="flex flex-wrap justify-end gap-2">
                      {!showRejectBox ? (
                        <Button
                          variant="outline"
                          className="border-red-300 text-red-600 hover:bg-red-50"
                          onClick={() => setShowRejectBox(true)}
                          disabled={actionLoading}
                        >
                          Reject
                        </Button>
                      ) : (
                        <Button
                          variant="destructive"
                          onClick={() => handleReject(selected.id)}
                          disabled={actionLoading}
                        >
                          Confirm Reject
                        </Button>
                      )}
                      <Button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => handleApprove(selected.id)}
                        disabled={actionLoading}
                      >
                        {actionLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
                        Approve Field Team Member
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FieldTeamRegistrationsPage;
