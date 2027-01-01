import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  MonitorSmartphone,
  ShieldCheck,
  UserCheck,
  Wifi,
} from 'lucide-react';

export const HeroAndIntroSections: React.FC = () => (
  <>
    {/* SECTION 2: HERO / MAIN BANNER */}
    <section id="home" className="sc-hero" style={{ scrollMarginTop: 76 }}>
      <div className="sc-landing-container sc-hero-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <span className="sc-eyebrow" style={{ alignSelf: 'flex-start' }}>
            <Activity size={13} aria-hidden="true" />
            Smart Healthcare &amp; Intelligent Mobility
          </span>
          <h1 className="sc-hero-title">
            Smarter Healthcare. Safer Mobility. Better Care.
          </h1>
          <p style={{ fontSize: 17, color: 'var(--color-text-secondary)', maxWidth: 560, lineHeight: 1.6 }}>
            SustainaCare brings intelligent healthcare technology, connected patient monitoring, and
            innovative mobility solutions together to create a safer, smarter, and more accessible
            healthcare experience.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
            <a href="#solutions" className="btn btn-primary btn-lg">
              Explore Our Solutions <ArrowRight size={17} />
            </a>
            <Link to="/login" className="btn btn-secondary btn-lg">
              Access Your Portal
            </Link>
          </div>
        </div>

        <div className="sc-hero-visual">
          <img
            src="/images/sustainacare-bed-wheelchair.jpg"
            alt="SustainaCare intelligent convertible hospital bed and wheelchair system"
            className="sc-hero-img"
          />
          <div className="sc-hero-float-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="sc-badge sc-badge-success">
                <Wifi size={13} aria-hidden="true" /> IoT Connected
              </span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>
                Bed-to-Wheelchair &amp; Health Telemetry
              </span>
            </div>
            <span className="sc-badge sc-badge-neutral">SIMULATED / DEMO PREVIEW</span>
          </div>
        </div>
      </div>
    </section>

    {/* SECTION 3: TRUST / PRODUCT VALUE HIGHLIGHTS */}
    <section aria-label="Product value highlights" className="sc-landing-section sc-landing-section-alt" style={{ padding: '36px 0' }}>
      <div className="sc-landing-container sc-grid-4">
        {[
          {
            icon: HeartPulse,
            title: 'Intelligent Patient Monitoring',
            desc: 'Continuous visibility into supported patient health parameters with clear timestamps and status.',
          },
          {
            icon: Wifi,
            title: 'Connected Healthcare Technology',
            desc: 'Reliable IoT communication linking bedside hardware, backend services, and web portals.',
          },
          {
            icon: UserCheck,
            title: 'Enhanced Patient Mobility',
            desc: 'Convertible bed-to-wheelchair architecture designed to support comfort and reduce transfer strain.',
          },
          {
            icon: ShieldCheck,
            title: 'Caregiver Assistance',
            desc: 'Role-scoped dashboards and alert workflows built for doctors, nurses, and family members.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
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
              <h3>{item.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>

    {/* SECTION 4: ABOUT SUSTAINACARE */}
    <section id="about" className="sc-landing-section">
      <div className="sc-landing-container sc-grid-2" style={{ gap: 40, alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <span className="sc-eyebrow" style={{ alignSelf: 'flex-start' }}>About SustainaCare</span>
          <h2>Redefining the Future of Patient Care</h2>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15.5, lineHeight: 1.65 }}>
            SustainaCare is designed to address important challenges in modern healthcare by
            combining intelligent mobility solutions with connected patient monitoring technology.
          </p>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 15.5, lineHeight: 1.65 }}>
            Our integrated approach focuses on reducing physical strain during patient transfers,
            improving accessibility, supporting healthcare professionals, and providing better
            visibility into patient health information. Through IoT connectivity and a
            user-friendly digital platform, SustainaCare aims to make patient care more connected,
            accessible, and efficient.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            {[
              'Patient-Centered Design',
              'Intelligent Monitoring',
              'Connected Care Ecosystem',
            ].map((val) => (
              <div key={val} style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
                <CheckCircle2 size={18} style={{ color: 'var(--color-success)' }} aria-hidden="true" />
                <span>{val}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 6 }}>
            <a href="#solutions" className="btn btn-primary">
              Discover SustainaCare <ArrowRight size={16} />
            </a>
          </div>
        </div>

        <div className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <img
            src="/images/sustainacare-care-ecosystem.jpg"
            alt="Healthcare professionals reviewing connected patient monitoring telemetry"
            loading="lazy"
            style={{ width: '100%', borderRadius: 'var(--radius-md)', objectFit: 'cover', aspectRatio: '16 / 10' }}
          />
          <div className="sc-card-alt" style={{ fontSize: 13.5, color: 'var(--color-text-secondary)' }}>
            Designed to unify physical mobility hardware with secure, role-based digital monitoring.
          </div>
        </div>
      </div>
    </section>

    {/* SECTION 5: OUR SOLUTION */}
    <section id="solutions" className="sc-landing-section sc-landing-section-alt">
      <div className="sc-landing-container">
        <div className="sc-section-header">
          <span className="sc-eyebrow">Our Solutions</span>
          <h2>One Integrated Solution for Better Healthcare</h2>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Two coordinated pillars working together to support mobility, visibility, and care coordination.
          </p>
        </div>

        <div className="sc-grid-2" style={{ gap: 24 }}>
          {/* Component A */}
          <div className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="sc-badge sc-badge-info" style={{ alignSelf: 'flex-start' }}>
              Hardware Pillar
            </span>
            <h3>A. Intelligent Convertible Bed and Wheelchair</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 14.5 }}>
              An innovative mobility solution designed to combine hospital bed functionality with
              wheelchair mobility, supporting patient comfort and reducing the need for manual
              patient transfers.
            </p>
            <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}>
                <strong>Dual-Mode Mobility Architecture</strong>
                <span className="sc-badge sc-badge-neutral">On-Device Hardware Control</span>
              </div>
              <div className="sc-kv-grid">
                <div className="sc-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>Hospital Bed Mode</div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>Flat Rest (0°)</div>
                  <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    Continuous bedside posture &amp; pressure support
                  </div>
                </div>
                <div className="sc-card" style={{ padding: 14 }}>
                  <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)' }}>Wheelchair Mode</div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginTop: 2 }}>Seated Mobility (78°)</div>
                  <div style={{ fontSize: 12.5, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    Integrated transfer-reducing mobility configuration
                  </div>
                </div>
              </div>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14 }}>
              <li>Convertible bed and wheelchair functionality</li>
              <li>Patient comfort and accessibility</li>
              <li>Designed to support elderly and mobility-restricted patients</li>
              <li>Integrated healthcare technology</li>
            </ul>
          </div>

          {/* Component B */}
          <div className="sc-card sc-hover-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="sc-badge sc-badge-success" style={{ alignSelf: 'flex-start' }}>
              Digital Platform · SIMULATED / DEMO
            </span>
            <h3>B. IoT-Based Patient Monitoring Platform</h3>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 14.5 }}>
              A connected monitoring platform that collects and presents patient health information
              through integrated sensors and IoT communication.
            </p>
            <div className="sc-card-alt" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <strong>Sample Telemetry Preview (Demo Only)</strong>
                <span className="sc-badge sc-badge-neutral">Not Clinical Data</span>
              </div>
              <div className="sc-kv-grid">
                <div className="sc-card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Heart Rate</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }} className="tabular-nums">76 BPM</div>
                </div>
                <div className="sc-card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>SpO₂</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }} className="tabular-nums">98 %</div>
                </div>
                <div className="sc-card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Temperature</div>
                  <div style={{ fontSize: 20, fontWeight: 700 }} className="tabular-nums">36.8 °C</div>
                </div>
                <div className="sc-card" style={{ padding: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Device Status</div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MonitorSmartphone size={15} /> Connected
                  </div>
                </div>
              </div>
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.5 }}>
              <li>Health parameter monitoring &amp; connected sensor data</li>
              <li>Health information visualization &amp; historical records</li>
              <li>Device connectivity monitoring, alerts, and notifications</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </>
);
