import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link2, UserPlus } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';
import type { PatientDeviceAssociation, PatientStaffAssignment } from '../../types/domain';

export const StaffPage: React.FC = () => {
  const {
    user,
    managedUsers,
    patients,
    staffAssignments,
    setStaffAssignments,
    recordAudit,
    pushToast,
  } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = (searchParams.get('tab') as 'all' | 'add' | 'assignments') || 'all';
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [selectedStaffId, setSelectedStaffId] = useState('');

  if (!user) return null;

  const facilityStaff = managedUsers.filter(
    (u) =>
      user.assignedFacilityIds.includes(u.facilityId) &&
      (u.role === 'doctor' || u.role === 'nurse')
  );
  const facilityPatients = patients.filter((p) =>
    user.assignedFacilityIds.includes(p.facilityId)
  );
  const facilityAssignments = staffAssignments.filter((a) =>
    user.assignedFacilityIds.includes(a.facilityId)
  );

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const pat = facilityPatients.find((p) => p.id === selectedPatientId);
    const stf = facilityStaff.find((s) => s.id === (selectedStaffId || facilityStaff[0]?.id));
    if (!pat || !stf) return;

    if (pat.facilityId !== stf.facilityId) {
      pushToast({ type: 'error', title: 'Incompatible Facility', message: 'Staff and patient must belong to the same facility.' });
      return;
    }

    const newAsn: PatientStaffAssignment = {
      id: `ASN-STF-${staffAssignments.length + 1}`,
      patientId: pat.id,
      patientName: `${pat.firstName} ${pat.lastName}`,
      staffUserId: stf.id,
      staffName: stf.name,
      staffRole: stf.role as 'doctor' | 'nurse',
      facilityId: pat.facilityId,
      startAt: new Date().toISOString().slice(0, 10),
      endAt: null,
      status: 'Active',
      assignedBy: user.name,
    };
    setStaffAssignments((prev) => [newAsn, ...prev]);
    recordAudit({
      facilityId: pat.facilityId,
      action: 'STAFF_ASSIGNED',
      module: 'Staff Assignment',
      recordType: 'PatientStaffAssignment',
      recordId: newAsn.id,
      result: 'Success',
      detail: `Assigned ${stf.name} to ${newAsn.patientName}.`,
    });
    pushToast({ type: 'success', title: 'Assignment Created', message: `${stf.name} assigned to ${newAsn.patientName}.` });
  };

  const endAssignment = (id: string) => {
    setStaffAssignments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: 'Ended', endAt: new Date().toISOString().slice(0, 10) } : a
      )
    );
    pushToast({ type: 'success', title: 'Assignment Ended', message: 'Assignment ended; historical record retained.' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="sc-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'all'} className="sc-tab" onClick={() => setSearchParams({ tab: 'all' })}>
          All Staff ({facilityStaff.length})
        </button>
        <button type="button" role="tab" aria-selected={tab === 'add'} className="sc-tab" onClick={() => setSearchParams({ tab: 'add' })}>
          <UserPlus size={15} /> Add Staff
        </button>
        <button type="button" role="tab" aria-selected={tab === 'assignments'} className="sc-tab" onClick={() => setSearchParams({ tab: 'assignments' })}>
          Assignments ({facilityAssignments.length})
        </button>
      </div>

      {tab === 'all' && (
        <div className="sc-card">
          <h3 style={{ marginBottom: 12 }}>Facility Clinical Staff</h3>
          <div className="sc-table-wrap">
            <table className="sc-table">
              <thead>
                <tr><th>Staff</th><th>Role</th><th>Department</th><th>Status</th></tr>
              </thead>
              <tbody>
                {facilityStaff.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong><div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>{s.email}</div></td>
                    <td>{s.role === 'doctor' ? 'Doctor' : 'Nurse / Caregiver'}</td>
                    <td>{s.department}</td>
                    <td><span className="sc-badge sc-badge-success">{s.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'add' && (
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <h3>Add Facility Staff</h3>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>
            Facility Admins can register Doctor and Nurse / Caregiver accounts for their assigned facility. Use the User Creation workflow or assign existing staff under the Assignments tab.
          </p>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="sc-grid-2" style={{ alignItems: 'start' }}>
          <form onSubmit={handleAssign} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3>Assign Staff to Patient (ASSIGN-001)</h3>
            <label className="sc-field">
              <span className="sc-label">Patient</span>
              <select className="sc-select" value={selectedPatientId} onChange={(e) => setSelectedPatientId(e.target.value)}>
                {facilityPatients.map((p) => (
                  <option key={p.id} value={p.id}>{p.id} — {p.firstName} {p.lastName}</option>
                ))}
              </select>
            </label>
            <label className="sc-field">
              <span className="sc-label">Doctor / Nurse</span>
              <select className="sc-select" value={selectedStaffId || facilityStaff[0]?.id || ''} onChange={(e) => setSelectedStaffId(e.target.value)}>
                {facilityStaff.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                ))}
              </select>
            </label>
            <button type="submit" className="btn btn-primary">Assign Staff</button>
          </form>

          <div className="sc-card">
            <h3 style={{ marginBottom: 12 }}>Assignment History</h3>
            <div className="sc-table-wrap">
              <table className="sc-table">
                <thead><tr><th>Patient</th><th>Staff</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {facilityAssignments.map((a) => (
                    <tr key={a.id}>
                      <td>{a.patientName}</td>
                      <td>{a.staffName}</td>
                      <td><span className={`sc-badge ${a.status === 'Active' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{a.status}</span></td>
                      <td>
                        {a.status === 'Active' && (
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => endAssignment(a.id)}>End</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const DeviceAssignmentsPage: React.FC = () => {
  const {
    user,
    devices,
    patients,
    setPatients,
    deviceAssociations,
    setDeviceAssociations,
    recordAudit,
    pushToast,
  } = useAuth();
  const [deviceId, setDeviceId] = useState('');
  const [patientId, setPatientId] = useState('');

  if (!user) return null;

  const facilityDevices = devices.filter((d) => user.assignedFacilityIds.includes(d.facilityId));
  const facilityPatients = patients.filter((p) => user.assignedFacilityIds.includes(p.facilityId));
  const facilityAssocs = deviceAssociations.filter((a) => user.assignedFacilityIds.includes(a.facilityId));

  const handleAssociate = (e: React.FormEvent) => {
    e.preventDefault();
    const dev = facilityDevices.find((d) => d.id === (deviceId || facilityDevices[0]?.id));
    const pat = facilityPatients.find((p) => p.id === (patientId || facilityPatients[0]?.id));
    if (!dev || !pat) return;

    const activeExisting = facilityAssocs.find((a) => a.deviceId === dev.id && a.status === 'Active');
    if (activeExisting) {
      pushToast({
        type: 'error',
        title: 'Device Already Associated',
        message: `${dev.id} is currently associated with ${activeExisting.patientName}. End the active association first.`,
      });
      return;
    }

    const newAssoc: PatientDeviceAssociation = {
      id: `ASN-DEV-${deviceAssociations.length + 1}`,
      deviceId: dev.id,
      deviceName: dev.name,
      patientId: pat.id,
      patientName: `${pat.firstName} ${pat.lastName}`,
      facilityId: dev.facilityId,
      startAt: new Date().toISOString().slice(0, 10),
      endAt: null,
      status: 'Active',
      assignedBy: user.name,
    };
    setDeviceAssociations((prev) => [newAssoc, ...prev]);
    setPatients((prev) => prev.map((p) => (p.id === pat.id ? { ...p, assignedDeviceId: dev.id } : p)));
    recordAudit({
      facilityId: dev.facilityId,
      action: 'DEVICE_ASSOCIATED',
      module: 'Device Association',
      recordType: 'PatientDeviceAssociation',
      recordId: newAssoc.id,
      result: 'Success',
      detail: `Associated ${dev.id} with ${newAssoc.patientName}.`,
    });
    pushToast({ type: 'success', title: 'Device Associated', message: `${dev.id} linked to ${newAssoc.patientName}.` });
  };

  const endAssoc = (assoc: PatientDeviceAssociation) => {
    setDeviceAssociations((prev) =>
      prev.map((a) => (a.id === assoc.id ? { ...a, status: 'Ended', endAt: new Date().toISOString().slice(0, 10) } : a))
    );
    setPatients((prev) => prev.map((p) => (p.id === assoc.patientId ? { ...p, assignedDeviceId: null } : p)));
    pushToast({ type: 'success', title: 'Association Ended', message: `${assoc.deviceId} unlinked from ${assoc.patientName}.` });
  };

  return (
    <div className="sc-grid-2" style={{ alignItems: 'start' }}>
      <form onSubmit={handleAssociate} className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link2 size={18} style={{ color: 'var(--color-primary)' }} />
          <h2>Associate Device to Patient (DEV-009)</h2>
        </div>
        <label className="sc-field">
          <span className="sc-label">Registered Device</span>
          <select className="sc-select" value={deviceId || facilityDevices[0]?.id || ''} onChange={(e) => setDeviceId(e.target.value)}>
            {facilityDevices.map((d) => <option key={d.id} value={d.id}>{d.id} — {d.name}</option>)}
          </select>
        </label>
        <label className="sc-field">
          <span className="sc-label">Registered Patient</span>
          <select className="sc-select" value={patientId || facilityPatients[0]?.id || ''} onChange={(e) => setPatientId(e.target.value)}>
            {facilityPatients.map((p) => <option key={p.id} value={p.id}>{p.id} — {p.firstName} {p.lastName}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn-primary">Create Association</button>
      </form>

      <div className="sc-card">
        <h3 style={{ marginBottom: 12 }}>Association History</h3>
        <div className="sc-table-wrap">
          <table className="sc-table">
            <thead><tr><th>Device</th><th>Patient</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {facilityAssocs.map((a) => (
                <tr key={a.id}>
                  <td><strong>{a.deviceId}</strong></td>
                  <td>{a.patientName}</td>
                  <td><span className={`sc-badge ${a.status === 'Active' ? 'sc-badge-success' : 'sc-badge-neutral'}`}>{a.status}</span></td>
                  <td>
                    {a.status === 'Active' && (
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => endAssoc(a)}>End</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
