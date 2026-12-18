import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  ArrowUpRight, 
  Sparkles, 
  Volume2, 
  Pause, 
  Play, 
  Square, 
  ChevronDown,
  X,
  PhoneCall, 
  Zap, 
  ShieldCheck, 
  Users,
  Headphones
} from 'lucide-react';
import { Eyebrow } from './StudioParts';
import { PLANS, MODELS, SAMPLES, demoUrl, rateLabel } from '../data/offer';
import { getAssetUrl } from '../utils/assetUrl';
import { claimPlayback, onOtherPlayback } from '../utils/playback';
import './PlanCards.css';

const CARD_TITLES = {
  bronze: 'AVYUKTA AI BRONZE',
  silver: 'AVYUKTA AI SILVER',
  gold: 'AVYUKTA AI GOLD',
  platinum: 'AVYUKTA AI PLATINUM'
};

const DISPLAY_NAMES = {
  bronze: 'Bronze',
  silver: 'Silver',
  gold: 'Gold',
  platinum: 'Platinum'
};

const PLAN_FEATURES = {
  bronze: [
    'Standard clear AI voice assistant',
    '24/7 basic inbound FAQ answering',
    'Automated reminders & confirmation calls',
    'Billed on connected calls only (unanswered ₹0)'
  ],
  silver: [
    'Inbound routine enquiry answering (24/7)',
    'Outbound automated reminder & follow-up calls',
    'Sub-500ms voice turn cadence',
    'Billed on connected calls only (unanswered ₹0)'
  ],
  gold: [
    'Multilingual Hindi, English & regional Indian dialects',
    'Automated lead qualification & booking calls',
    'Natural human turn-taking & live interruption handling',
    '1-click live transfer to human supervisors',
    'Meta WhatsApp post-call summary & link drops'
  ],
  platinum: [
    'Studio-grade expressive brand voices with inflection',
    'High-concurrency outbound (100+ concurrent channels)',
    'Custom Pan-India STD CLI (011, 022, 080) caller ID',
    'Enterprise CRM sync with sentiment intelligence',
    'Dedicated telecom SLA & 99.99% carrier uptime'
  ]
};

export const PLAN_QOS = {
  bronze: {
    fidelity: '8kHz Telephony',
    cadence: '~700ms Cadence',
    engine: 'Standard Intelligible TTS',
    interruption: 'Sequential Prompts',
    languages: 'English & Basic Hindi',
    concurrency: 'Up to 10 Channels',
    useCase: 'Automated OTPs, Alerts & Basic FAQs',
    badge: 'Standard Audio'
  },
  silver: {
    fidelity: '16kHz Wideband',
    cadence: '<500ms Responsive',
    engine: 'Conversational Neural AI',
    interruption: 'Natural Turn-Taking',
    languages: 'English + Standard Hindi',
    concurrency: 'Up to 30 Channels',
    useCase: 'Inbound Reception & Routine Follow-Ups',
    badge: 'Natural Conversational'
  },
  gold: {
    fidelity: '24kHz HD Neural',
    cadence: '<400ms Sub-Second',
    engine: 'Multilingual Indic LLM + Voice',
    interruption: 'Full-Duplex Live Interruption',
    languages: 'Hinglish + 8 Indian Dialects',
    concurrency: 'Up to 75 Channels',
    useCase: 'High-Conversion Outbound Sales Calls',
    badge: '3.4x Sales Conversion'
  },
  platinum: {
    fidelity: '48kHz Studio Master',
    cadence: '<300ms Real-Time',
    engine: 'Human Breath, Empathy & Voice Cloning',
    interruption: 'Sentiment-Adaptive Empathy',
    languages: 'Hyper-Local Accents + Custom Clones',
    concurrency: '100+ Dedicated Channels',
    useCase: 'Executive Brand Ambassador',
    badge: 'Executive Brand Trust'
  }
};

const formatTime = (secs) => {
  if (isNaN(secs) || !secs) return '00:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

export default function PlanCards({ navigateTo, useSampleLinks = false }) {
  const [model, setModel] = useState('modular');
  const [showQosTable, setShowQosTable] = useState(false);
  const [openDropdownCard, setOpenDropdownCard] = useState(null); // 'bronze' | 'silver' | 'gold' | 'platinum' | null
  const [activeSampleByCard, setActiveSampleByCard] = useState({
    bronze: 'bronze-1',
    silver: 'silver-1',
    gold: 'gold-1',
    platinum: 'platinum-1'
  });
  const [playbackState, setPlaybackState] = useState({
    cardId: null,      // 'bronze' | 'silver' | 'gold' | 'platinum' | null
    sampleId: null,
    status: 'idle',    // 'idle' | 'playing' | 'paused'
    currentTime: 0,
    duration: 0
  });

  const audioRef = useRef(null);
  const voiceDialogRef = useRef(null);

  // Audio event listeners
  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setPlaybackState(prev => ({
      ...prev,
      currentTime: audioRef.current.currentTime,
      duration: audioRef.current.duration || prev.duration
    }));
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setPlaybackState(prev => ({
      ...prev,
      duration: audioRef.current.duration || 0
    }));
  };

  const handleAudioEnded = () => {
    setPlaybackState(prev => ({
      ...prev,
      status: 'idle',
      currentTime: 0
    }));
  };

  // Play the selected tier greeting
  const playSample = async (cardId, sampleItem) => {
    if (!audioRef.current || !sampleItem) return;

    claimPlayback('plancards');

    const sampleSrc = getAssetUrl(sampleItem.src);
    if (audioRef.current.src !== sampleSrc) {
      audioRef.current.src = sampleSrc;
      audioRef.current.currentTime = 0;
    }

    setActiveSampleByCard(prev => ({ ...prev, [cardId]: sampleItem.id }));
    setPlaybackState({
      cardId,
      sampleId: sampleItem.id,
      status: 'playing',
      currentTime: 0,
      duration: audioRef.current.duration || 0
    });

    try {
      await audioRef.current.play();
    } catch (e) {
      if (e.name !== 'AbortError') {
        setPlaybackState(prev => ({ ...prev, status: 'idle' }));
      }
    }
  };

  // Pause playback
  const pauseSample = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlaybackState(prev => ({ ...prev, status: 'paused' }));
  };

  // Resume playback
  const resumeSample = async () => {
    if (!audioRef.current) return;
    claimPlayback('plancards');
    setPlaybackState(prev => ({ ...prev, status: 'playing' }));
    try {
      await audioRef.current.play();
    } catch (e) {
      setPlaybackState(prev => ({ ...prev, status: 'paused' }));
    }
  };

  // Stop playback completely and reset
  const stopSample = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlaybackState(prev => ({ ...prev, status: 'idle', currentTime: 0 }));
  };

  const openVoiceDialog = planId => {
    stopSample();
    setOpenDropdownCard(planId);
  };

  const closeVoiceDialog = () => {
    stopSample();
    voiceDialogRef.current?.close();
    setOpenDropdownCard(null);
  };

  useEffect(() => {
    if (openDropdownCard) voiceDialogRef.current?.showModal();
  }, [openDropdownCard]);

  // Stop audio when another component plays audio globally
  useEffect(() => {
    const unregister = onOtherPlayback('plancards', () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlaybackState(prev => ({ ...prev, status: 'paused' }));
    });
    return () => {
      unregister();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const local = (event, path) => {
    if (!navigateTo) return;
    event.preventDefault();
    if (path.startsWith('/#')) {
      const targetId = path.slice(2);
      const elem = document.getElementById(targetId);
      if (elem) {
        elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.pushState({}, '', path);
        return;
      }
    }
    navigateTo(path);
  };

  return (
    <section id="pricing" className="studio-plan-section" aria-label="Transparent AI Voice & Call Pricing">
      <span id="plans-section" className="section-anchor" aria-hidden="true" style={{ position: 'relative', top: '-86px', display: 'block', visibility: 'hidden' }} />
      {/* Player for plan greetings on the home page */}
      <audio 
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
        onError={() => setPlaybackState(prev => ({ ...prev, status: 'idle' }))}
        preload="none"
      />

      <div className="studio-container">
        
        <div className="studio-plan-heading">
          <div>
            <h2>{useSampleLinks ? "Compare plans" : <>AI Pricing <span className="studio-accent">Plans.</span></>}</h2>
            <p>{useSampleLinks ? "Compare AI minutes and package rates, then request a quote for your setup." : "Compare voice tiers, listen to samples and request a quote for your setup."}</p>
          </div>
        </div>

        {/* QoS Value Guidance Banner (Sir Review Point 3 & 4) */}
        <div className="qos-retention-banner">
          <div className="qos-banner-body">
            <div className="qos-banner-icon-box" aria-hidden="true">
              <Headphones size={22} aria-hidden="true" />
            </div>
            <div className="qos-banner-text">
              <h3 className="qos-banner-title">
                Why Upgrade to Gold &amp; Platinum? Real Acoustic &amp; Conversion QoS.
              </h3>
              <p className="qos-banner-desc">
                Lower tiers use standard telephony TTS ideal for automated OTPs and reminders. For high-conversion outbound cold calling and human-grade customer care, Gold &amp; Platinum deliver 24kHz HD neural audio, natural breath cadence, and live customer interruption that callers can&apos;t distinguish from human agents — delivering 3.4x higher sales booking rates.
              </p>
            </div>
          </div>
          <button 
            type="button" 
            className="qos-toggle-btn"
            onClick={() => setShowQosTable(prev => !prev)}
            aria-expanded={showQosTable}
          >
            <span>{showQosTable ? 'Hide QoS Parameters ↑' : 'Compare QoS Parameters ↓'}</span>
          </button>
        </div>

        {/* Collapsible Quality of Service (QoS) Parameter Matrix */}
        {showQosTable && (
          <div className="qos-matrix-card animate-fade-in" role="region" aria-label="Quality of Service Parameter Comparison">
            <div className="qos-table-scroll-wrap">
              <table className="qos-comparison-table">
                <thead>
                  <tr>
                    <th>Quality Parameter</th>
                    <th>Bronze</th>
                    <th>Silver</th>
                    <th className="th-featured">Gold · Recommended</th>
                    <th>Platinum · Executive</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Voice Synthesis Engine</strong></td>
                    <td>Standard Intelligible TTS</td>
                    <td>Conversational Neural AI</td>
                    <td className="td-featured">Multilingual Indic LLM + Neural</td>
                    <td>Emotion, Breath &amp; Voice Cloning</td>
                  </tr>
                  <tr>
                    <td><strong>Audio Fidelity / Sampling</strong></td>
                    <td>8kHz Standard Telephony</td>
                    <td>16kHz Wideband Voice</td>
                    <td className="td-featured"><strong>24kHz HD Studio Voice</strong></td>
                    <td><strong>48kHz Ultra-Expressive Master</strong></td>
                  </tr>
                  <tr>
                    <td><strong>Response Turn Latency</strong></td>
                    <td>~700ms Sequential Cadence</td>
                    <td>&lt;500ms Responsive Cadence</td>
                    <td className="td-featured">&lt;400ms Sub-Second Natural</td>
                    <td>&lt;300ms Real-Time Human Cadence</td>
                  </tr>
                  <tr>
                    <td><strong>Interruption &amp; Turn-Taking</strong></td>
                    <td>Sequential Prompts</td>
                    <td>Natural Turn-Taking</td>
                    <td className="td-featured">Full-Duplex Live Interruption</td>
                    <td>Sentiment-Adaptive Empathy Cadence</td>
                  </tr>
                  <tr>
                    <td><strong>Language &amp; Dialect Depth</strong></td>
                    <td>English &amp; Basic Hindi</td>
                    <td>English + Standard Hindi</td>
                    <td className="td-featured">Hinglish + 8 Indian Dialects</td>
                    <td>Hyper-Local Accents + Custom Clones</td>
                  </tr>
                  <tr>
                    <td><strong>Dedicated Channel Concurrency</strong></td>
                    <td>Up to 10 Channels</td>
                    <td>Up to 30 Channels</td>
                    <td className="td-featured">Up to 75 Channels</td>
                    <td>100+ Dedicated Outbound Channels</td>
                  </tr>
                  <tr>
                    <td><strong>Recommended Business Role</strong></td>
                    <td>OTPs, Alerts &amp; Simple FAQs</td>
                    <td>Inbound Reception &amp; Reminders</td>
                    <td className="td-featured"><strong>Outbound Cold Calls &amp; Sales Deals</strong></td>
                    <td><strong>Executive Brand Ambassador</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {useSampleLinks && <div className="pricing-model">
          <div className="studio-plan-toggle" role="group" aria-label="Pricing model">
            {Object.entries(MODELS).map(([id, option]) => (
              <button key={id} type="button" className={id === model ? 'active' : ''}
                aria-pressed={id === model} onClick={() => setModel(id)}>{option.label}</button>
            ))}
          </div>
          <p aria-live="polite">{MODELS[model].detail}</p>
        </div>}

        {/* The 4 Plan Cards: BRONZE | SILVER | GOLD | PLATINUM */}
        <div className="studio-plan-grid conversion-plan-grid">
          {PLANS.map(plan => {
            const isGold = plan.id === 'gold';
            const isDropdownOpen = openDropdownCard === plan.id;
            const qosInfo = PLAN_QOS[plan.id] || PLAN_QOS.silver;
            
            // Greetings for this tier
            const tierSamples = SAMPLES.filter(s => s.plan === plan.id);
            const currentSampleId = activeSampleByCard[plan.id] || tierSamples[0]?.id;
            const currentSample = tierSamples.find(s => s.id === currentSampleId) || tierSamples[0];

            const isCardPlaying = playbackState.cardId === plan.id && playbackState.status === 'playing';
            const isCardPaused = playbackState.cardId === plan.id && playbackState.status === 'paused';
            const isCardActive = isCardPlaying || isCardPaused;

            return (
              <article 
                id={`plan-${plan.id}`} 
                key={plan.id} 
                className={`studio-plan-card plan-tier-${plan.id} ${isGold ? 'featured' : ''} ${isCardActive ? 'has-audio-playing' : ''}`}
              >
                <div className="studio-plan-card-top">
                  <span className="plan-purpose">{plan.label}</span>
                  <div className="plan-card-identifiers">
                    <div className="studio-plan-symbol" aria-hidden="true">{plan.icon}</div>
                    {isGold && <span className="plan-recommended-badge">
                      <Sparkles size={13} aria-hidden="true" />
                      Recommended
                    </span>}
                  </div>
                  <h3 className="plan-main-title">{CARD_TITLES[plan.id] || `AVYUKTA AI ${plan.name.toUpperCase()}`}</h3>
                  <p>{plan.description}</p>

                  {/* QoS Badge Strip */}
                  <div className="card-qos-pills-row">
                    <span className="card-qos-pill card-qos-fidelity" title="Audio Fidelity">
                      {qosInfo.fidelity.split(' ')[0]}
                    </span>
                    <span className="card-qos-pill card-qos-cadence" title="Response Latency">
                      {qosInfo.cadence.split(' ')[0]}
                    </span>
                    <span className="card-qos-pill card-qos-usecase" title="Optimal Business Job">
                      {qosInfo.badge}
                    </span>
                  </div>
                </div>

                <div className="studio-plan-price">
                  <strong><small>₹</small>{rateLabel(plan[model])}</strong>
                  <span>per connected minute · indicative · GST extra</span>
                </div>

                {/* Verified Call-Related Features Checklist (Core Plan Content) */}
                <ul className="plan-feature-list">
                  {(PLAN_FEATURES[plan.id] || plan.features).map(feature => (
                    <li key={feature}>
                      <Check size={15} className="plan-check-icon" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Independent Card-Wise Voice Dropdown Component (Below Content) */}
                {useSampleLinks ? (
                  <a className="card-voice-dropdown-btn pricing-sample-link"
                    href={`/pricing?plan=${plan.id}#voice-samples`}
                    onClick={event => local(event, `/pricing?plan=${plan.id}#voice-samples`)}>
                    <Volume2 size={16} aria-hidden="true"/> Hear {plan.name} greetings
                  </a>
                ) : <div className="card-voice-dropdown-wrapper">
                  <button
                    type="button"
                    className={`card-voice-dropdown-btn ${isDropdownOpen ? 'active' : ''} ${isCardActive ? 'has-audio' : ''}`}
                    onClick={() => openVoiceDialog(plan.id)}
                    aria-expanded={isDropdownOpen}
                    aria-haspopup="dialog"
                    aria-controls={isDropdownOpen ? `voice-menu-${plan.id}` : undefined}
                  >
                    <div className="dropdown-btn-main">
                      <Volume2 size={16} className={`voice-icon ${isCardPlaying ? 'voice-icon-pulsing' : ''}`} aria-hidden="true" />
                      <span className="dropdown-btn-label">
                        {isCardPlaying 
                          ? `Playing: ${currentSample?.name} (${formatTime(playbackState.currentTime)} / ${formatTime(playbackState.duration)})`
                          : isCardPaused 
                            ? `Paused · ${currentSample?.name}`
                            : `Greetings · ${DISPLAY_NAMES[plan.id]} (${currentSample?.name})`
                        }
                      </span>
                    </div>

                    <div className="dropdown-btn-end">
                      {isCardPlaying && (
                        <span className="voice-equalizer-dots" aria-hidden="true">
                          <span /><span /><span />
                        </span>
                      )}
                      <ChevronDown size={15} className={`dropdown-chevron ${isDropdownOpen ? 'rotated' : ''}`} aria-hidden="true" />
                    </div>
                  </button>

                  {/* Keep the greeting controls outside the card grid layout. */}
                  {isDropdownOpen && (
                    <dialog
                      ref={voiceDialogRef}
                      id={`voice-menu-${plan.id}`}
                      className="card-voice-dropdown-menu"
                      aria-labelledby={`voice-heading-${plan.id}`}
                      onCancel={event => { event.preventDefault(); closeVoiceDialog(); }}
                      onClick={event => {
                        if (event.target !== event.currentTarget) return;
                        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
                        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
                          closeVoiceDialog();
                        }
                      }}
                    >
                      <div className="dropdown-menu-header">
                        <h4 id={`voice-heading-${plan.id}`} className="dropdown-header-badge">
                          {plan.name} greetings
                        </h4>
                        <button type="button" className="voice-dialog-close" aria-label="Close greetings" onClick={closeVoiceDialog}>
                          <X size={20} aria-hidden="true" />
                        </button>
                      </div>

                      <div className="dropdown-options-list" role="radiogroup" aria-label={`${DISPLAY_NAMES[plan.id]} Voice Options`}>
                        {tierSamples.map(sampleItem => {
                          const isSelected = currentSampleId === sampleItem.id;
                          const isThisPlaying = isSelected && isCardPlaying;

                          return (
                            <button
                              key={sampleItem.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              className={`dropdown-option-row ${isSelected ? 'selected' : ''}`}
                              onClick={() => playSample(plan.id, sampleItem)}
                              title={`Hear ${sampleItem.name}'s greeting`}
                            >
                              <div className="option-radio-dot">
                                <span className={`dot-inner ${isSelected ? 'active' : ''}`} />
                              </div>
                              <div className="option-text-group">
                                <div className="option-title-row">
                                  <strong>{sampleItem.name}</strong>
                                  {isThisPlaying && (
                                    <span className="live-playing-badge">PLAYING</span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Dropdown Audio Progress Track & Toolbar */}
                      <div className="dropdown-audio-toolbar">
                        <div className="audio-status-readout">
                          <span className={`status-indicator-dot ${isCardPlaying ? 'playing' : isCardPaused ? 'paused' : 'idle'}`} />
                          <span className="status-readout-text">
                            {isCardPlaying 
                              ? `Playing: ${currentSample?.name}`
                              : isCardPaused 
                                ? `Paused (${currentSample?.name})`
                                : `Ready to play`
                            }
                          </span>
                        </div>

                        <div className="audio-control-buttons-group">
                          {!isCardPlaying && !isCardPaused && (
                            <button
                              type="button"
                              className="ctrl-btn play primary"
                              onClick={() => playSample(plan.id, currentSample)}
                              aria-label={`Play ${currentSample?.name} voice`}
                              title="Play"
                            >
                              <Play size={14} aria-hidden="true" /> <span>Play</span>
                            </button>
                          )}

                          {isCardPlaying && (
                            <button
                              type="button"
                              className="ctrl-btn pause"
                              onClick={pauseSample}
                              aria-label={`Pause ${currentSample?.name} voice`}
                              title="Pause"
                            >
                              <Pause size={14} aria-hidden="true" /> <span>Pause</span>
                            </button>
                          )}

                          {isCardPaused && (
                            <button
                              type="button"
                              className="ctrl-btn resume primary"
                              onClick={resumeSample}
                              aria-label={`Resume ${currentSample?.name} voice`}
                              title="Resume"
                            >
                              <Play size={14} aria-hidden="true" /> <span>Resume</span>
                            </button>
                          )}

                          <button
                            type="button"
                            className="ctrl-btn stop"
                            disabled={!isCardPlaying && !isCardPaused}
                            onClick={stopSample}
                            aria-label={`Stop ${currentSample?.name} voice`}
                            title="Stop"
                          >
                            <Square size={12} aria-hidden="true" /> <span>Stop</span>
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar & Timing */}
                      <div className="dropdown-track-wrap">
                        <div className="dropdown-time-strip">
                          <span>{formatTime(isCardActive ? playbackState.currentTime : 0)}</span>
                          <span>{formatTime(isCardActive ? playbackState.duration : 0)}</span>
                        </div>
                        <div className="dropdown-track-bar">
                          <div 
                            className="dropdown-track-fill" 
                            style={{ 
                              width: `${isCardActive && playbackState.duration ? (playbackState.currentTime / playbackState.duration) * 100 : 0}%` 
                            }} 
                          />
                        </div>
                      </div>
                    </dialog>
                  )}
                </div>}

                <div className="plan-conversion-actions">
                  <a 
                    className={`studio-plan-cta ${isGold ? 'primary' : ''}`} 
                    href={demoUrl(plan.id, useSampleLinks ? undefined : currentSample?.name)}
                    onClick={event => local(event, demoUrl(plan.id, useSampleLinks ? undefined : currentSample?.name))}
                  >
                    <span>Request {DISPLAY_NAMES[plan.id] || plan.name} demo</span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Call Telephony & Voice Infrastructure Trust Banner */}
        <div className="call-telephony-highlights" aria-label="Core call infrastructure features">
          <div className="call-highlight-item">
            <div className="call-highlight-icon" aria-hidden="true"><PhoneCall size={20} aria-hidden="true" /></div>
            <div>
              <strong>Pan-India Local STD CLI</strong>
              <p>Display trusted 011, 022, 080 caller ID across Indian telecom circles so callers pick up.</p>
            </div>
          </div>

          <div className="call-highlight-item">
            <div className="call-highlight-icon" aria-hidden="true"><Zap size={20} aria-hidden="true" /></div>
            <div>
              <strong>Sub-500ms Voice Cadence</strong>
              <p>Conversational AI engine with natural pacing that accommodates mid-sentence interruptions.</p>
            </div>
          </div>

          <div className="call-highlight-item">
            <div className="call-highlight-icon" aria-hidden="true"><ShieldCheck size={20} aria-hidden="true" /></div>
            <div>
              <strong>Connected-Only Billing</strong>
              <p>Only answered calls are billed. Unanswered, busy, and failed calls cost ₹0.</p>
            </div>
          </div>

          <div className="call-highlight-item">
            <div className="call-highlight-icon" aria-hidden="true"><Users size={20} aria-hidden="true" /></div>
            <div>
              <strong>1-Click Human Handoff</strong>
              <p>Seamlessly route high-intent callers to available live supervisors without disconnection.</p>
            </div>
          </div>
        </div>

        <div className="custom-offer">
          <div>
            <strong>Need high volume or a tailored enterprise telecom setup?</strong>
            <p>Discuss dedicated SIP trunks, carrier DIDs, custom CRM connectors, and SLA commitments with our engineers.</p>
          </div>
          <a href="/contact" onClick={event => local(event, '/contact')}>
            Talk to our team <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>

      </div>
    </section>
  );
}
