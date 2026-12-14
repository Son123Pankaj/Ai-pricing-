import React from 'react';
import { ArrowUpRight, BriefcaseBusiness, Camera, ChevronRight, Mail, MapPin, PhoneCall } from 'lucide-react';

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
                    <span className="studio-footer-link-icon"><ChevronRight size={14} /></span>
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
                    <span className="studio-footer-link-icon"><ChevronRight size={14} /></span>
                    <span>{name}</span>
                  </a>
                ))}
              </div>
            </nav>

            <section className="studio-footer-col studio-footer-panel-col studio-footer-contact">
              <h3>Contact Us</h3>
              <span className="studio-footer-contact-label">PHONE</span>
              <a href="tel:+918560000600"><PhoneCall size={16} /> +91 85600 00600</a>
              <span className="studio-footer-contact-label">LOCATION</span>
              <a className="footer-address" href="https://g.page/avyukta-intellicall?share" target="_blank" rel="noopener noreferrer">
                <MapPin size={17} />
                <span>A-26, Laxminarayan Vihar, Between Mahadev Mandir and Kirana, Near Kotecha Building, Vande Mataram Road, Bharat Mata Circle, Jaipur, 302020</span>
              </a>
              <a href="/contact" className="studio-footer-cta" onClick={event => local(event, '/contact')}>
                Request a demo <ArrowUpRight size={17} />
              </a>
              <a href="mailto:sales@avyukta.in"><Mail size={16} /> sales[At]avyukta.in</a>
              <div className="studio-socials">
                <a
                  href="https://www.facebook.com/dialerindia"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  <span className="studio-social-letter">f</span>
                </a>
                <a
                  href="https://twitter.com/avyukta_ecall"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                >
                  <span className="studio-social-letter">X</span>
                </a>
                <a
                  href="https://www.linkedin.com/company/avyukta-intellicall1/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <BriefcaseBusiness size={18} />
                </a>
                <a
                  href="https://www.instagram.com/avyukta_intellicall/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  <Camera size={18} />
                </a>
                <a
                  href="https://www.youtube.com/channel/UCAsFNU9xLxzQYixHDnronAw/videos"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                >
                  <span className="studio-social-letter">YT</span>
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
