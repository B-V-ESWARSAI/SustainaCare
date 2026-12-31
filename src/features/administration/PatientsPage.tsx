import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, UserPlus } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canAccessPatient, hasPermission } from '../../permissions/access-control';
import type { PatientRecord } from '../../types/domain';
import { EmptyState, ErrorState, LoadingSkeleton, OfflineState } from '../../components/feedback/SystemStates';

const patientSchema = z.object({
  firstName: z.string().min(2, 'First name is required.'),
  lastName: z.string().min(2, 'Last name is required.'),
  dob: z.string().optional(),
  mrn: z.string().optional(),
  ward: z.string().optional(),
  bedRoom: z.string().optional(),
  contactNumber: z.string().optional(),
  emergencyContactName: z.string().optional(),
  emergencyContactPhone: z.string().optional(),
});

type PatientForm = z.infer<typeof patientSchema>;

export const PatientsPage: React.FC = () => {
  const {
    user,
    patients,
    setPatients,
    familyLinks,
    selectedIds,
    setSelectedIds,
    recordAudit,
    pushToast,
    demoState,
    setDemoState,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'all' | 'add' | 'details') || 'all';
  const [query, setQuery] = useState('');

  const canManageAdmin = hasPermission(user, 'patient.manage.admin');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PatientForm>({
    resolver: zodResolver(patientSchema),
  });

  if (!user) return null;
  if (demoState === 'loading') return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => setDemoState('normal')} />;

  const visiblePatients = (demoState === 'empty' ? [] : patients).filter((p) => {
    if (user.role === 'facility_admin') return user.assignedFacilityIds.includes(p.facilityId);
    if (user.role === 'super_admin') return true;
    return canAccessPatient(user, p.id, familyLinks);
  });

  const filtered = visiblePatients.filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      p.id.toLowerCase().includes(q) ||
      `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
      (p.mrn?.toLowerCase().includes(q) ?? false)
    );
  });

  const selectedPatient = visiblePatients.find((p) => p.id === selectedIds.patientId) ?? null;

  const onCreate = (values: PatientForm) => {
    if (!canManageAdmin) return;
    const duplicate = patients.some(
      (p) =>
        p.firstName.toLowerCase() === values.firstName.trim().toLowerCase() &&
        p.lastName.toLowerCase() === values.lastName.trim().toLowerCase() &&
        p.dob === values.dob
    );
    if (duplicate) {
      pushToast({
        type: 'warning',
        title: 'Potential Duplicate Detected (PAT-012)',
        message: 'A patient with the same name and DOB already exists.',
      });
      return;
    }
    const newPat: PatientRecord = {
      id: `PAT-${400 + patients.length + 1}`,
      ...values,
      facilityId: user.assignedFacilityIds[0] ?? 'FAC-01',
      status: 'Active',
      assignedDeviceId: null,
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: user.name,
    };
    setPatients((prev) => [newPat, ...prev]);
    setSelectedIds((prev) => ({ ...prev, patientId: newPat.id }));
    recordAudit({
      facilityId: newPat.facilityId,
      action: 'PATIENT_REGISTERED',
      module: 'Patient Management',
      recordType: 'Patient',
      recordId: newPat.id,
      result: 'Success',
      detail: `Registered patient ${newPat.firstName} ${newPat.lastName}.`,
    });
    pushToast({ type: 'success', title: 'Patient Registered', message: `${newPat.firstName} ${newPat.lastName} (${newPat.id}) created.` });
    reset();
    setSearchParams({ tab: 'all' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {canManageAdmin && (
        <div className="sc-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
            All Patients ({visiblePatients.length})
          </button>
          <button type="button" role="tab" aria-selected={tab === 'add'} className="sc-tab" onClick={() => setSearchParams({ tab: 'add' })}>
            <UserPlus size={15} /> Add Patient
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'details'}
            className="sc-tab"
            disabled={!selectedPatient}
            onClick={() => selectedPatient && setSearchParams({ tab: 'details' })}
          >
            Patient Details
          </button>
        </div>
      )}

      {tab === 'all' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <h2>
              {user.role === 'family_member'
                ? 'Linked Patient'
                : canManageAdmin
                ? 'Facility Patients'
                : 'Assigned Patients'}
            </h2>
            <div style={{ position: 'relative', minWidth: 220, maxWidth: 320, flex: '1 1 220px' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
              <input
                type="search"
                aria-label="Search patients"
                className="sc-input"
                style={{ paddingLeft: 36, minHeight: 40 }}
                placeholder="Search ID, name, MRN..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No Patients in Scope"
              description="No authorized patients match your current scope or search."
            />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>Patient ID</th>
                    <th>Name</th>
                    <th>Ward / Room</th>
                    <th>Device</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.id}</strong></td>
                      <td>{p.firstName} {p.lastName}</td>
                      <td>{p.ward ?? '—'} {p.bedRoom ? `· ${p.bedRoom}` : ''}</td>
                      <td>{p.assignedDeviceId ?? 'Unassigned'}</td>
                      <td><span className="sc-badge sc-badge-success">{p.status}</span></td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setSelectedIds((prev) => ({ ...prev, patientId: p.id }));
                            setSearchParams({ tab: 'details' });
                          }}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'add' && canManageAdmin && (
        <form onSubmit={handleSubmit(onCreate)} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2>Register Patient (PAT-001)</h2>
          <div className="sc-grid-2">
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-fn">First Name *</label>
              <input id="p-fn" className="sc-input" {...register('firstName')} />
              {errors.firstName && <span className="sc-field-error">{errors.firstName.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-ln">Last Name *</label>
              <input id="p-ln" className="sc-input" {...register('lastName')} />
              {errors.lastName && <span className="sc-field-error">{errors.lastName.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-dob">Date of Birth</label>
              <input id="p-dob" type="date" className="sc-input" {...register('dob')} />
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-mrn">MRN (Optional)</label>
              <input id="p-mrn" className="sc-input" {...register('mrn')} />
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-ward">Ward / Department</label>
              <input id="p-ward" className="sc-input" {...register('ward')} />
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="p-bed">Bed / Room</label>
              <input id="p-bed" className="sc-input" {...register('bedRoom')} />
            </div>
          </div>
          <div><button type="submit" className="btn btn-primary">Register Patient</button></div>
        </form>
      )}

      {tab === 'details' && selectedPatient && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>{selectedPatient.firstName} {selectedPatient.lastName} ({selectedPatient.id})</h2>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setSearchParams({ tab: 'all' })}>Back to List</button>
          </div>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt"><span>Facility</span><div style={{ fontWeight: 700 }}>{selectedPatient.facilityId}</div></div>
            <div className="sc-card-alt"><span>Status</span><div style={{ fontWeight: 700 }}>{selectedPatient.status}</div></div>
            <div className="sc-card-alt"><span>Ward / Room</span><div style={{ fontWeight: 700 }}>{selectedPatient.ward ?? '—'} · {selectedPatient.bedRoom ?? '—'}</div></div>
            <div className="sc-card-alt"><span>Associated Device</span><div style={{ fontWeight: 700 }}>{selectedPatient.assignedDeviceId ?? 'Unassigned'}</div></div>
          </div>
        </div>
      )}
    </div>
  );
};
