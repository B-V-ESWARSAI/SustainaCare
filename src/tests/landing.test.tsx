import { describe, expect, it } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../app/providers/AuthProvider';
import { AppRouter } from '../app/router/AppRouter';

function renderPublicHome() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <AuthProvider initialUser={null}>
        <MemoryRouter initialEntries={['/']}>
          <AppRouter />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Public Pre-Login Landing Page (/)', () => {
  it('renders the hero, all 7 roles, and Login links pointing to /login', () => {
    renderPublicHome();
    expect(
      screen.getByRole('heading', { name: /Smarter Healthcare\. Safer Mobility\. Better Care\./i })
    ).toBeInTheDocument();
    expect(screen.getByText(/1\. Super Administrator/i)).toBeInTheDocument();
    expect(screen.getByText(/7\. Family Member/i)).toBeInTheDocument();

    const loginLinks = screen.getAllByRole('link', { name: /Login|Access Your Portal/i });
    expect(loginLinks.length).toBeGreaterThanOrEqual(2);
    expect(loginLinks[0]).toHaveAttribute('href', '/login');
  });

  it('toggles FAQ accordion items interactively', async () => {
    const user = userEvent.setup();
    renderPublicHome();
    const q2 = screen.getByRole('button', { name: /2\. What problem does SustainaCare aim to address\?/i });
    expect(q2).toHaveAttribute('aria-expanded', 'false');
    await user.click(q2);
    expect(q2).toHaveAttribute('aria-expanded', 'true');
  });

  it('validates Contact Us required fields and shows honest demo notice on valid submit', async () => {
    const user = userEvent.setup();
    renderPublicHome();
    await user.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(await screen.findByText(/Full name is required\./i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name \*/i), 'Dr. Test User');
    await user.type(screen.getByLabelText(/Email Address \*/i), 'test@hospital.org');
    await user.type(screen.getByLabelText(/Subject \*/i), 'Demo Inquiry');
    await user.type(screen.getByLabelText(/Message \*/i), 'Interested in learning more about SustainaCare.');
    await user.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(await screen.findByText(/Validation Passed \(Demo Mode\)/i)).toBeInTheDocument();
  });
});
