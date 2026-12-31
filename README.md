# SustainaCare — Enterprise Web Frontend

Production-structured React + TypeScript + Vite frontend for **SustainaCare**, a healthcare IoT bed-monitoring and control platform, built strictly on the **SustainaCare Design System v3.0** (`Emerald Cream` light theme, `Burgundy Maroon` dark theme, `Inter` + `Atkinson Hyperlegible`, 4px spacing, Lucide outline icons).

> **SIMULATED / DEMO Notice:** This phase delivers the frontend architecture with a replaceable mock adapter (`VITE_USE_MOCK_API=true`). Real hardware actuation is disabled in demo mode (`VITE_ENABLE_DEVICE_SIMULATOR=false`).

## 1. Setup & Run Instructions

```powershell
# 1. Install dependencies
npm install

# 2. Configure environment (no secrets)
Copy-Item .env.example .env.local

# 3. Start development server
npm run dev

# 4. Run unit & component tests (Vitest + React Testing Library)
npm test

# 5. Typecheck and build for production
npm run build
```

## 2. Folder Structure

```text
src/
  app/
    layouts/          # AppLayout (responsive sidebar, tablet rail, mobile drawer)
    providers/        # AuthProvider (in-memory session, theme, demo state, toasts)
    router/           # AppRouter with RequireAuth & RequirePermission guards
  components/
    feedback/         # LoadingSkeleton, EmptyState, ErrorState, OfflineState, AccessDeniedState, ConfirmDialog, ToastRegion
    ui/               # Button, Card, ConnectivityBadge, ValidityBadge, Breadcrumbs, Pagination
  features/
    auth/             # SignIn, Recovery, OTP (TBC), Reset Password, Session Expired
    dashboard/        # Overview
    health/           # Health measurements, validity/freshness, Recharts trend, patient resource guard
    device-control/   # Device state, explicit confirmation, command lifecycle (Pending -> Acknowledged -> Completed/Failed)
    history/          # Searchable, paginated, resource-scoped activity & device history
    profile/          # Profile, theme toggle, security & effective permissions
    administration/   # User directory, create/deactivate user workflows, role-permission matrix (TBC)
  permissions/
    permission-catalog.ts
    role-config.ts
    access-control.ts
    route-guards.tsx
  services/
    api/              # ENV_CONFIG, fetchWithTimeout
    auth/             # AuthService interface + mockAuthService
    device/           # DeviceService + SIMULATED / DEMO dataset
  styles/
    tokens.css        # Design System v3.0 CSS variables
    global.css        # Responsive grids (4/8/12 col), components, WCAG focus & reduced motion
  tests/
    setup.ts
    rbac.test.ts
    app.test.tsx
  types/
    domain.ts
```

## 3. End-to-End (Playwright) Test Plan

Recommended Playwright specs for CI once backend endpoints are connected:
1. **Auth & Session Flows:** Sign in form validation, invalid credential generic error, OTP/Recovery navigation, session expiration redirect, sign out confirmation.
2. **RBAC & URL Tampering:** Verify `patient_user` cannot access `/administration` or `/health/patient/PAT-402` (renders 403). Verify `auditor` sees read-only views with no execute buttons.
3. **Device Command Lifecycle:** Verify confirmation modal opens before command submission, `Pending` state disables duplicate clicks, and offline devices reject commands.
4. **Responsive Viewports:** Assert zero horizontal overflow at `320px`, `360px`, `600px`, `768px`, `1024px`, `1280px`, and `1440px`.
5. **Accessibility & Contrast:** Run `@axe-core/playwright` across Light (`Emerald Cream`) and Dark (`Burgundy Maroon`) themes.

## 4. Pending Backend, API & Security Decisions (TBC)

- **Identity Provider & Session Model:** Confirm OIDC/OAuth2 + HTTP-only `SameSite` cookies + CSRF token strategy.
- **Role-Permission Matrix Approval:** Finalize the 5 proposed roles (`super_admin`, `admin`, `healthcare_caregiver`, `patient_user`, `auditor`) and granular permissions marked `TBC`.
- **Server-Side Enforcement:** Backend must independently validate every permission, patient/device assignment, and audit trail (`audit.view`) on every API call.
- **Hardware Command Safety Gateway:** Define authoritative WebSocket/MQTT command acknowledgement contract, hardware interlocks, and rate limiting before enabling `device.control.execute`.
- **Contrast Remediation Gate:** Re-verify light-theme secondary link (`3.50:1`) and dark-theme error text (`3.88:1`) pairings against WCAG 2.2 AA (`4.5:1`) before production release.
