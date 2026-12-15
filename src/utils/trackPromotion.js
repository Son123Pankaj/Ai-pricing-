export function trackPromotion(event, id, action) {
  const details = { promotion_id: id };
  if (action) details.action = action;
  if (typeof window.gtag === 'function') window.gtag('event', event, details);
  else if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...details });
}
