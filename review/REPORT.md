# AI Pricing banner delivery

**Page status** — The AI Pricing homepage is implemented and running in the local production-build preview. The delivery covers this page only. Production publication is pending.

[Open local preview](http://127.0.0.1:4187/aipricing/)

## Visual review

| View | Before | After |
| --- | --- | --- |
| Desktop, 1440 × 960 | [Original working tree](before-desktop.png) | [Implemented homepage](after-desktop.png) |
| Mobile, 390 × 844 | [Original working tree](before-mobile.png) | [Implemented homepage](after-mobile.png) |

[Side-by-side comparison](comparison.webp)

The baseline captures the working tree at the start of the task. Its slider alternated the entire hero, and its navbar logo failed to load under the local subdirectory. The new layout keeps the promotion, credibility strip and original hero in the document together. The existing navbar uses its candle-style logo in both themes.

The horizontal reference supplied in the follow-up guided the first slide, arrow and pagination placement, CTA sizing, trust strip and connected-business heading. All four slides use the same poster-derived portrait. The feature icons come from the supplied square poster. The detail slides cover callbacks and CRM, human transfer and self-help flows, and telephony platforms and languages.

## Functionality and verification

| Check | Result |
| --- | --- |
| Build and unit tests | Vite production build with the /aipricing/ base succeeded. Both executed pricing-rule tests passed. |
| Code checks | Changed JavaScript and JSX files passed scoped lint. Full-project lint reported 100 warnings and zero errors. |
| Desktop and mobile | Chromium at 320, 390, 1280, 1440 and 1920 CSS pixels. WebKit at 375 and 768 CSS pixels. No document overflow beyond the viewport at those widths. Screenshots were inspected at 390 and 1440. |
| Browser coverage | Chromium and WebKit rendered the banner and reached pricing and demo destinations. Firefox rendered the production build and reached the demo form. Mobile coverage used browser viewports and touch emulation. |
| Offer and trust links | The pricing CTA reaches the existing plan grid. The demo CTA opens the existing contact form. The original poster returns HTTP 200. Terms and refund links resolve to the correct policy headings. The form was inspected without submitting customer data. |
| Four-slide carousel | The actual AI Pricing homepage completed a full 1 ? 2 ? 3 ? 4 ? 1 loop. From observer attachment the first change took 5.55 seconds. The next intervals were 6.017, 6.018 and 6.026 seconds. The measured stage height stayed at 453 px in that desktop run. |
| Controls and accessibility | On the actual page the arrows, four pagination dots, keyboard navigation, mouse-hover and keyboard-focus pausing, manual pause/resume and reduced-motion preference passed. A Chromium touch gesture advanced the active panel without following the linked poster. Inactive panels were inert. |
| Responsive carousel | All four panels were selected and checked at 320, 390, 1440 and 1920 CSS px in Chromium and 375 and 768 CSS px in WebKit. The stage retained its height and the document fit the viewport on each panel. Screenshots use the reduced-motion setting. |
| Analytics | A test data layer received a visible impression, slider actions and distinct demo and pricing clicks. The component uses an available gtag function or data layer. Production ingestion needs the site's configured analytics destination. |
| Assets and runtime | Production preview loaded both logo themes, the banner image and original poster. No banner runtime exception or failed local resource was observed in the tested flows. |
| Performance | The portrait is shared by all four slides. Responsive WebPs are 39,066 and 119,520 bytes. The ten original poster icons share a 37,424-byte WebP. Production builds use native browser caching and a CSS opacity transition. Deployed Core Web Vitals and conversion effects require field measurements. |
| SEO | The promotion uses HTML headings, text, lists and real links. The original hero H1 and downstream content remain in place. The implementation uses the existing document title, metadata, structured data and canonical-generation logic. |

## Publication checks and environment

The stated ₹5,000/month and the six credibility claims match the supplied poster. The existing AI Pricing source corroborates 700+ clients, 11 countries, 4,000+ installations and the paid proof-of-concept restriction on the refund policy. The public main site displays different totals. Current commercial eligibility, the superlative price claims, language count and authoritative client totals need company sign-off before publication. The strip links to the existing terms and refund policies. [Public company homepage](https://www.avyukta.in/) · [Public AI Pricing page](https://www.avyukta.in/aipricing/)

The local environment has no Kommunicate app ID, and restricted browser runs could not fetch the external Google Fonts stylesheet. Those existing dependencies produced console messages. The production build also reports the existing large JavaScript chunk warning. The existing router generates a domain-root canonical on the subfolder homepage. Review that existing SEO setting separately before release.

## Files added or edited for this delivery

| File | Purpose |
| --- | --- |
| src/pages/HomePage.jsx | Promotion and trust strip placement above the original hero |
| src/components/HeroSection.jsx | Standalone original hero, section anchor and deferred image loading |
| src/components/AiPricingPromotion.jsx | Campaign copy, responsive artwork, CTA links, trust strip and terms |
| src/components/HeroImageSlider.jsx | Reusable carousel and single-slide behavior |
| src/components/HeroImageSlider.css | Responsive layout, artwork, cards, trust strip and slider styles |
| src/utils/trackPromotion.js | Impression, interaction and CTA events |
| src/utils/assetUrl.js | Honor the hosting subdirectory when resolving public assets, including the logo |
| src/assets/ai-agent-480.webp | Optimized smaller portrait |
| src/assets/ai-agent-960.webp | Optimized larger portrait |
| src/assets/promotion-icons.webp | Original poster icons reused across all four slides and the trust strip |
| review/ | Screenshots, comparison, replayable carousel tests and this report |

The campaign links to the pre-existing working-tree file src/assets/ai-voice-chat-agents.jpg. Include it and the two WebPs when packaging the source. The working tree also had earlier edits to Navbar.jsx, ContactPage.jsx and premium.css.

## Repeating the carousel checks

With the production preview running and Playwright browsers installed, run the following in PowerShell. Set PLAYWRIGHT_MODULE to the installed playwright-core directory if it is outside the project. PREVIEW_URL can override the local preview URL.

~~~~powershell
node review/test-carousel.cjs
~~~~

## Artwork

The built-in ImageGen editor adapted the supplied poster into a text-free portrait. The source is linked from the banner. [Smaller artwork](../src/assets/ai-agent-480.webp) · [Larger artwork](../src/assets/ai-agent-960.webp)

**Generation prompt**

> Edit the reference poster to extract the original woman's photograph as a clean text-free square editorial art plate for the right-hand side of a web banner. Preserve exactly the woman's face, skin, navy blazer, pearl earring, hand at chin and recognizable glowing Avyukta headset. Center her head and shoulders with room above her head, show waist up. Reconstruct the ice-blue and luminous cobalt digital earth with thin electric cyan connections behind her head. Left edge softly fades to very pale ice blue to blend into website. The graphic should feel like a polished photographic campaign image. Remove all poster typography, panels, prices, banners, and other layout elements. No added lettering. Do not mirror the headset logo.
