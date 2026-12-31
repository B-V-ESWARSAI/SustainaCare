import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Plus, Search } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import type { FacilityRecord } from '../../types/domain';
import { ConfirmDialog, EmptyState, ErrorState, LoadingSkeleton, OfflineState } from '../../components/feedback/SystemStates';

const facilitySchema = z.object({
  name: z.string().min(3, 'Facility name is required.'),
  code: z.string().optional(),
  type: z.enum(['Hospital', 'Rehabilitation Center', 'Clinic']),
  addressLine1: z.string().min(3, 'Address line 1 is required.'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required.'),
  state: z.string().min(2, 'State is required.'),
  postalCode: z.string().min(3, 'Postal code is required.'),
  country: z.string().min(2, 'Country is required.'),
  contactPerson: z.string().min(2, 'Contact person is required.'),
  contactPhone: z.string().min(6, 'Contact number is required.'),
  contactEmail: z.string().email('Valid contact email is required.'),
});

type FacilityForm = z.infer<typeof facilitySchema>;

export const FacilitiesPage: React.FC = () => {
  const {
    user,
    facilities,
    setFacilities,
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
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [toggleTarget, setToggleTarget] = useState<FacilityRecord | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FacilityForm>({
    resolver: zodResolver(facilitySchema),
    defaultValues: { type: 'Hospital', country: 'India' },
  });

  if (!user) return null;
  if (demoState === 'loading') return <LoadingSkeleton />;
  if (demoState === 'offline') return <OfflineState onRetry={() => setDemoState('normal')} />;
  if (demoState === 'error') return <ErrorState onRetry={() => setDemoState('normal')} />;

  const filtered = (demoState === 'empty' ? [] : facilities).filter((f) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      f.name.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q) ||
      f.city.toLowerCase().includes(q);
    const matchS = statusFilter === 'ALL' || f.status === statusFilter;
    return matchQ && matchS;
  });

  const selectedFacility = facilities.find((f) => f.id === selectedIds.facilityId) ?? null;

  const onCreate = (values: FacilityForm) => {
    const today = new Date().toISOString().slice(0, 10);
    const newFac: FacilityRecord = {
      id: `FAC-0${facilities.length + 1}`,
      ...values,
      status: 'Active',
      deviceCount: 0,
      patientCount: 0,
      createdAt: today,
      updatedAt: today,
    };
    setFacilities((prev) => [newFac, ...prev]);
    setSelectedIds((prev) => ({ ...prev, facilityId: newFac.id }));
    recordAudit({
      facilityId: newFac.id,
      action: 'FACILITY_CREATED',
      module: 'Facility Management',
      recordType: 'Facility',
      recordId: newFac.id,
      result: 'Success',
      detail: `Created facility ${newFac.name} (${newFac.city}).`,
    });
    pushToast({ type: 'success', title: 'Facility Registered', message: `${newFac.name} added.` });
    reset();
    setSearchParams({ tab: 'all' });
  };

  const confirmToggle = () => {
    if (!toggleTarget) return;
    const nextStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    setFacilities((prev) =>
      prev.map((f) =>
        f.id === toggleTarget.id
          ? { ...f, status: nextStatus, updatedAt: new Date().toISOString().slice(0, 10) }
          : f
      )
    );
    recordAudit({
      facilityId: toggleTarget.id,
      action: nextStatus === 'Active' ? 'FACILITY_ACTIVATED' : 'FACILITY_DEACTIVATED',
      module: 'Facility Management',
      recordType: 'Facility',
      recordId: toggleTarget.id,
      result: 'Success',
      detail: `Facility ${toggleTarget.name} set to ${nextStatus}.`,
    });
    pushToast({ type: 'success', title: 'Facility Status Updated', message: `${toggleTarget.name} is now ${nextStatus}.` });
    setToggleTarget(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
          All Facilities ({facilities.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'add'} className="sc-tab" onClick={() => setSearchParams({ tab: 'add' })}>
          <Plus size={15} /> Add Facility
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'details'}
          className="sc-tab"
          disabled={!selectedFacility}
          onClick={() => selectedFacility && setSearchParams({ tab: 'details' })}
        >
          Facility Details
        </button>
      </div>

      {tab === 'all' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 360 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
              <input
                type="search"
                aria-label="Search facilities"
                className="sc-input"
                style={{ paddingLeft: 36, minHeight: 40 }}
                placeholder="Search ID, name, or city..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Filter facility status"
              className="sc-select"
              style={{ width: 'auto', minHeight: 40 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No Facilities Found"
              description="No facilities match your search or filter criteria."
              actionLabel={query || statusFilter !== 'ALL' ? 'Clear Filters' : undefined}
              onAction={() => { setQuery(''); setStatusFilter('ALL'); }}
            />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Facility</th>
                    <th>Type</th>
                    <th>City</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((f) => (
                    <tr key={f.id}>
                      <td><strong>{f.id}</strong></td>
                      <td>
                        <strong>{f.name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{f.contactPerson} · {f.contactEmail}</div>
                      </td>
                      <td>{f.type}</td>
                      <td>{f.city}</td>
                      <td>
                        <span className={`sc-badge ${f.status === 'Active' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>
                          {f.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setSelectedIds((prev) => ({ ...prev, facilityId: f.id }));
                              setSearchParams({ tab: 'details' });
                            }}
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setToggleTarget(f)}
                          >
                            {f.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'add' && (
        <form onSubmit={handleSubmit(onCreate)} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Building2 size={20} style={{ color: 'var(--color-primary)' }} />
            <h2>Register Facility (FAC-001)</h2>
          </div>
          <div className="sc-grid-2">
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-name">Facility Name *</label>
              <input id="fac-name" className="sc-input" {...register('name')} />
              {errors.name && <span className="sc-field-error">{errors.name.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-code">Facility Code (Optional)</label>
              <input id="fac-code" className="sc-input" {...register('code')} />
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-type">Facility Type *</label>
              <select id="fac-type" className="sc-select" {...register('type')}>
                <option value="Hospital">Hospital</option>
                <option value="Rehabilitation Center">Rehabilitation Center</option>
                <option value="Clinic">Clinic</option>
              </select>
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-addr1">Address Line 1 *</label>
              <input id="fac-addr1" className="sc-input" {...register('addressLine1')} />
              {errors.addressLine1 && <span className="sc-field-error">{errors.addressLine1.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-city">City *</label>
              <input id="fac-city" className="sc-input" {...register('city')} />
              {errors.city && <span className="sc-field-error">{errors.city.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-state">State *</label>
              <input id="fac-state" className="sc-input" {...register('state')} />
              {errors.state && <span className="sc-field-error">{errors.state.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-zip">Postal Code *</label>
              <input id="fac-zip" className="sc-input" {...register('postalCode')} />
              {errors.postalCode && <span className="sc-field-error">{errors.postalCode.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-country">Country *</label>
              <input id="fac-country" className="sc-input" {...register('country')} />
              {errors.country && <span className="sc-field-error">{errors.country.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-cp">Contact Person *</label>
              <input id="fac-cp" className="sc-input" {...register('contactPerson')} />
              {errors.contactPerson && <span className="sc-field-error">{errors.contactPerson.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-phone">Contact Phone *</label>
              <input id="fac-phone" className="sc-input" {...register('contactPhone')} />
              {errors.contactPhone && <span className="sc-field-error">{errors.contactPhone.message}</span>}
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="fac-email">Contact Email *</label>
              <input id="fac-email" type="email" className="sc-input" {...register('contactEmail')} />
              {errors.contactEmail && <span className="sc-field-error">{errors.contactEmail.message}</span>}
            </div>
          </div>
          <div>
            <button type="submit" className="btn btn-primary">Save Facility</button>
          </div>
        </form>
      )}

      {tab === 'details' && selectedFacility && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2>{selectedFacility.name} ({selectedFacility.id})</h2>
          <div className="sc-kv-grid" style={{ fontSize: 13 }}>
            <div className="sc-card-alt"><span>Type</span><div style={{ fontWeight: 700 }}>{selectedFacility.type}</div></div>
            <div className="sc-card-alt"><span>Status</span><div style={{ fontWeight: 700 }}>{selectedFacility.status}</div></div>
            <div className="sc-card-alt"><span>Address</span><div style={{ fontWeight: 700 }}>{selectedFacility.addressLine1}, {selectedFacility.city}, {selectedFacility.state} {selectedFacility.postalCode}</div></div>
            <div className="sc-card-alt"><span>Contact</span><div style={{ fontWeight: 700 }}>{selectedFacility.contactPerson} · {selectedFacility.contactPhone}</div></div>
            <div className="sc-card-alt"><span>Created / Updated</span><div style={{ fontWeight: 700 }}>{selectedFacility.createdAt} / {selectedFacility.updatedAt}</div></div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title="Confirm Facility Status Change"
        description={`Change status for ${toggleTarget?.name}? Deactivated facilities block new operational access while preserving historical records.`}
        confirmLabel="Confirm"
        danger
        onCancel={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
};
