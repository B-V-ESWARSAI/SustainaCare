import { describe, expect, it } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../app/providers/AuthProvider';
import { AppRouter } from '../app/router/AppRouter';
import { DEMO_PERSONAS } from '../services/device/mockDataset';
import { ROLE_NAVIGATION } from '../permissions/navigation-config';
import type { AuthUser, RoleId } from '../types/domain';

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

describe('Phase 1 — Foundation: 7-Role Navigation, Submenus & Auth Routes', () => {
  it('renders exact Section D menu items for each of the 7 roles', () => {
    const roles: RoleId[] = [
      'super_admin',
      'facility_admin',
      'doctor',
      'nurse',
      'technical_support',
      'patient',
      'family_member',
    ];

    for (const role of roles) {
      const { unmount } = renderAtRoute('/overview', DEMO_PERSONAS[role]);
      const expectedItems = ROLE_NAVIGATION[role].filter((i) => !i.featureFlag);
      for (const item of expectedItems) {
        expect(screen.getByRole('link', { name: item.label })).toBeInTheDocument();
      }
      // Feature-flagged "if approved" items hidden by default
      const flaggedItems = ROLE_NAVIGATION[role].filter((i) => i.featureFlag);
      for (const item of flaggedItems) {
        expect(screen.queryByRole('link', { name: item.label })).not.toBeInTheDocument();
      }
      unmount();
    }
  }, 30000);

  it('disables Details submenu items until a record is selected', async () => {
    const user = userEvent.setup();
    renderAtRoute('/overview', DEMO_PERSONAS.super_admin);
    const toggleBtn = screen.getByRole('button', { name: /Toggle Facility Management submenu/i });
    await user.click(toggleBtn);
    const detailsItem = await screen.findByText('Facility Details');
    expect(detailsItem).toHaveAttribute('aria-disabled', 'true');
  });

  it('renders Account Activation screen at /activate', () => {
    renderAtRoute('/activate', null);
    expect(screen.getByRole('heading', { name: /Account Activation/i })).toBeInTheDocument();
  });

  it('renders Google and Outlook OAuth buttons on /login', () => {
    renderAtRoute('/login', null);
    expect(screen.getByRole('button', { name: /Continue with Google/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Outlook/i })).toBeInTheDocument();
  });
});
