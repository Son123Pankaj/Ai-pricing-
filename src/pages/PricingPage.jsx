import React from 'react';
import PlanCards from '../components/PlanCards';
import VolumeCalculator from '../components/VolumeCalculator';
import VoiceLibrary from '../components/VoiceLibrary';
import FaqSection from '../components/FaqSection';
import { CUSTOMER_FAQS, normalizePlan } from '../data/offer';
import { Eyebrow, BottomCta } from '../components/StudioParts';
import './PricingPage.css';

export default function PricingPage({ navigateTo }) {
  const plan = normalizePlan(new URLSearchParams(window.location.search).get('plan'));
  const pricingPath = plan ? `/pricing?plan=${plan}` : '/pricing';
  const shortcuts = [
    ['voice-samples', 'Listen to greetings'],
    ['pricing', 'Compare plans'],
    ['volume', 'Estimate monthly costs'],
  ];

  return <div className="studio-page studio-pricing">
    <section className="pricing-intro studio-container">
      <h1>AI voice <span className="studio-accent">plans & pricing</span></h1>
      <p>Hear how each tier sounds, compare per-minute rates and estimate your monthly usage.</p>
      <nav className="pricing-shortcuts" aria-label="On this page">
        {shortcuts.map(([id, label], index) => {
          const href = `${pricingPath}#${id}`;
          return <a key={id} className={`studio-btn ${index === 0 ? 'studio-btn-primary' : 'studio-btn-secondary'}`}
            href={href} onClick={event => { event.preventDefault(); navigateTo(href); }}>{label}</a>;
        })}
      </nav>
    </section>
    <section id="voice-samples" className="studio-section sample-section">
      <div id="campaign-samples" className="studio-container pricing-voice-studio">
        <VoiceLibrary key={plan} initialPlan={plan} navigateTo={navigateTo} headingTag="h2"/>
        <a className="studio-text-link" href="/#industries"
          onClick={event => { event.preventDefault(); navigateTo('/#industries'); }}>Hear full conversations in Industries</a>
      </div>
    </section>
    <PlanCards navigateTo={navigateTo} useSampleLinks/>
    <VolumeCalculator/>
    <section className="studio-section billing-summary" id="billing"><div className="studio-container"><Eyebrow>UNDERSTAND YOUR COMPLETE COST</Eyebrow><h2>What should your quote explain?</h2><div className="customer-job-grid"><article><h3>Usage and phone charges</h3><p>Confirm the AI rate, phone connection, number rental, WhatsApp charges and any fixed platform fees.</p></article><article><h3>Minimums and commitments</h3><p>Ask about initial recharge, deposits, monthly volume, unused credit and cancellation before activation.</p></article><article><h3>How a call is measured</h3><p>The referenced offer uses a 30-second minimum, then six-second increments. A 31-second connected call bills as 36 seconds. Confirm both AI and phone-provider rules.</p></article></div></div></section>
    <FaqSection items={CUSTOMER_FAQS}/><BottomCta navigateTo={navigateTo} heading="Want a complete estimate?" text="Share your preferred voice, language and monthly calling needs. Our team can help clarify the scope and commercials."/>
  </div>;
}
