import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../../app/providers/AuthProvider';

const NAV_LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'solutions', label: 'Our Solutions' },
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'contact', label: 'Contact Us' },
];

export const LandingNavbar: React.FC = () => {
  const { theme, toggleTheme } = useAuth();
  const [activeId, setActiveId] = useState('home');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY + 120;
      for (const item of [...NAV_LINKS].reverse()) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(item.id);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="sc-pub-nav">
      <div className="sc-landing-container sc-pub-nav-inner">
        <a
          href="#home"
          style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'var(--color-text-primary)' }}
        >
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-primary-text)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Activity size={20} aria-hidden="true" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-family-heading)', fontWeight: 700, fontSize: 16 }}>
              SustainaCare
            </div>
            <div style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>
              Smart Healthcare &amp; Mobility
            </div>
          </div>
        </a>

        <nav aria-label="Public website navigation" className="sc-pub-links">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sc-pub-link ${activeId === item.id ? 'is-active' : ''}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="sc-pub-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            onClick={toggleTheme}
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>

          <Link to="/login" className="btn btn-outline btn-sm">
            Login
          </Link>

          <a href="#solutions" className="btn btn-primary btn-sm sc-pub-desktop-cta">
            Explore Solution
          </a>

          <button
            type="button"
            className="btn btn-outline btn-sm sc-pub-mobile-btn"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderTop: '1px solid var(--color-border)',
            padding: '12px 16px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sc-pub-link ${activeId === item.id ? 'is-active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </a>
          ))}
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <Link to="/login" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
              Login
            </Link>
            <a
              href="#solutions"
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              onClick={() => setMobileOpen(false)}
            >
              Explore Solution
            </a>
          </div>
        </nav>
      )}
    </header>
  );
};

