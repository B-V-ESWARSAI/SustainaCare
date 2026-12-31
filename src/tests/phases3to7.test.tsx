import { describe, expect, it } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../app/providers/AuthProvider';
import { AppRouter } from '../app/router/AppRouter';
import { DEMO_PERSONAS } from '../services/device/mockDataset';
import type { AuthUser } from '../types/domain';

function renderAtRoute(route: string, initialUser: AuthUser | null) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider initialUser={initialUser}>
        <MemoryRouter initialEntries={[route]}>
          <AppRouter />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Phases 3–7 — Monitoring, Alerts, Portals, Reports, Audit & Settings', () => {
  it('renders Health Trends (/trends) for Doctor and blocks Technical Support (403)', () => {
    const { unmount } = renderAtRoute('/trends', DEMO_PERSONAS.doctor);
    expect(screen.getByText(/Health Trends \(SIMULATED \/ DEMO\)/i)).toBeInTheDocument();
    unmount();

    renderAtRoute('/trends', DEMO_PERSONAS.technical_support);
    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
  });

  it('renders Integration Management (/integrations) for Super Admin and blocks Nurse (403)', () => {
    const { unmount } = renderAtRoute('/integrations', DEMO_PERSONAS.super_admin);
    expect(screen.getByText(/Blynk IoT Pipeline/i)).toBeInTheDocument();
    unmount();

    renderAtRoute('/integrations', DEMO_PERSONAS.nurse);
    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
  });

  it('renders Notifications (/notifications), Technical Issues (/technical-issues), Settings (/settings), and Help (/help)', () => {
    const { unmount: u1 } = renderAtRoute('/notifications', DEMO_PERSONAS.patient);
    expect(screen.getByRole('tab', { name: /All Notifications/i })).toBeInTheDocument();
    u1();

    const { unmount: u2 } = renderAtRoute('/technical-issues?tab=report', DEMO_PERSONAS.nurse);
    expect(screen.getByText(/Report Technical Issue to Support/i)).toBeInTheDocument();
    u2();

    const { unmount: u3 } = renderAtRoute('/settings', DEMO_PERSONAS.family_member);
    expect(screen.getByRole('heading', { name: /Account Settings/i })).toBeInTheDocument();
    u3();

    renderAtRoute('/help', DEMO_PERSONAS.patient);
    expect(screen.getByRole('heading', { level: 2, name: /Help & Support/i })).toBeInTheDocument();
  });

  it('scopes Reports (/reports) and Audit Logs (/audit-logs) by role', () => {
    const { unmount: u1 } = renderAtRoute('/reports', DEMO_PERSONAS.patient);
    expect(screen.getByRole('tab', { name: 'Patient Reports' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Facility Reports' })).not.toBeInTheDocument();
    u1();

    const { unmount: u2 } = renderAtRoute('/audit-logs', DEMO_PERSONAS.super_admin);
    expect(screen.getByText(/Audit & Activity Logs/i)).toBeInTheDocument();
    u2();

    renderAtRoute('/audit-logs', DEMO_PERSONAS.patient);
    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
  });
});
