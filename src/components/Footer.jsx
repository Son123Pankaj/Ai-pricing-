import React from 'react';
import { ArrowUpRight, ChevronRight, Mail, MapPin, PhoneCall } from 'lucide-react';

const YEAR = new Date().getFullYear();
const PRODUCTS = [
  ['CRM', 'https://www.avyukta.in/crm/'],
  ['AI', 'https://www.avyukta.in/ai/'],
  ['Omni', 'https://www.avyukta.in/omni'],
  ['A2Z', 'https://www.avyukta.in/a2z'],
  ['Domestic', 'https://www.avyukta.in/domestic/'],
  ['International', 'https://www.avyukta.in/international/'],
  ['Dubai', 'https://www.avyukta.in/dubai/'],
  ['Global', 'https://www.avyukta.in/global/'],
  ['Unlimited', 'https://www.avyukta.in/convo'],
  ['WABA', 'https://www.avyukta.in/waba/'],
  ['Truecaller', 'https://www.avyukta.in/truecaller/'],
  ['Alliance', 'https://www.avyukta.in/alliance/'],
  ['ITfy', 'https://www.avyukta.in/itfy/'],
  ['Avyukta Promotions', 'https://www.avyukta.in/promotions/'],
  ['Avyukta Brochure', 'https://www.avyukta.in/brochure/'],
  ['Feature List', 'https://www.avyukta.in/features'],
];
const REFERENCES = [
  ['About Us', 'https://www.avyukta.in/about-us.php'],
  ['Partner', 'https://www.avyukta.in/partner/'],
  ['Architecture', 'https://www.avyukta.in/architecture.php'],
  ['Tutorials', 'https://www.avyukta.in/tutorials.php'],
  ['Case Study', 'https://www.avyukta.in/case.php'],
  ['Contact Us', '/contact'],
  ['Request a Feature', 'https://www.avyukta.in/requestafeature/'],
  ['CRM Pricing', 'https://www.avyukta.in/crmpricing/'],
  ['AI Pricing', 'https://www.avyukta.in/aipricing/'],
  ['Avyukta Price Portal', 'https://www.avyukta.in/portal'],
  ['Mobile App', 'https://www.avyukta.in/mobileapp/'],
];

export default function Footer({ navigateTo }) {
  const local = (event, href) => {
    if (!href.startsWith('/')) return;
    event.preventDefault();
    navigateTo(href);
  };

  return (
    <footer className="studio-footer studio-reference-footer">
      <div className="studio-container">
        <div className="studio-footer-panels">
          <div className="studio-footer-panel">
            <section className="studio-footer-intro">
              <h3>Avyukta IntelliCall</h3>
              <p>
                Avyukta IntelliCall has been providing call center technology
                solutions since 2008, with experience across dialer software,
                CRM integrations, VoIP and telephony for BPOs and enterprises.
              </p>
            </section>

            <nav className="studio-footer-col studio-footer-panel-col" aria-label="Products">
              <h3>Products</h3>
              <div className="studio-footer-link-grid">
                {PRODUCTS.map(([name, href]) => (
                  <a key={name} href={href} onClick={event => local(event, href)} target={href.startsWith('https://') ? '_blank' : undefined} rel={href.startsWith('https://') ? 'noopener noreferrer' : undefined}>
                    <span className="studio-footer-link-icon" aria-hidden="true"><ChevronRight size={14} aria-hidden="true" /></span>
                    <span>{name}</span>
                  </a>
                ))}
              </div>
            </nav>
          </div>

          <div className="studio-footer-panel">
            <nav className="studio-footer-col studio-footer-panel-col" aria-label="References">
              <h3>References</h3>
              <div className="studio-footer-link-grid">
                {REFERENCES.map(([name, href]) => (
                  <a key={name} href={href} onClick={event => local(event, href)} target={href.startsWith('https://') ? '_blank' : undefined} rel={href.startsWith('https://') ? 'noopener noreferrer' : undefined}>
                    <span className="studio-footer-link-icon" aria-hidden="true"><ChevronRight size={14} aria-hidden="true" /></span>
                    <span>{name}</span>
                  </a>
                ))}
              </div>
            </nav>

            <section className="studio-footer-col studio-footer-panel-col studio-footer-contact">
              <h3>Contact Us</h3>
              <span className="studio-footer-contact-label">PHONE</span>
              <a href="tel:+918560000600"><PhoneCall size={16} aria-hidden="true" /> +91 85600 00600</a>
              <span className="studio-footer-contact-label">LOCATION</span>
              <a className="footer-address" href="https://g.page/avyukta-intellicall?share" target="_blank" rel="noopener noreferrer">
                <MapPin size={17} aria-hidden="true" />
                <span>A-26, Laxminarayan Vihar, Between Mahadev Mandir and Kirana, Near Kotecha Building, Vande Mataram Road, Bharat Mata Circle, Jaipur, 302020</span>
              </a>
              <a href="/contact" className="studio-footer-cta" onClick={event => local(event, '/contact')}>
                Request a demo <ArrowUpRight size={17} aria-hidden="true" />
              </a>
              <a href="mailto:sales@avyukta.in" aria-label="Email sales@avyukta.in"><Mail size={16} aria-hidden="true" /> sales[At]avyukta.in</a>
              <div className="studio-socials">
                <a
                  href="https://www.facebook.com/dialerindia"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="social-fb"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
                  </svg>
                </a>
                <a
                  href="https://twitter.com/avyukta_ecall"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="social-x"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
                <a
                  href="https://www.linkedin.com/company/avyukta-intellicall1/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="social-in"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.94V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                  </svg>
                </a>
                <a
                  href="https://www.youtube.com/channel/UCAsFNU9xLxzQYixHDnronAw/videos"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="social-yt"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
                  </svg>
                </a>
              </div>
            </section>
          </div>
        </div>

        <div className="studio-footer-bottom">
          <span>© {YEAR} Avyukta IntelliCall. All rights reserved.</span>
          <div>
            {[['Terms', '/terms'], ['Refund policy', '/refund']].map(([name, href]) => (
              <a key={href} href={href} onClick={event => local(event, href)}>{name}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
