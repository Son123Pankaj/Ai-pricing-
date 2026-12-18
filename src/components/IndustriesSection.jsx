import React from 'react';
import { 
  Landmark, 
  Headphones, 
  HeartPulse, 
  GraduationCap, 
  ShoppingCart, 
  Building2, 
  LifeBuoy,
  ArrowRight,
  Workflow
} from 'lucide-react';
import { SectionHeading } from './StudioParts';
import IndustriesTable from './IndustriesTable';

const INDUSTRIES = [
  {
    id: 'banking',
    title: 'Banking & Financial Services',
    icon: Landmark,
    accent: '#0369a1', // Sky Blue (WCAG AA)
    badge: 'BFSI & Fintech',
    description: 'Automate loan eligibility checks, payment reminder calls, EMI updates, and secure transaction confirmations.',
    highlight: 'Instant Payment Follow-ups',
    bpaWorkflow: {
      tag: 'BFSI Collections BPA',
      steps: [
        { num: '01', title: 'Overdue Webhook', desc: 'Core Banking / LOS detects overdue EMI & triggers automated campaign' },
        { num: '02', title: 'AI Voice Auth & Negotiation', desc: 'Voice bot verifies DOB & agrees on payment commitment in Hindi/English' },
        { num: '03', title: 'Instant WhatsApp UPI', desc: 'Dispatches secure payment link with timestamped token via WhatsApp API' },
        { num: '04', title: 'Ledger Disposition', desc: 'Marks PTP in CRM, updates ledger, and pauses automated dialer' }
      ]
    }
  },
  {
    id: 'bpo',
    title: 'BPO & Call Centers',
    icon: Headphones,
    accent: '#6d28d9', // Violet (WCAG AA)
    badge: 'High Concurrency',
    description: 'High-volume outbound predictive dialing, live agent handoff, sub-500ms voice cadence, and real-time call disposition.',
    highlight: '100+ Concurrent Channels',
    bpaWorkflow: {
      tag: 'Predictive Sales BPA',
      steps: [
        { num: '01', title: 'Campaign Blast', desc: 'Predictive cloud dialer spins 500+ contacts concurrently' },
        { num: '02', title: 'AI Pitch & CAD Screening', desc: 'Sub-500ms voice cadence pitches and filters answering machines in 1.2s' },
        { num: '03', title: 'Live Agent Handoff', desc: 'Warm SIP transfer to senior closer within 200ms of purchase intent' },
        { num: '04', title: 'Disposition & Audio Sync', desc: 'Call transcript, sentiment score & full audio logged into CRM' }
      ]
    }
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Clinics',
    icon: HeartPulse,
    accent: '#be123c', // Rose (WCAG AA)
    badge: 'Clinical Telephony',
    description: 'Patient appointment reminders, doctor OPD schedule management, diagnostic test alerts, and post-consultation care calls.',
    highlight: 'Reduce Patient No-Shows',
    bpaWorkflow: {
      tag: 'Clinic OPD BPA',
      steps: [
        { num: '01', title: 'HMS 24h Trigger', desc: 'Hospital management system triggers reminder 24 hrs prior to appointment' },
        { num: '02', title: 'Voice Confirmation', desc: 'AI verifies patient attendance & handles reschedule or cancel requests' },
        { num: '03', title: 'WhatsApp Directions & Token', desc: 'Sends clinic map pin, digital token & fasting instructions' },
        { num: '04', title: 'Doctor Slot Sync', desc: 'HMS calendar marked confirmed or slot released for walk-in patients' }
      ]
    }
  },
  {
    id: 'education',
    title: 'Education & EdTech',
    icon: GraduationCap,
    accent: '#2563eb', // Royal Blue
    badge: 'Admissions & Counseling',
    description: 'Student admission enquiry qualification, entrance exam updates, webinar invitations, and fee schedule reminders.',
    highlight: 'Faster Lead Qualification',
    bpaWorkflow: {
      tag: 'EdTech Admission BPA',
      steps: [
        { num: '01', title: 'Inquiry Ingestion', desc: 'Digital marketing lead captured via portal or Google Ads' },
        { num: '02', title: '60s Instant AI Callback', desc: 'AI counselor dials prospect to evaluate exam goals & budget' },
        { num: '03', title: 'WhatsApp Prospectus', desc: 'Fires course brochure PDF, fee breakdown & scholarship link' },
        { num: '04', title: 'Counselor Calendar Slot', desc: 'Books 1-on-1 counseling demo and updates CRM stage to Qualified' }
      ]
    }
  },
  {
    id: 'ecommerce',
    title: 'E-commerce & Retail',
    icon: ShoppingCart,
    accent: '#b45309', // Amber (WCAG AA)
    badge: 'Order Operations',
    description: 'Automated cash-on-delivery (COD) order verification calls, shipment tracking notifications, and abandoned cart recovery.',
    highlight: 'Lower Return-to-Origin (RTO)',
    bpaWorkflow: {
      tag: 'COD Order Shield BPA',
      steps: [
        { num: '01', title: 'Shopify / WooCommerce Webhook', desc: 'New Cash-on-Delivery order placed above threshold value' },
        { num: '02', title: 'Address & Intent Verification', desc: 'AI agent calls customer to confirm delivery address & pincode' },
        { num: '03', title: 'WMS Warehouse Release', desc: 'If confirmed, marks Approved for Dispatch in courier shipping API' },
        { num: '04', title: 'RTO Loss Prevention', desc: 'If buyer cancels, holds shipment, saving forward + return freight' }
      ]
    }
  },
  {
    id: 'real-estate',
    title: 'Real Estate & Builders',
    icon: Building2,
    accent: '#c2410c', // Coral Brand (WCAG AA)
    badge: 'Property Enquiries',
    description: 'Pre-qualify buyer budgets, schedule on-site flat visits, automate builder CRM updates, and manage NRI investor calls.',
    highlight: 'Schedule Site Visits Faster',
    bpaWorkflow: {
      tag: 'Property Site Visit BPA',
      steps: [
        { num: '01', title: 'Portal Lead Webhook', desc: '99acres / MagicBricks / Meta buyer inquiry received' },
        { num: '02', title: 'Budget & Timeline Audit', desc: 'AI queries budget bracket (1Cr - 2Cr), unit type & timeline' },
        { num: '03', title: 'WhatsApp Project Kit', desc: 'Sends floor plans, amenities brochure & site walkthrough video' },
        { num: '04', title: 'Site Tour Calendar Invite', desc: 'Locks weekend site visit & alerts relationship manager via SMS' }
      ]
    }
  },
  {
    id: 'support',
    title: 'Customer Support',
    icon: LifeBuoy,
    accent: '#047857', // Emerald (WCAG AA)
    badge: '24/7 Operations',
    description: '24/7 routine inquiry handling, ticket status lookups, multi-channel customer triage, and seamless human agent escalation.',
    highlight: '24/7 Voice & WhatsApp Support',
    bpaWorkflow: {
      tag: 'Omnichannel Triage BPA',
      steps: [
        { num: '01', title: 'Inbound IVR Bypass', desc: 'Caller dials toll-free, answered in 0 seconds with zero hold time' },
        { num: '02', title: 'Tier-1 Intent Diagnosis', desc: 'Voice bot verifies ticket ID or diagnoses issue via knowledge base' },
        { num: '03', title: 'Ticketing API Action', desc: 'Auto-resolves query or creates ticket in Zendesk / Freshdesk / Jira' },
        { num: '04', title: 'Context-Preserved Transfer', desc: 'Escalates complex cases to human tech with live transcribed notes' }
      ]
    }
  }
];

export default function IndustriesSection({ navigateTo }) {
  const local = (e, path) => {
    if (navigateTo) {
      e.preventDefault();
      navigateTo(path);
    }
  };

  return (
    <section id="industries" className="studio-section industries-section">
      <div className="studio-container">
        <SectionHeading 
          centered 
          eyebrow="TAILORED INDUSTRY SOLUTIONS" 
          title="Industries We" 
          accent="Serve." 
          text="Avyukta Intellicall conversational voice agents, cloud dialers, and Business Process Automation (BPA) workflows are configured for each industry's customer journey."
        />

        <IndustriesTable industries={INDUSTRIES} />

        <div className="industry-cta-strip">
          <div>
            <strong>Need a specialized workflow for your industry?</strong>
            <p>Our telecom engineers and solution architects configure scripts, CRM stages, and numbers for your domain.</p>
          </div>
          <a href="/contact" className="studio-btn studio-btn-primary" onClick={e => local(e, '/contact')}>
            Request tailored demo <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
