import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  HeartPulse,
  History,
  LineChart,
  MonitorSmartphone,
  ShieldCheck,
  Stethoscope,
  UserCheck,
  UserRound,
  Users,
  Wifi,
  Wrench,
} from 'lucide-react';

export const CapabilitiesAndRolesSections: React.FC = () => (
  <>
    {/* SECTION 6: KEY FEATURES */}
    <section id="features" className="sc-landing-section">
      <div className="sc-landing-container">
        <div className="sc-section-header">
          <span className="sc-eyebrow">Key Features</span>
          <h2>Powerful Features Designed Around Better Care</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Built for clarity, role-based security, and dependable visibility across care teams.
          </p>
        </div>

        <div className="sc-grid-4">
          {[
            {
              icon: HeartPulse,
              title: '1. Smart Health Monitoring',
              desc: 'Monitor supported patient health parameters through integrated sensors and connected monitoring technology.',
            },
            {
              icon: LineChart,
              title: '2. Real-Time Data Visualization',
              desc: 'View incoming health information through an organized and accessible digital interface.',
            },
            {
              icon: Wifi,
              title: '3. IoT Connectivity',
              desc: 'Enable communication between connected medical sensors, devices, and the backend platform.',
            },
            {
              icon: Bell,
              title: '4. Intelligent Alert Management',
              desc: 'Present important health and device-related events to authorized users through notifications.',
            },
            {
              icon: History,
              title: '5. Patient Health History',
              desc: 'Access available historical readings and monitoring information for better visibility.',
            },
            {
              icon: MonitorSmartphone,
              title: '6. Device Status Monitoring',
              desc: 'View device connectivity, availability, battery status, and relevant technical information where supported.',
            },
            {
              icon: Stethoscope,
              title: '7. Caregiver Support',
              desc: 'Help doctors, nurses, and caregivers access relevant patient information based on their permissions.',
            },
            {
              icon: Users,
              title: '8. Family Connectivity',
              desc: 'Allow authorized family members to access the patient information shared with them.',
            },
          ].map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-surface-alt)',
                    color: 'var(--color-primary)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3>{f.title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>

    {/* SECTION 7: HOW SUSTAINACARE WORKS */}
    <section id="how-it-works" className="sc-landing-section sc-landing-section-alt">
      <div className="sc-landing-container">
        <div className="sc-section-header">
          <span className="sc-eyebrow">How It Works</span>
          <h2>Connected Technology. Simplified Patient Care.</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            End-to-end telemetry flow from bedside sensors to authorized role-based portals.
          </p>
        </div>

        <div className="sc-process-grid">
          {[
            {
              step: '1',
              title: 'Patient Health Data Collection',
              desc: 'Integrated sensors collect supported patient health parameters.',
            },
            {
              step: '2',
              title: 'IoT Data Transmission',
              desc: 'Collected information is transmitted through the connected IoT infrastructure.',
            },
            {
              step: '3',
              title: 'Backend Processing',
              desc: 'The backend receives, validates, processes, and manages the incoming information.',
            },
            {
              step: '4',
              title: 'Dashboard Visualization',
              desc: 'Authorized healthcare professionals and permitted users access relevant patient information.',
            },
            {
              step: '5',
              title: 'Alerts and Notifications',
              desc: 'Important health and device events are communicated to the appropriate authorized users.',
            },
          ].map((s) => (
            <div key={s.step} className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="sc-step-num" aria-hidden="true">{s.step}</div>
              <h3>Step {s.step}: {s.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* SECTION 8: WHO CAN USE SUSTAINACARE? */}
    <section id="roles" className="sc-landing-section">
      <div className="sc-landing-container">
        <div className="sc-section-header">
          <span className="sc-eyebrow">7 Supported Roles</span>
          <h2>Designed for Everyone Involved in Patient Care</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Each user signs into a dedicated, permission-scoped experience tailored to their responsibilities.
          </p>
        </div>

        <div className="sc-grid-4">
          {[
            {
              icon: ShieldCheck,
              title: '1. Super Administrator',
              desc: 'Manages platform-level configurations, users, facilities, and system administration.',
            },
            {
              icon: Building2,
              title: '2. Hospital / Facility Administrator',
              desc: 'Manages facility operations, patient information, staff assignments, and connected devices within the assigned facility.',
            },
            {
              icon: Stethoscope,
              title: '3. Doctor / Healthcare Professional',
              desc: 'Accesses assigned patient health information, monitoring history, trends, and relevant alerts.',
            },
            {
              icon: UserCheck,
              title: '4. Nurse / Professional Caregiver',
              desc: 'Supports daily patient care through assigned patient information and alert management.',
            },
            {
              icon: Wrench,
              title: '5. Technical Support',
              desc: 'Monitors device connectivity, technical status, and device-related issues.',
            },
            {
              icon: UserRound,
              title: '6. Patient',
              desc: 'Accesses personal health information, monitoring history, and available device information.',
            },
            {
              icon: Users,
              title: '7. Family Member',
              desc: 'Views patient information that has been explicitly shared through authorized access.',
            },
          ].map((r) => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-surface-alt)',
                    color: 'var(--color-primary)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3>{r.title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>{r.desc}</p>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/login" className="btn btn-primary btn-lg">
            Access Your Portal <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>

    {/* SECTION 9: WHY SUSTAINACARE? */}
    <section className="sc-landing-section sc-landing-section-alt">
      <div className="sc-landing-container sc-grid-2" style={{ gap: 36, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="sc-eyebrow" style={{ alignSelf: 'flex-start' }}>Why Choose SustainaCare?</span>
          <h2>Why Choose SustainaCare?</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15 }}>
            A unified approach to intelligent mobility and connected patient visibility without
            fragmented tools.
          </p>
          <div className="sc-grid-2" style={{ marginTop: 6 }}>
            {[
              'Integrated Healthcare Technology',
              'Patient-Centered Mobility Design',
              'Connected Health Monitoring',
              'Improved Caregiver Visibility',
              'Accessible Digital Experience',
              'Centralized Patient Information',
            ].map((prop) => (
              <div key={prop} className="sc-card-alt" style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600, fontSize: 13.5 }}>
                <CheckCircle2 size={17} style={{ color: 'var(--color-success)', flexShrink: 0 }} aria-hidden="true" />
                <span>{prop}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 10: PRODUCT EXPERIENCE / PLATFORM PREVIEW */}
        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="sc-eyebrow">Platform Preview</span>
            <span className="sc-badge sc-badge-warning">DEMONSTRATION DATA ONLY</span>
          </div>
          <h3>Experience Connected Healthcare Management</h3>
          <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
              <strong>Sample Unit: SC-UNIT-101 (Demo)</strong>
              <span className="sc-badge sc-badge-success"><Wifi size={12} /> Connected</span>
            </div>
            <div className="sc-kv-grid">
              <div className="sc-card" style={{ padding: 12 }}>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>Heart Rate (Demo)</div>
                <div style={{ fontSize: 18, fontWeight: 700 }} className="tabular-nums">76 BPM</div>
              </div>
              <div className="sc-card" style={{ padding: 12 }}>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>SpO₂ (Demo)</div>
                <div style={{ fontSize: 18, fontWeight: 700 }} className="tabular-nums">98 %</div>
              </div>
              <div className="sc-card" style={{ padding: 12 }}>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>Operating State</div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>Bed Mode (Read-Only)</div>
              </div>
              <div className="sc-card" style={{ padding: 12 }}>
                <div style={{ fontSize: 11.5, color: 'var(--color-text-secondary)' }}>Active Alerts</div>
                <div style={{ fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Activity size={14} /> 1 Sample Notice
                </div>
              </div>
            </div>
          </div>
          <Link to="/login" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            Login to Your Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  </>
);

