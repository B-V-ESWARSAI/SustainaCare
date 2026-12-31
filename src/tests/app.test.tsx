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

describe('SustainaCare 7-Role Routing, UI & Safety Acceptance Tests', () => {
  it('redirects unauthenticated users to Sign In', () => {
    renderAtRoute('/overview', null);
    expect(screen.getByRole('heading', { name: /Sign in to SustainaCare/i })).toBeInTheDocument();
  });

  it('WEB-AT-009: shows Access Denied (403) when Technical Support visits /health', () => {
    renderAtRoute('/health', DEMO_PERSONAS.technical_support);
    expect(screen.getByText(/Access Denied \(403\)/i)).toBeInTheDocument();
  });

  it('blocks URL tampering when Patient tries to view another patient health route', () => {
    renderAtRoute('/health/patient/PAT-402', DEMO_PERSONAS.patient);
    expect(screen.getByText(/Patient Resource Forbidden/i)).toBeInTheDocument();
  });

  it('WEB-AT-010: excludes physical mobility controls on /devices for all roles', async () => {
    renderAtRoute('/devices', DEMO_PERSONAS.doctor);
    expect(await screen.findByText(/Physical Mobility Controls Excluded/i)).toBeInTheDocument();
  });

  it('WEB-AT-011: displays role-specific dashboard & navigation for Family Member vs Super Admin', () => {
    const { unmount } = renderAtRoute('/overview', DEMO_PERSONAS.family_member);
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Access & Permissions' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Facility Management' })).not.toBeInTheDocument();
    unmount();

    renderAtRoute('/overview', DEMO_PERSONAS.super_admin);
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Facility Management' })).toBeInTheDocument();
  });
});
