import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Info, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canManageUserRecord, hasPermission } from '../../permissions/access-control';
import { ROLE_CONFIG } from '../../permissions/role-config';
import { PERMISSION_CATALOG } from '../../permissions/permission-catalog';
import type { ManagedUserRecord, Permission, RoleId } from '../../types/domain';
import { ConfirmDialog } from '../../components/feedback/SystemStates';

const createUserSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().email('Valid email is required.'),
  department: z.string().min(2, 'Department is required.'),
  facilityId: z.string().min(1),
  role: z.enum([
    'facility_admin',
    'doctor',
    'nurse',
    'technical_support',
    'patient',
    'family_member',
    'super_admin',
  ]),
});

type CreateUserForm = z.infer<typeof createUserSchema>;

type AdminTab = 'users' | 'facilities' | 'family' | 'roles';

export const AdministrationPage: React.FC = () => {
  const {
    user,
    managedUsers,
    setManagedUsers,
    facilities,
    familyLinks,
    toggleFamilyLinkStatus,
    updateFamilyScopes,
    pushToast,
  } = useAuth();

  const canManageFacilities = hasPermission(user, 'facility.manage');
  const canViewUsers = hasPermission(user, 'user.view');
  const canCreate = hasPermission(user, 'user.create');
  const canDeactivate = hasPermission(user, 'user.deactivate');
  const canManagePerms = hasPermission(user, 'permission.manage');
  const canManageFamily = hasPermission(user, 'family.access.manage');
  const canViewRoles = hasPermission(user, 'role.view');

  const defaultTab: AdminTab = canViewUsers
    ? 'users'
    : canManageFamily
    ? 'family'
    : 'roles';
  const [tab, setTab] = useState<AdminTab>(defaultTab);
  const [deactivateTarget, setDeactivateTarget] = useState<ManagedUserRecord | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateUserForm>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      department: '',
      facilityId: user?.assignedFacilityIds[0] ?? 'FAC-01',
      role: 'nurse',
    },
  });

  if (!user) return null;

  const scopedUsers = managedUsers.filter((u) => canManageUserRecord(user, u));
  const scopedFamilyLinks =
    user.role === 'patient'
      ? familyLinks.filter((l) => l.patientId === user.ownPatientId)
      : user.role === 'facility_admin'
      ? familyLinks.filter((l) => user.assignedFacilityIds.includes(l.facilityId))
      : familyLinks;

  const onCreateUser = (values: CreateUserForm) => {
    if (!canCreate) return;
    if (values.role === 'super_admin' && !canManagePerms) {
      pushToast({
        type: 'error',
        title: 'Authority Exceeded (WEB-SEC-009)',
        message: 'Facility Admins cannot grant Super Admin privileges.',
      });
      return;
    }

    const newUser: ManagedUserRecord = {
      id: `USR-${500 + managedUsers.length + 1}`,
      name: values.name,
      email: values.email,
      role: values.role,
      status: 'Active',
      facilityId: values.facilityId,
      department: values.department,
      assignedDeviceIds: [],
      assignedPatientIds: [],
      lastLogin: 'Never (Pending activation)',
    };
    setManagedUsers((prev) => [newUser, ...prev]);
    reset();
    pushToast({
      type: 'success',
      title: 'User Created (Demo)',
      message: `${newUser.name} added to ${newUser.facilityId}.`,
    });
  };

  const confirmDeactivate = () => {
    if (!deactivateTarget || !canDeactivate) return;
    setManagedUsers((prev) =>
      prev.map((u) =>
        u.id === deactivateTarget.id
          ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' }
          : u
      )
    );
    pushToast({
      type: 'success',
      title: 'User Status Updated',
      message: `${deactivateTarget.name} status updated.`,
    });
    setDeactivateTarget(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div
        role="note"
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'flex-start',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-info-bg)',
          color: 'var(--color-info-fg)',
          fontSize: 13,
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
        <div>
          <strong>RBAC + Facility Scope:</strong> Super Admin manages platform facilities and all
          accounts; Facility Admin manages only their assigned facility; Patients can manage and
          revoke their own Family Access links.
        </div>
      </div>

      <div className="sc-tabs" role="tablist">
        {canViewUsers && (
          <button type="button" role="tab" aria-selected={tab === 'users'} className="sc-tab" onClick={() => setTab('users')}>
            <Users size={15} /> Users ({scopedUsers.length})
          </button>
        )}
        {canManageFacilities && (
          <button type="button" role="tab" aria-selected={tab === 'facilities'} className="sc-tab" onClick={() => setTab('facilities')}>
            <Building2 size={15} /> Facilities ({facilities.length})
          </button>
        )}
        {canManageFamily && (
          <button type="button" role="tab" aria-selected={tab === 'family'} className="sc-tab" onClick={() => setTab('family')}>
            <ShieldCheck size={15} /> Family Access ({scopedFamilyLinks.length})
          </button>
        )}
        {canViewRoles && (
          <button type="button" role="tab" aria-selected={tab === 'roles'} className="sc-tab" onClick={() => setTab('roles')}>
            7-Role Permission Matrix
          </button>
        )}
      </div>

      {tab === 'users' && canViewUsers && (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Scoped User Directory</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Facility</th>
                    <th>Role</th>
                    <th>Status</th>
                    {canDeactivate && <th>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {scopedUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{u.email}</div>
                      </td>
                      <td>{u.facilityId}</td>
                      <td>{ROLE_CONFIG[u.role]?.shortLabel ?? u.role}</td>
                      <td>
                        <span className={`sc-badge ${u.status === 'Active' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>
                          {u.status}
                        </span>
                      </td>
                      {canDeactivate && (
                        <td>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setDeactivateTarget(u)}
                          >
                            {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {canCreate && (
            <form onSubmit={handleSubmit(onCreateUser)} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <UserPlus size={18} style={{ color: 'var(--color-primary)' }} />
                <h3>Create Scoped User</h3>
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="adm-name">Full Name</label>
                <input id="adm-name" className="sc-input" {...register('name')} />
                {errors.name && <span className="sc-field-error">{errors.name.message}</span>}
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="adm-email">Email</label>
                <input id="adm-email" type="email" className="sc-input" {...register('email')} />
                {errors.email && <span className="sc-field-error">{errors.email.message}</span>}
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="adm-dept">Department</label>
                <input id="adm-dept" className="sc-input" {...register('department')} />
                {errors.department && <span className="sc-field-error">{errors.department.message}</span>}
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="adm-fac">Facility</label>
                <select id="adm-fac" className="sc-select" {...register('facilityId')}>
                  {facilities
                    .filter((f) => user.role === 'super_admin' || user.assignedFacilityIds.includes(f.id))
                    .map((f) => (
                      <option key={f.id} value={f.id}>{f.id} — {f.name}</option>
                    ))}
                </select>
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="adm-role">Role</label>
                <select id="adm-role" className="sc-select" {...register('role')}>
                  <option value="doctor">ROLE-03: Doctor</option>
                  <option value="nurse">ROLE-04: Nurse / Caregiver</option>
                  <option value="technical_support">ROLE-05: Technical Support</option>
                  <option value="patient">ROLE-06: Patient</option>
                  <option value="family_member">ROLE-07: Family Member</option>
                  <option value="facility_admin">ROLE-02: Facility Admin</option>
                  {canManagePerms && <option value="super_admin">ROLE-01: Super Admin</option>}
                </select>
              </div>
              <button type="submit" className="btn btn-primary">Create User</button>
            </form>
          )}
        </div>
      )}

      {tab === 'facilities' && canManageFacilities && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Registered Hospitals &amp; Facilities (ROLE-01)</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Facility ID</th>
                  <th>Name</th>
                  <th>City</th>
                  <th>Devices</th>
                  <th>Patients</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {facilities.map((f) => (
                  <tr key={f.id}>
                    <td><strong>{f.id}</strong></td>
                    <td>{f.name}</td>
                    <td>{f.city}</td>
                    <td className="tabular-nums">{f.deviceCount}</td>
                    <td className="tabular-nums">{f.patientCount}</td>
                    <td><span className="sc-badge sc-badge-success">{f.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'family' && canManageFamily && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Authorized Family Access &amp; Consent Links (WEB-AT-008)</h3>
          {scopedFamilyLinks.map((link) => (
            <div key={link.id} className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <strong>{link.familyUserName}</strong> ({link.familyEmail}) → Patient <strong>{link.patientName}</strong>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>
                    Approved by: {link.approvedBy} · Expires: {link.expiresAt}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className={`sc-badge ${link.status === 'Active' ? 'sc-badge-success' : 'sc-badge-error'}`}>
                    {link.status}
                  </span>
                  <button
                    type="button"
                    className={`btn btn-sm ${link.status === 'Active' ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => toggleFamilyLinkStatus(link.id)}
                  >
                    {link.status === 'Active' ? 'Revoke Access' : 'Restore Access'}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: 13 }}>
                {(['health', 'history', 'alerts', 'reports'] as const).map((key) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={link.sharedScopes[key]}
                      onChange={(e) =>
                        updateFamilyScopes(link.id, {
                          ...link.sharedScopes,
                          [key]: e.target.checked,
                        })
                      }
                    />
                    Share {key}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'roles' && canViewRoles && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h3>Confirmed 7-Role Permission Matrix</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr>
                  <th>Permission</th>
                  {(
                    [
                      'super_admin',
                      'facility_admin',
                      'doctor',
                      'nurse',
                      'technical_support',
                      'patient',
                      'family_member',
                    ] as RoleId[]
                  ).map((r) => (
                    <th key={r}>{ROLE_CONFIG[r].shortLabel}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(PERMISSION_CATALOG) as Permission[]).map((perm) => (
                  <tr key={perm}>
                    <td><code>{perm}</code></td>
                    {(
                      [
                        'super_admin',
                        'facility_admin',
                        'doctor',
                        'nurse',
                        'technical_support',
                        'patient',
                        'family_member',
                      ] as RoleId[]
                    ).map((r) => {
                      const has = ROLE_CONFIG[r].permissions.includes(perm);
                      return (
                        <td key={r}>
                          <span className={`sc-badge ${has ? 'sc-badge-success' : 'sc-badge-neutral'}`}>
                            {has ? 'Yes' : '—'}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deactivateTarget)}
        title="Confirm Account Status Change"
        description={`Change status for ${deactivateTarget?.name} (${deactivateTarget?.email})?`}
        confirmLabel="Confirm"
        danger
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
      />
    </div>
  );
};
