import React from 'react';
import './landing.css';
import { LandingNavbar } from './LandingNavbar';
import { HeroAndIntroSections } from './HeroAndIntroSections';
import { CapabilitiesAndRolesSections } from './CapabilitiesAndRolesSections';
import { FaqContactFooterSections } from './FaqContactFooterSections';

export const PublicLandingPage: React.FC = () => (
  <div className="sc-landing">
    <a href="#main-landing-content" className="skip-link">
      Skip to main content
    </a>
    <LandingNavbar />
    <main id="main-landing-content">
      <HeroAndIntroSections />
      <CapabilitiesAndRolesSections />
      <FaqContactFooterSections />
    </main>
  </div>
);
