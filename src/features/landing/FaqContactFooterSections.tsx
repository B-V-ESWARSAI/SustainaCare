import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Activity,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Info,
  Mail,
  Send,
} from 'lucide-react';

const FAQ_ITEMS = [
  {
    q: '1. What is SustainaCare?',
    a: 'SustainaCare is an IoT-enabled smart healthcare platform combining an intelligent convertible hospital bed and wheelchair system with connected patient health monitoring and role-based web portals.',
  },
  {
    q: '2. What problem does SustainaCare aim to address?',
    a: 'It addresses fragmented patient monitoring, physical strain during manual bed-to-wheelchair transfers, delayed visibility into device connectivity issues, and lack of structured caregiver and family communication.',
  },
  {
    q: '3. How does the convertible bed and wheelchair system work?',
    a: 'The physical hardware is designed to transition between hospital bed and wheelchair configurations via onboard controls and hardware safety mechanisms. The website displays read-only status without issuing physical movement commands.',
  },
  {
    q: '4. What health parameters can SustainaCare monitor?',
    a: 'Supported parameters in the baseline specification include heart rate, SpO₂, body temperature, patient presence/load, and device-reported motion/orientation. Additional sensors require hardware verification.',
  },
  {
    q: '5. How does IoT connectivity work in SustainaCare?',
    a: 'Embedded sensors and controllers transmit readings through the IoT pipeline to backend services, which validate timestamps, freshness, and authorization before presenting data in the web portal.',
  },
  {
    q: '6. Who can access the SustainaCare platform?',
    a: 'Seven defined roles: Super Administrator, Hospital / Facility Administrator, Doctor / Healthcare Professional, Nurse / Professional Caregiver, Technical Support, Patient, and authorized Family Member.',
  },
  {
    q: '7. Can family members monitor patient information?',
    a: 'Yes, when explicitly linked and authorized through patient consent or an approved facility workflow. Shared categories can be configured and revoked at any time.',
  },
  {
    q: '8. How can healthcare professionals access the platform?',
    a: 'Doctors and nurses sign in through the Login portal using facility-provisioned credentials and can view only the patients and devices assigned to them.',
  },
  {
    q: '9. Does SustainaCare provide device status monitoring?',
    a: 'Yes. Authorized users and Technical Support can view device online/offline connectivity, last communication time, battery status, sensor availability, and technical faults.',
  },
  {
    q: '10. How can I contact the SustainaCare team?',
    a: 'Use the Contact Us form below or reach out via the verified contact email listed in the footer.',
  },
];

const contactSchema = z.object({
  fullName: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Enter a valid email address.'),
  phone: z.string().optional(),
  organization: z.string().optional(),
  subject: z.string().min(3, 'Subject is required.'),
  message: z.string().min(10, 'Message must be at least 10 characters.'),
  honeypot: z.string().max(0).optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

export const FaqContactFooterSections: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [submitState, setSubmitState] = useState<'idle' | 'demo-blocked'>('idle');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { honeypot: '' },
  });

  const onSubmit = async (values: ContactForm) => {
    if (values.honeypot) return;
    await new Promise((r) => setTimeout(r, 200));
    // Honest state: no backend contact endpoint exists in demo mode
    setSubmitState('demo-blocked');
  };

  return (
    <>
      {/* SECTION 11: FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="sc-landing-section">
        <div className="sc-landing-container" style={{ maxWidth: 880 }}>
          <div className="sc-section-header">
            <span className="sc-eyebrow">FAQ</span>
            <h2>Frequently Asked Questions</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="sc-faq-item">
                  <button
                    type="button"
                    className="sc-faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                  >
                    <span>{item.q}</span>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                  {isOpen && (
                    <div id={`faq-panel-${idx}`} className="sc-faq-panel">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12: CONTACT / GET IN TOUCH */}
      <section id="contact" className="sc-landing-section sc-landing-section-alt">
        <div className="sc-landing-container sc-grid-2" style={{ gap: 36, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <span className="sc-eyebrow" style={{ alignSelf: 'flex-start' }}>Contact Us</span>
            <h2>Let&apos;s Build a Better Healthcare Experience Together</h2>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 15.5, lineHeight: 1.65 }}>
              Connect with the SustainaCare team to learn more about our healthcare technology,
              mobility solutions, and connected patient monitoring platform.
            </p>
            <div className="sc-card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Mail size={20} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              <div>
                <div style={{ fontSize: 12, color: 'var(--color-text-secondary)' }}>Project Contact</div>
                <strong>contact@sustainacare.org</strong>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="sc-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {submitState === 'demo-blocked' && (
              <div
                role="status"
                style={{
                  display: 'flex',
                  gap: 10,
                  alignItems: 'flex-start',
                  padding: '12px 14px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--color-info-bg)',
                  color: 'var(--color-info-fg)',
                  fontSize: 13,
                }}
              >
                <Info size={18} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Validation Passed (Demo Mode):</strong> No contact backend service is
                  connected yet, so this inquiry was not transmitted to a server.
                </div>
              </div>
            )}

            {/* Honeypot spam protection */}
            <input type="text" tabIndex={-1} autoComplete="off" style={{ display: 'none' }} {...register('honeypot')} />

            <div className="sc-grid-2">
              <div className="sc-field">
                <label className="sc-label" htmlFor="c-name">Full Name *</label>
                <input id="c-name" className="sc-input" aria-invalid={Boolean(errors.fullName)} {...register('fullName')} />
                {errors.fullName && <span className="sc-field-error">{errors.fullName.message}</span>}
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="c-email">Email Address *</label>
                <input id="c-email" type="email" className="sc-input" aria-invalid={Boolean(errors.email)} {...register('email')} />
                {errors.email && <span className="sc-field-error">{errors.email.message}</span>}
              </div>
            </div>

            <div className="sc-grid-2">
              <div className="sc-field">
                <label className="sc-label" htmlFor="c-phone">Phone Number</label>
                <input id="c-phone" type="tel" className="sc-input" {...register('phone')} />
              </div>
              <div className="sc-field">
                <label className="sc-label" htmlFor="c-org">Organization / Hospital Name</label>
                <input id="c-org" className="sc-input" {...register('organization')} />
              </div>
            </div>

            <div className="sc-field">
              <label className="sc-label" htmlFor="c-subj">Subject *</label>
              <input id="c-subj" className="sc-input" aria-invalid={Boolean(errors.subject)} {...register('subject')} />
              {errors.subject && <span className="sc-field-error">{errors.subject.message}</span>}
            </div>

            <div className="sc-field">
              <label className="sc-label" htmlFor="c-msg">Message *</label>
              <textarea id="c-msg" rows={4} className="sc-textarea" aria-invalid={Boolean(errors.message)} {...register('message')} />
              {errors.message && <span className="sc-field-error">{errors.message.message}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
              <Send size={16} /> {isSubmitting ? 'Validating...' : 'Send Message'}
            </button>
          </form>
        </div>
      </section>

      {/* SECTION 13: FINAL CALL TO ACTION */}
      <section className="sc-landing-section">
        <div className="sc-landing-container">
          <div
            className="sc-card"
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-text)',
              padding: '48px 32px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 14,
              borderRadius: 'var(--radius-sheet)',
            }}
          >
            <h2 style={{ color: 'var(--color-primary-text)', fontSize: 'clamp(24px, 3vw, 34px)' }}>
              Better Care Starts with Smarter Connections.
            </h2>
            <p style={{ maxWidth: 580, opacity: 0.92, fontSize: 16 }}>
              Discover how SustainaCare brings intelligent mobility and connected healthcare
              monitoring together.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginTop: 8 }}>
              <a href="#about" className="btn btn-secondary btn-lg">
                Explore SustainaCare
              </a>
              <Link
                to="/login"
                className="btn btn-outline btn-lg"
                style={{
                  borderColor: 'var(--color-primary-text)',
                  color: 'var(--color-primary-text)',
                }}
              >
                Login to Your Portal <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 14: FOOTER */}
      <footer className="sc-pub-footer">
        <div className="sc-landing-container">
          <div className="sc-footer-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-primary-text)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Activity size={18} aria-hidden="true" />
                </div>
                <strong style={{ fontSize: 16 }}>SustainaCare</strong>
              </div>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                Smart Healthcare, IoT-Based Patient Monitoring, and Intelligent Mobility Solutions.
              </p>
            </div>

            <div>
              <div className="sc-footer-heading">Quick Links</div>
              <ul className="sc-footer-list">
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About Us</a></li>
                <li><a href="#solutions">Our Solutions</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#how-it-works">How It Works</a></li>
                <li><a href="#contact">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <div className="sc-footer-heading">Platform</div>
              <ul className="sc-footer-list">
                <li><Link to="/login">Login</Link></li>
                <li><Link to="/login">Patient Portal</Link></li>
                <li><Link to="/login">Healthcare Professional Portal</Link></li>
                <li><Link to="/login">Family Member Portal</Link></li>
              </ul>
            </div>

            <div>
              <div className="sc-footer-heading">Legal</div>
              <ul className="sc-footer-list">
                <li><a href="#faq">Privacy Policy</a></li>
                <li><a href="#faq">Terms and Conditions</a></li>
                <li><a href="#faq">Cookie Policy</a></li>
              </ul>
            </div>

            <div>
              <div className="sc-footer-heading">Contact</div>
              <ul className="sc-footer-list">
                <li>contact@sustainacare.org</li>
                <li style={{ color: 'var(--color-text-secondary)', fontSize: 12.5 }}>
                  SustainaCare Healthcare Technology Platform
                </li>
              </ul>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              paddingTop: 20,
              fontSize: 12.5,
              color: 'var(--color-text-secondary)',
            }}
          >
            <span>© {new Date().getFullYear()} SustainaCare. All rights reserved.</span>
            <span>Pre-login Public Website · Design System v3.0</span>
          </div>
        </div>
      </footer>
    </>
  );
};

