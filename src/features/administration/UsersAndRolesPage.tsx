import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, UserPlus } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import { canManageUserRecord, hasPermission } from '../../permissions/access-control';
import { ROLE_CONFIG } from '../../permissions/role-config';
import { PERMISSION_CATALOG } from '../../permissions/permission-catalog';
import type { ManagedUserRecord, Permission, RoleId } from '../../types/domain';
import { ConfirmDialog, EmptyState } from '../../components/feedback/SystemStates';

const userSchema = z.object({
  name: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Valid email is required.'),
  department: z.string().min(2, 'Department is required.'),
  facilityId: z.string().min(1),
  role: z.enum([
    'super_admin',
    'facility_admin',
    'doctor',
    'nurse',
    'technical_support',
    'patient',
    'family_member',
  ]),
});

type UserForm = z.infer<typeof userSchema>;

export const UsersPage: React.FC = () => {
  const {
    user,
    managedUsers,
    setManagedUsers,
    facilities,
    recordAudit,
    pushToast,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'all' | 'add' | 'status') || 'all';
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [toggleTarget, setToggleTarget] = useState<ManagedUserRecord | null>(null);

  const canCreate = hasPermission(user, 'user.create');
  const canDeactivate = hasPermission(user, 'user.deactivate');
  const canManagePerms = hasPermission(user, 'permission.manage');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserForm>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      facilityId: user?.assignedFacilityIds[0] ?? 'FAC-01',
      role: 'nurse',
    },
  });

  if (!user) return null;

  const scopedUsers = managedUsers.filter((u) => canManageUserRecord(user, u));
  const filtered = scopedUsers.filter((u) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q);
    const matchR = roleFilter === 'ALL' || u.role === roleFilter;
    const matchS = statusFilter === 'ALL' || u.status === statusFilter;
    return matchQ && matchR && matchS;
  });

  const onCreate = (values: UserForm) => {
    if (!canCreate) return;
    if (values.role === 'super_admin' && !canManagePerms) {
      pushToast({
        type: 'error',
        title: 'Authority Exceeded (WEB-SEC-009)',
        message: 'Facility Admins cannot assign Super Admin privileges.',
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
    recordAudit({
      facilityId: newUser.facilityId,
      action: 'USER_CREATED',
      module: 'User Management',
      recordType: 'User',
      recordId: newUser.id,
      result: 'Success',
      detail: `Created user ${newUser.email} with role ${newUser.role}.`,
    });
    pushToast({ type: 'success', title: 'User Created (Demo)', message: `${newUser.name} added.` });
    reset();
    setSearchParams({ tab: 'all' });
  };

  const confirmToggle = () => {
    if (!toggleTarget || !canDeactivate) return;
    const nextStatus = toggleTarget.status === 'Active' ? 'Inactive' : 'Active';
    setManagedUsers((prev) =>
      prev.map((u) => (u.id === toggleTarget.id ? { ...u, status: nextStatus } : u))
    );
    recordAudit({
      facilityId: toggleTarget.facilityId,
      action: nextStatus === 'Active' ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      module: 'User Management',
      recordType: 'User',
      recordId: toggleTarget.id,
      result: 'Success',
      detail: `User ${toggleTarget.email} set to ${nextStatus}.`,
    });
    pushToast({ type: 'success', title: 'Account Updated', message: `${toggleTarget.name} is now ${nextStatus}.` });
    setToggleTarget(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
          All Users ({scopedUsers.length})
        </button>
        {canCreate && (
          <button type="button" role="tab" aria-selected={tab === 'add'} className="sc-tab" onClick={() => setSearchParams({ tab: 'add' })}>
            <UserPlus size={15} /> Add User
          </button>
        )}
        <button type="button" role="tab" aria-selected={tab === 'status'} className="sc-tab" onClick={() => setSearchParams({ tab: 'status' })}>
          User Status
        </button>
      </div>

      {(tab === 'all' || tab === 'status') && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
              <input
                type="search"
                aria-label="Search users"
                className="sc-input"
                style={{ paddingLeft: 36, minHeight: 40 }}
                placeholder="Search name, email, ID..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select aria-label="Filter by role" className="sc-select" style={{ width: 'auto', minHeight: 40 }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="ALL">All Roles</option>
              <option value="super_admin">Super Admin</option>
              <option value="facility_admin">Facility Admin</option>
              <option value="doctor">Doctor</option>
              <option value="nurse">Nurse</option>
              <option value="technical_support">Technical Support</option>
              <option value="patient">Patient</option>
              <option value="family_member">Family Member</option>
            </select>
            <select aria-label="Filter by status" className="sc-select" style={{ width: 'auto', minHeight: 40 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No Users Found"
              description="No user accounts match your search or filters."
              actionLabel="Clear Filters"
              onAction={() => { setQuery(''); setRoleFilter('ALL'); setStatusFilter('ALL'); }}
            />
          ) : (
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Facility</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    {canDeactivate && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.name}</strong>
                        <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{u.id} · {u.email}</div>
                      </td>
                      <td>{u.facilityId}</td>
                      <td>{ROLE_CONFIG[u.role]?.shortLabel ?? u.role}</td>
                      <td><span className={`sc-badge ${u.status === 'Active' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{u.status}</span></td>
                      <td className="tabular-nums">{u.lastLogin}</td>
                      {canDeactivate && (
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setToggleTarget(u)}>
                              {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'add' && canCreate && (
        <form onSubmit={handleSubmit(onCreate)} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 640 }}>
          <h2>Add User Account (USER-001)</h2>
          <div className="sc-field">
            <label className="sc-label" htmlFor="u-name">Full Name *</label>
            <input id="u-name" className="sc-input" {...register('name')} />
            {errors.name && <span className="sc-field-error">{errors.name.message}</span>}
          </div>
          <div className="sc-field">
            <label className="sc-label" htmlFor="u-email">Email *</label>
            <input id="u-email" type="email" className="sc-input" {...register('email')} />
            {errors.email && <span className="sc-field-error">{errors.email.message}</span>}
          </div>
          <div className="sc-field">
            <label className="sc-label" htmlFor="u-dept">Department *</label>
            <input id="u-dept" className="sc-input" {...register('department')} />
            {errors.department && <span className="sc-field-error">{errors.department.message}</span>}
          </div>
          <div className="sc-grid-2">
            <div className="sc-field">
              <label className="sc-label" htmlFor="u-fac">Facility</label>
              <select id="u-fac" className="sc-select" {...register('facilityId')}>
                {facilities
                  .filter((f) => user.role === 'super_admin' || user.assignedFacilityIds.includes(f.id))
                  .map((f) => <option key={f.id} value={f.id}>{f.id} — {f.name}</option>)}
              </select>
            </div>
            <div className="sc-field">
              <label className="sc-label" htmlFor="u-role">Role</label>
              <select id="u-role" className="sc-select" {...register('role')}>
                <option value="facility_admin">ROLE-02: Facility Admin</option>
                <option value="doctor">ROLE-03: Doctor</option>
                <option value="nurse">ROLE-04: Nurse / Caregiver</option>
                <option value="technical_support">ROLE-05: Technical Support</option>
                <option value="patient">ROLE-06: Patient</option>
                <option value="family_member">ROLE-07: Family Member</option>
                {canManagePerms && <option value="super_admin">ROLE-01: Super Admin</option>}
              </select>
            </div>
          </div>
          <div><button type="submit" className="btn btn-primary">Create Account</button></div>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title="Confirm User Status Change"
        description={`Change account status for ${toggleTarget?.name}? Deactivation does not erase historical audit records.`}
        confirmLabel="Confirm"
        danger
        onCancel={() => setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
    </div>
  );
};

export const RolesPage: React.FC = () => (
  <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
    <h2>Role &amp; Permission Management (7-Role Matrix)</h2>
    <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
      Centralized RBAC matrix. Physical mobility controls are excluded across all 7 roles.
    </p>
    <div className="sc-table-wrap">
      <table className="sc-table">
        <thead>
          <tr>
            <th>Permission</th>
            <th>Area</th>
            {(['super_admin', 'facility_admin', 'doctor', 'nurse', 'technical_support', 'patient', 'family_member'] as RoleId[]).map((r) => (
              <th key={r}>{ROLE_CONFIG[r].shortLabel}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(Object.keys(PERMISSION_CATALOG) as Permission[]).map((perm) => (
            <tr key={perm}>
              <td><code>{perm}</code></td>
              <td>{PERMISSION_CATALOG[perm].area}</td>
              {(['super_admin', 'facility_admin', 'doctor', 'nurse', 'technical_support', 'patient', 'family_member'] as RoleId[]).map((r) => {
                const has = ROLE_CONFIG[r].permissions.includes(perm);
                return (
                  <td key={r}>
                    <span className={`sc-badge ${has ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{has ? 'Yes' : '—'}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);
