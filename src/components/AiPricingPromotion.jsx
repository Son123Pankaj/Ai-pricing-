import { Award, Play, Trophy } from 'lucide-react';
import HeroImageSlider from './HeroImageSlider';
import HeroSection from './HeroSection';
import portraitSmall from '../assets/ai-agent-480.webp';
import portraitLarge from '../assets/ai-agent-960.webp';
import { withBase } from '../utils/basePath';
import { trackPromotion } from '../utils/trackPromotion';

const features = [
  ['Contextual Callbacks & Chats', 'Follow up at the right time, with the right context.'],
  ['Automated CRM Updates', 'Calls, chats, notes & outcomes updated instantly.'],
  ['Live Human Transfer', 'Seamlessly hand over to your team, anytime.'],
  ['Self-Help Flow Builder', 'Design & launch AI call or chat flows easily, no coding.'],
  ['GSM, SIP & VoIP Platforms', 'Backed by 18+ years of legacy & experience.'],
  ['Dozens of Regional Indian Languages', '15+ foreign languages.'],
];

const offerId = 'ai-voice-chat-agents';
const metrics = [
  { icon: 6, value: '700+', label: 'Live clients across 11 countries' },
  { icon: 7, value: '4,000+', label: 'Installations' },
  { icon: 8, value: '72-Hour', label: 'Refund policy', href: '/refund' },
  { icon: 9, value: '15+', label: 'Foreign languages' },
  { Symbol: Trophy, value: 'Lowest Price', label: 'Across industry*' },
  { Symbol: Award, value: 'Lower Than', label: 'Your lowest bidder*' },
];

function PosterIcon({ index }) {
  return <i className="voice-icon" aria-hidden="true" style={{ backgroundPositionX: `${index * 100 / 9}%` }} />;
}

function VoiceOffer({ priority }) {
  return (
    <div className="voice-offer">
      <div className="voice-offer-inner">
        <div className="voice-intro">
          <h2><span>AI</span> Voice &amp; Chat Agents</h2>
          <p>Human-Like, Context-Aware Conversations<br />That Drive Real Business Results!</p>
        </div>
        <div className="voice-art">
          <img src={portraitLarge} srcSet={`${portraitSmall} 480w, ${portraitLarge} 960w`}
            sizes="(max-width: 740px) 100vw, 45vw" alt="Avyukta’s headset assistant in a navy blazer in front of a glowing digital globe"
            width="960" height="960" fetchPriority={priority ? 'high' : 'auto'} loading={priority ? 'eager' : 'lazy'} />
        </div>
        <ul className="voice-features">
          {features.map(([title, description], index) => {
            return <li key={title}><PosterIcon index={index} /><div><strong>{title}</strong>
              <span className="sr-only">{description}</span>
            </div></li>;
          })}
        </ul>
        <div className="voice-actions">
          <a className="voice-price" href={withBase('/#pricing')} onClick={() => trackPromotion('select_promotion', offerId, 'pricing')}>
            <span><small>Start @</small><b>₹5,000</b><em>/Month</em></span>
          </a>
          <a className="voice-demo" href={withBase('/contact#demo-request')} onClick={() => trackPromotion('select_promotion', offerId, 'demo')}>
            <i><Play fill="currentColor" /></i><span>FREE <b>Live Demo!</b></span>
          </a>
        </div>
      </div>
    </div>
  );
}

export default function AiPricingPromotion({ navigateTo }) {
  const slides = [
    { id: offerId, title: 'AI Voice & Chat Agents', render: props => <VoiceOffer {...props} /> },
    { id: 'smarter-calls', title: 'Smarter Calls. Stronger Customer Connections.',
      render: () => <HeroSection id={null} navigateTo={navigateTo} /> },
  ];
  return <>
    <HeroImageSlider id="hero" slides={slides} label="AI calling promotions" />
    <aside className="voice-trust" aria-label="Avyukta experience and offer terms">
      <ul>{metrics.map(({ icon, Symbol, value, label, href }) => <li key={value}>
        {Symbol ? <Symbol aria-hidden="true" /> : <PosterIcon index={icon} />}
        <div><strong>{value}</strong>{href ? <a href={withBase(href)}>{label}</a> : <span>{label}</span>}</div>
      </li>)}</ul>
      <div className="voice-terms">* <a href={withBase('/terms')}>Offer terms apply</a>. The 72-hour refund policy applies during the paid proof of concept.</div>
    </aside>
    <div className="voice-connected">
      <h2>Everything your business needs — <em>connected.</em></h2>
      <p>A complete AI-powered business communication platform to call, chat, engage and convert more customers.</p>
    </div>
  </>;
}
