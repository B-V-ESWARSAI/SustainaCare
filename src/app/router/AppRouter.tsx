import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { RequireAuth, RequirePermission } from '../../permissions/route-guards';
import { AppLayout } from '../layouts/AppLayout';
import {
  AccountActivationScreen,
  OtpVerifyScreen,
  RecoveryScreen,
  ResetPasswordScreen,
  SessionExpiredScreen,
  SignInScreen,
} from '../../features/auth/AuthScreens';
import { PublicLandingPage } from '../../features/landing/PublicLandingPage';
import { OverviewPage } from '../../features/dashboard/OverviewPage';
import { HealthPage } from '../../features/health/HealthPage';
import { HealthTrendsPage } from '../../features/health/HealthTrendsPage';
import { DeviceControlPage } from '../../features/device-control/DeviceControlPage';
import { AlertsPage } from '../../features/alerts/AlertsPage';
import { NotificationsPage } from '../../features/notifications/NotificationsPage';
import { HistoryPage } from '../../features/history/HistoryPage';
import { TechnicalPage } from '../../features/technical/TechnicalPage';
import { TechnicalIssuesPage } from '../../features/technical/TechnicalIssuesPage';
import { IntegrationsPage } from '../../features/technical/IntegrationsPage';
import { ReportsPage } from '../../features/reports/ReportsPage';
import { AuditLogsPage } from '../../features/audit/AuditLogsPage';
import { ProfilePage } from '../../features/profile/ProfilePage';
import { HelpPage, SettingsPage } from '../../features/settings/SettingsAndHelpPages';
import { AdministrationPage } from '../../features/administration/AdministrationPage';
import { FacilitiesPage } from '../../features/administration/FacilitiesPage';
import { RolesPage, UsersPage } from '../../features/administration/UsersAndRolesPage';
import { PatientsPage } from '../../features/administration/PatientsPage';
import { DeviceAssignmentsPage, StaffPage } from '../../features/administration/StaffAndAssignmentsPage';
import { NotFoundState } from '../../components/feedback/SystemStates';

export const AppRouter: React.FC = () => (
  <Routes>
    <Route path="/login" element={<SignInScreen />} />
    <Route path="/recovery" element={<RecoveryScreen />} />
    <Route path="/otp-verify" element={<OtpVerifyScreen />} />
    <Route path="/reset-password" element={<ResetPasswordScreen />} />
    <Route path="/activate" element={<AccountActivationScreen />} />
    <Route path="/session-expired" element={<SessionExpiredScreen />} />

    <Route
      path="/overview"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission
              anyOf={[
                'dashboard.platform.view',
                'dashboard.facility.view',
                'dashboard.clinical.view',
                'dashboard.technical.view',
                'dashboard.patient.view',
                'dashboard.family.view',
              ]}
            >
              <OverviewPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/health"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['health.view', 'health.history.view']}>
              <HealthPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/health/patient/:patientId"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['health.view', 'health.history.view']}>
              <HealthPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/devices"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="device.status.view">
              <DeviceControlPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/alerts"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="alerts.view">
              <AlertsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/history"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['health.history.view', 'device.logs.view', 'audit.view']}>
              <HistoryPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/technical"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['dashboard.technical.view', 'device.logs.view']}>
              <TechnicalPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/facilities"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="facility.manage">
              <FacilitiesPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/users"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="user.view">
              <UsersPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/roles"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['role.view', 'permission.manage']}>
              <RolesPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/patients"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['patient.manage.admin', 'patient.view.assigned', 'patient.view.linked']}>
              <PatientsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/staff"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="user.view">
              <StaffPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/device-assignments"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="device.manage">
              <DeviceAssignmentsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/family-access"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['family.access.manage', 'dashboard.family.view']}>
              <AdministrationPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/administration"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['user.view', 'facility.manage', 'family.access.manage']}>
              <AdministrationPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/trends"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="health.history.view">
              <HealthTrendsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/notifications"
      element={
        <RequireAuth>
          <AppLayout>
            <NotificationsPage />
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/technical-issues"
      element={
        <RequireAuth>
          <AppLayout>
            <TechnicalIssuesPage />
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/integrations"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="audit.view">
              <IntegrationsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/reports"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission anyOf={['reports.clinical.view', 'reports.technical.view']}>
              <ReportsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/audit-logs"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="audit.view">
              <AuditLogsPage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/settings"
      element={
        <RequireAuth>
          <AppLayout>
            <SettingsPage />
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/help"
      element={
        <RequireAuth>
          <AppLayout>
            <HelpPage />
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route
      path="/profile"
      element={
        <RequireAuth>
          <AppLayout>
            <RequirePermission permission="profile.view">
              <ProfilePage />
            </RequirePermission>
          </AppLayout>
        </RequireAuth>
      }
    />

    <Route path="/" element={<PublicLandingPage />} />
    <Route
      path="*"
      element={
        <RequireAuth>
          <AppLayout>
            <NotFoundState />
          </AppLayout>
        </RequireAuth>
      }
    />
  </Routes>
);
