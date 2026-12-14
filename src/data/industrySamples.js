import manifest from '../../public/samples-v2/manifest.json';
import { PLANS } from './offer';
import { getAssetUrl } from '../utils/assetUrl';

/**
 * Recorded sample calls offered in the Industries table, one entry per voice combination.
 * To add a combination (for example Male / American), generate the seven industry calls, add them to
 * public/samples-v2/manifest.json under a new key, and add one line here. The dropdowns enable it automatically.
 */
export const VARIANTS = [
  { key: 'industry-mix', gender: 'Female', accent: 'Indian', language: 'Hindi + English' },
  { key: 'intl-indian-male', gender: 'Male', accent: 'Indian', language: 'English' },
  { key: 'intl-american-female', gender: 'Female', accent: 'American', language: 'English' },
  { key: 'intl-american-male', gender: 'Male', accent: 'American', language: 'English' },
  { key: 'intl-british-female', gender: 'Female', accent: 'British', language: 'English' },
  { key: 'intl-british-male', gender: 'Male', accent: 'British', language: 'English' },
  { key: 'intl-australian-female', gender: 'Female', accent: 'Australian', language: 'English' },
  { key: 'intl-australian-male', gender: 'Male', accent: 'Australian', language: 'English' },
];

export const GENDERS = ['Female', 'Male'];
export const ACCENTS = ['Indian', 'American', 'British', 'Australian'];

/**
 * Currencies for the Rate dropdown. INR is the published rate list. Other currencies are converted from INR at the
 * latest exchange rate in fx.json (refreshed daily by a job on the server). If fx.json is missing, amounts show
 * "on request" rather than an invented number.
 */
export const CURRENCIES = [
  { code: 'INR', symbol: '₹' },
  { code: 'USD', symbol: '$' },
  { code: 'PHP', symbol: '₱' },
  { code: 'AED', symbol: 'AED ' },
];

export const FALLBACK_FX = {
  updated: '2026-12-14',
  base: 'INR',
  rates: { USD: 0.0117, PHP: 0.68, AED: 0.043 },
};

/** Loads { updated, rates: { USD, PHP, AED } } (units of that currency per 1 INR), falling back to indicative rates when unavailable. */
export async function loadFx() {
  try {
    const response = await fetch(getAssetUrl('fx.json'), { cache: 'no-cache' });
    if (!response.ok) return FALLBACK_FX;
    const data = await response.json();
    return data && data.rates && typeof data.rates === 'object' ? data : FALLBACK_FX;
  } catch { return FALLBACK_FX; }
}

/** The four plans with their per-minute rates (INR, excluding GST), in plan order. */
export const RATE_PLANS = PLANS.map(plan => ({ id: plan.id, name: plan.name, inr: plan.modular }));

/** "₹3.50", "$0.038", or null when no exchange rate is available for that currency. */
export function formatRate(currencyCode, inrAmount, fx) {
  const currency = CURRENCIES.find(item => item.code === currencyCode);
  if (!currency) return null;
  if (currencyCode === 'INR') return `${currency.symbol}${inrAmount.toFixed(2)}`;
  const perINR = Number(fx?.rates?.[currencyCode]);
  if (!Number.isFinite(perINR) || perINR <= 0) return null;
  const value = inrAmount * perINR;
  return `≈ ${currency.symbol}${value < 1 ? value.toFixed(3) : value.toFixed(2)}`;
}

export const hasVariant = (gender, accent) => VARIANTS.some(item => item.gender === gender && item.accent === accent);
/** True while any gender/accent option has no recording yet (used to show the 'coming soon' note). */
export const hasGaps = () => GENDERS.some(gender => ACCENTS.some(accent => !hasVariant(gender, accent)));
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
