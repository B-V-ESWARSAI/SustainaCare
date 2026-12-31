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

describe('Phase 2 — Administration Screens & RBAC Isolation', () => {
  it('allows Super Admin to view Facility Management (/facilities) and blocks Facility Admin', () => {
    const { unmount } = renderAtRoute('/facilities', DEMO_PERSONAS.super_admin);
    expect(screen.getByText('SustainaCare Metro Hospital')).toBeInTheDocument();
    unmount();

    renderAtRoute('/facilities', DEMO_PERSONAS.facility_admin);
    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
  });

  it('scopes Facility Admin Patient Management (/patients) to FAC-01 only', () => {
    renderAtRoute('/patients', DEMO_PERSONAS.facility_admin);
    expect(screen.getByText('Raghavendra Iyer')).toBeInTheDocument();
    expect(screen.queryByText('Suresh Kulkarni')).not.toBeInTheDocument();
  });

  it('allows Facility Admin to view Staff Management (/staff) and Patient–Device Association (/device-assignments)', () => {
    const { unmount } = renderAtRoute('/staff', DEMO_PERSONAS.facility_admin);
    expect(screen.getByText('Facility Clinical Staff')).toBeInTheDocument();
    unmount();

    renderAtRoute('/device-assignments', DEMO_PERSONAS.facility_admin);
    expect(screen.getByText(/Associate Device to Patient/i)).toBeInTheDocument();
  });
});
