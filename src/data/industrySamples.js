import manifest from '../../public/samples-v2/manifest.json';
import { PLANS } from './offer';

// Samples offered for every industry in the Industries table (S1..Sn).
// Each maps to a tier (which sets the rate) and describes what the listener will hear.
// Only combinations that have a recorded call are listed here.
const SAMPLE_DEFS = [
  { key: 'industry-mix', plan: 'platinum', language: 'Hindi + English', gender: 'Female', accent: 'Indian' },
  { key: 'premium-indian', plan: 'platinum', language: 'English', gender: 'Female', accent: 'Indian' },
  { key: 'premium-us', plan: 'platinum', language: 'English', gender: 'Female', accent: 'American' },
  { key: 'gold', plan: 'gold', language: 'Hindi', gender: 'Female', accent: 'Indian' },
  { key: 'silver', plan: 'silver', language: 'English', gender: 'Female', accent: 'Indian' },
];

export const CURRENCIES = ['INR', 'USD', 'PHP', 'AED'];

const planById = id => PLANS.find(plan => plan.id === id);
const latinName = clip => (/^[\x00-\x7F]+$/.test(clip.agent.name) ? clip.agent.name : clip.agent.voice.charAt(0).toUpperCase() + clip.agent.voice.slice(1));

/** Per-minute rate for a plan in a currency. Only INR has published rates; others are quoted on request. */
export function formatRate(currency, plan) {
  if (currency !== 'INR') return 'On request';
  const rate = planById(plan)?.modular;
  return rate == null ? 'On request' : `₹${rate.toFixed(2)}`;
}

export function industrySamples(campaign) {
  return SAMPLE_DEFS.map((def, index) => {
    const clip = manifest[def.key]?.clips?.find(item => item.campaign === campaign);
    if (!clip) return null;
    return {
      id: `S${index + 1}`,
      plan: def.plan,
      tier: planById(def.plan)?.name || def.plan,
      language: def.language,
      gender: def.gender,
      accent: def.accent,
      agent: latinName(clip),
      title: clip.title,
      duration: clip.duration,
      src: `/samples-v2/${clip.file}`,
    };
  }).filter(Boolean);
}
