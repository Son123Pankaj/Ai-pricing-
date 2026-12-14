import manifest from '../../public/samples-v2/manifest.json';
import { PLANS } from './offer';

/**
 * Recorded sample calls offered in the Industries table, one entry per voice combination.
 * To add a combination (for example Male / American), generate the seven industry calls, add them to
 * public/samples-v2/manifest.json under a new key, and add one line here. The dropdowns enable it automatically.
 */
export const VARIANTS = [
  { key: 'industry-mix', gender: 'Female', accent: 'Indian', language: 'Hindi + English' },
];

export const GENDERS = ['Female', 'Male'];
export const ACCENTS = ['Indian', 'American', 'British', 'Australian'];

/**
 * Currencies for the Rate dropdown. INR is the published rate list.
 * perINR is "how many units of this currency equal 1 INR". Leave it null until real exchange rates are supplied:
 * a null rate shows "on request" instead of an invented number.
 */
export const CURRENCIES = [
  { code: 'INR', symbol: '₹', perINR: 1 },
  { code: 'USD', symbol: '$', perINR: null },
  { code: 'PHP', symbol: '₱', perINR: null },
  { code: 'AED', symbol: 'AED ', perINR: null },
];

/** The four plans with their per-minute rates (INR, excluding GST), in plan order. */
export const RATE_PLANS = PLANS.map(plan => ({ id: plan.id, name: plan.name, inr: plan.modular }));

/** "₹3.50", "$0.04", or null when no exchange rate is configured for that currency. */
export function formatRate(currencyCode, inrAmount) {
  const currency = CURRENCIES.find(item => item.code === currencyCode);
  if (!currency || currency.perINR == null) return null;
  return `${currency.symbol}${(inrAmount * currency.perINR).toFixed(2)}`;
}

export const hasVariant = (gender, accent) => VARIANTS.some(item => item.gender === gender && item.accent === accent);
export const hasGender = gender => VARIANTS.some(item => item.gender === gender);

const latinName = clip => (/^[\x00-\x7F]+$/.test(clip.agent.name) ? clip.agent.name : clip.agent.voice.charAt(0).toUpperCase() + clip.agent.voice.slice(1));

/** The sample call for an industry and voice combination, or null when none is recorded yet. */
export function industrySample(campaign, gender, accent) {
  const variant = VARIANTS.find(item => item.gender === gender && item.accent === accent);
  const clip = variant && manifest[variant.key]?.clips?.find(item => item.campaign === campaign);
  if (!clip) return null;
  return {
    gender, accent, language: variant.language,
    agent: latinName(clip),
    title: clip.title,
    duration: clip.duration,
    src: `/samples-v2/${clip.file}`,
  };
}
