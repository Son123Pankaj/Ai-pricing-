import manifest from '../../public/samples-v2/manifest.json';

// Pre-rendered two-speaker sample calls: 4 voice tiers x 7 campaigns.
// Files live in /public/samples-v2 and are static: no TTS is called when a visitor plays them.
export const CAMPAIGN_TIERS = [
  { id: 'premium-indian', label: 'Platinum · Indian', hint: 'Most expressive, Indian accent' },
  { id: 'premium-us', label: 'Platinum · US', hint: 'Most expressive, US accent' },
  { id: 'gold', label: 'Gold · Hindi', hint: 'Hindi and Hinglish' },
  { id: 'silver', label: 'Silver', hint: 'Natural English' },
];

export const CAMPAIGNS = [
  { id: 'realestate', label: 'Real Estate' },
  { id: 'banking', label: 'Banking' },
  { id: 'bpo', label: 'BPO Sales' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'education', label: 'Education' },
  { id: 'ecommerce', label: 'E-commerce' },
  { id: 'support', label: 'Support' },
];

export function getCampaignClip(tier, campaign) {
  const clip = manifest[tier]?.clips?.find(item => item.campaign === campaign);
  return clip ? { ...clip, src: `/samples-v2/${clip.file}` } : null;
}

export const campaignSampleSrc = (tier, campaign) => getCampaignClip(tier, campaign)?.src || '';
