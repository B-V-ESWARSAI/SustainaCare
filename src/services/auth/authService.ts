import type { ApiResponse, AuthUser, RoleId } from '../../types/domain';
import { DEMO_PERSONAS } from '../device/mockDataset';

export interface SignInCredentials {
  email: string;
  password: string;
}

export type OAuthProvider = 'google' | 'outlook';

export interface AuthService {
  signIn(credentials: SignInCredentials): Promise<ApiResponse<AuthUser>>;
  signInWithOAuth(provider: OAuthProvider): Promise<ApiResponse<AuthUser>>;
  signInDemoRole(role: RoleId): Promise<ApiResponse<AuthUser>>;
  requestRecovery(email: string): Promise<ApiResponse<{ message: string }>>;
  verifyOtp(code: string): Promise<ApiResponse<{ verified: boolean }>>;
  resetPassword(newPassword: string): Promise<ApiResponse<{ updated: boolean }>>;
  signOut(): Promise<void>;
}

/**
 * SIMULATED / DEMO Auth Adapter.
 * Replace with OIDC / OAuth2 / HTTP-only cookie session provider in production.
 * Never reveals whether an account exists in error responses.
 */
export const mockAuthService: AuthService = {
  async signIn({ email, password }) {
    await new Promise((r) => setTimeout(r, 250));
    if (!email.trim() || !password.trim()) {
      return {
        ok: false,
        isSimulatedDemo: true,
        error: {
          code: 'VALIDATION',
          message: 'Please enter both email and password.',
        },
      };
    }

    const matched = Object.values(DEMO_PERSONAS).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!matched || password.length < 6) {
      return {
        ok: false,
        isSimulatedDemo: true,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials or session not permitted. Please verify and try again.',
        },
      };
    }

    return { ok: true, data: matched, isSimulatedDemo: true };
  },

  async signInWithOAuth(provider) {
    await new Promise((r) => setTimeout(r, 250));
    const demoUser =
      provider === 'google' ? DEMO_PERSONAS.patient : DEMO_PERSONAS.doctor;
    return { ok: true, data: demoUser, isSimulatedDemo: true };
  },

  async signInDemoRole(role) {
    const persona = DEMO_PERSONAS[role];
    if (!persona) {
      return {
        ok: false,
        isSimulatedDemo: true,
        error: { code: 'FORBIDDEN', message: 'Unrecognized role.' },
      };
    }
    return { ok: true, data: persona, isSimulatedDemo: true };
  },

  async requestRecovery() {
    await new Promise((r) => setTimeout(r, 200));
    // Safe message: never reveals whether the email exists
    return {
      ok: true,
      isSimulatedDemo: true,
      data: {
        message:
          'If an account matches that address and recovery is enabled, instructions have been sent.',
      },
    };
  },

  async verifyOtp(code) {
    await new Promise((r) => setTimeout(r, 200));
    if (code.trim().length !== 6) {
      return {
        ok: false,
        isSimulatedDemo: true,
        error: { code: 'VALIDATION', message: 'Enter the 6-digit verification code.' },
      };
    }
    return { ok: true, isSimulatedDemo: true, data: { verified: true } };
  },

  async resetPassword(newPassword) {
    await new Promise((r) => setTimeout(r, 200));
    if (newPassword.length < 10) {
      return {
        ok: false,
        isSimulatedDemo: true,
        error: {
          code: 'VALIDATION',
          message: 'Password must be at least 10 characters.',
        },
      };
    }
    return { ok: true, isSimulatedDemo: true, data: { updated: true } };
  },

  async signOut() {
    await new Promise((r) => setTimeout(r, 100));
  },
};
