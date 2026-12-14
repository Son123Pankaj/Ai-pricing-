import React, { useEffect, useId, useRef, useState } from 'react';
import { Play, Pause, ChevronDown, Workflow } from 'lucide-react';
import { ACCENTS, CURRENCIES, FALLBACK_FX, GENDERS, RATE_PLANS, formatRate, hasGaps, hasGender, hasVariant, industrySample, loadFx } from '../data/industrySamples';
import { getAssetUrl } from '../utils/assetUrl';
import { claimPlayback, onOtherPlayback } from '../utils/playback';
import './IndustriesTable.css';

const fmt = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;
const DEFAULTS = { currency: 'INR', plan: 'platinum', gender: 'Female', accent: 'Indian' };

/**
 * Industries as a table. Per row: choose currency, plan rate, voice gender and accent, then play the matching
 * sample call. Combinations without a recording yet are shown but disabled ("coming soon").
 */
export default function IndustriesTable({ industries }) {
  const owner = useId();
  const audio = useRef(null);
  const [choice, setChoice] = useState({});   // { [industryId]: { currency, plan, gender, accent } }
  const [active, setActive] = useState(null); // industry id that owns the loaded audio
  const [status, setStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [open, setOpen] = useState({});
  const [fx, setFx] = useState(FALLBACK_FX);        // latest exchange rates, with indicative fallback

  useEffect(() => { let alive = true; loadFx().then(data => { if (alive) setFx(data); }); return () => { alive = false; }; }, []);

  useEffect(() => {
    const element = audio.current;
    const remove = onOtherPlayback(owner, () => { element?.pause(); setStatus('paused'); });
    return () => { element?.pause(); remove(); };
  }, [owner]);

  const valuesFor = id => ({ ...DEFAULTS, ...(choice[id] || {}) });

  const update = (industry, patch) => {
    setChoice(current => {
      const next = { ...DEFAULTS, ...(current[industry.id] || {}), ...patch };
      // Keep gender and accent on a combination that has a recording, where one exists.
      if (!hasVariant(next.gender, next.accent)) {
        if (patch.gender) next.accent = ACCENTS.find(accent => hasVariant(next.gender, accent)) || next.accent;
        else if (patch.accent) next.gender = GENDERS.find(gender => hasVariant(gender, next.accent)) || next.gender;
      }
      return { ...current, [industry.id]: next };
    });
    // Changing the voice stops this row's audio so what you hear always matches what is selected.
    if ((patch.gender || patch.accent) && active === industry.id) { audio.current?.pause(); setActive(null); setStatus('idle'); setElapsed(0); }
  };

  const toggle = async (industry, sample) => {
    const element = audio.current;
    if (!element || !sample) return;
    if (active === industry.id && status === 'playing') { element.pause(); setStatus('paused'); return; }
    if (active !== industry.id || !element.src.endsWith(sample.src)) {
      element.pause();
      element.src = getAssetUrl(sample.src);
      element.currentTime = 0;
      setActive(industry.id); setElapsed(0); setDuration(sample.duration);
    }
    claimPlayback(owner); setStatus('loading');
    try { await element.play(); setStatus('playing'); }
    catch (error) { if (error.name !== 'AbortError') setStatus('error'); }
  };

  const seek = value => { if (audio.current) { audio.current.currentTime = value; setElapsed(value); } };

  return (
    <div className="ind-table-wrap">
      <audio ref={audio} preload="none"
        onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setStatus('playing')}
        onPause={() => setStatus(current => (current === 'error' ? current : 'paused'))}
        onEnded={() => { setStatus('ended'); setElapsed(0); }}
        onError={() => setStatus('error')} />

      <p className="ind-note">Choose a currency, plan, voice and accent for your industry, then press play to hear that call.</p>

      <div className="ind-scroll">
        <table className="ind-table">
          <caption className="ind-sr">Industries, with currency, plan rate, voice gender, accent and a sample call to play</caption>
          <thead>
            <tr>
              <th scope="col">Industry</th>
              <th scope="col">Currency</th>
              <th scope="col">Rate / min</th>
              <th scope="col">Gender</th>
              <th scope="col">Accent / Country</th>
              <th scope="col">Player</th>
            </tr>
          </thead>
          <tbody>
            {industries.map(industry => {
              const Icon = industry.icon;
              const value = valuesFor(industry.id);
              const sample = industrySample(industry.id.replace(/-/g, ''), value.gender, value.accent);
              const isActive = active === industry.id && Boolean(sample);
              const playing = isActive && (status === 'playing' || status === 'loading');
              const expanded = Boolean(open[industry.id]);
              const flowId = `ind-flow-${industry.id}`;
              return (
                <React.Fragment key={industry.id}>
                  <tr className={`ind-row ${isActive ? 'is-active' : ''}`} style={{ '--industry-accent': industry.accent }}>
                    <th scope="row" data-label="Industry" className="ind-name">
                      <div className="ind-name-inner">
                        <span className="ind-icon" style={{ color: industry.accent, backgroundColor: `${industry.accent}14` }}><Icon size={20} /></span>
                        <span className="ind-name-text">
                          <strong>{industry.title}</strong>
                          <small>{industry.description}</small>
                          {industry.bpaWorkflow && (
                            <button type="button" className="ind-flow-toggle" aria-expanded={expanded}
                              aria-controls={expanded ? flowId : undefined}
                              onClick={() => setOpen(state => ({ ...state, [industry.id]: !state[industry.id] }))}>
                              <Workflow size={13} /> 4-step workflow <ChevronDown size={13} className={expanded ? 'is-open' : ''} />
                            </button>
                          )}
                        </span>
                      </div>
                    </th>

                    <td data-label="Currency">
                      <select className="ind-select" aria-label={`${industry.title}: currency`}
                        value={value.currency} onChange={event => update(industry, { currency: event.target.value })}>
                        {CURRENCIES.map(currency => <option key={currency.code} value={currency.code}>{currency.code}</option>)}
                      </select>
                    </td>

                    <td data-label="Rate / min">
                      <select className="ind-select" aria-label={`${industry.title}: plan and rate per minute`}
                        value={value.plan} onChange={event => update(industry, { plan: event.target.value })}>
                        {RATE_PLANS.map(plan => {
                          const amount = formatRate(value.currency, plan.inr, fx);
                          return <option key={plan.id} value={plan.id}>{plan.name} · {amount ? `${amount} / min` : 'on request'}</option>;
                        })}
                      </select>
                      {formatRate(value.currency, 1, fx) === null && <small className="ind-hint">{value.currency} pricing on request</small>}
                    </td>

                    <td data-label="Gender">
                      <select className="ind-select" aria-label={`${industry.title}: voice gender`}
                        value={value.gender} onChange={event => update(industry, { gender: event.target.value })}>
                        {GENDERS.map(gender => <option key={gender} value={gender} disabled={!hasGender(gender)}>{gender}{hasGender(gender) ? '' : ' (coming soon)'}</option>)}
                      </select>
                    </td>

                    <td data-label="Accent / Country">
                      <select className="ind-select" aria-label={`${industry.title}: accent or country`}
                        value={value.accent} onChange={event => update(industry, { accent: event.target.value })}>
                        {ACCENTS.map(accent => {
                          const ok = hasVariant(value.gender, accent);
                          return <option key={accent} value={accent} disabled={!ok}>{accent}{ok ? '' : ' (coming soon)'}</option>;
                        })}
                      </select>
                    </td>

                    <td data-label="Player" className="ind-samples-cell">
                      {sample ? (
                        <>
                          <button type="button" className="ind-sample is-selected" onClick={() => toggle(industry, sample)}
                            aria-label={`${playing ? 'Pause' : 'Play'} ${industry.title} sample: ${sample.gender} voice, ${sample.accent} accent, ${fmt(sample.duration)}`}>
                            {playing ? <Pause size={14} /> : <Play size={14} />}{playing ? 'Pause' : 'Play call'}
                          </button>
                          <div className="ind-sample-meta">
                            {isActive ? (
                              <>
                                <input className="ind-seek" type="range" min="0" max={duration || sample.duration} step="0.1"
                                  value={Math.min(elapsed, duration || sample.duration)} onChange={event => seek(Number(event.target.value))}
                                  aria-label={`Seek within ${industry.title} sample`} aria-valuetext={`${fmt(elapsed)} of ${fmt(duration || sample.duration)}`} />
                                <span>{status === 'error' ? 'Audio unavailable' : `${fmt(elapsed)} / ${fmt(duration || sample.duration)}`}</span>
                                {playing && <span className="ind-live" aria-hidden="true">PLAYING</span>}
                              </>
                            ) : (
                              <span>{sample.agent} · {sample.language} · {fmt(sample.duration)}</span>
                            )}
                          </div>
                        </>
                      ) : (
                        <span className="ind-empty">Sample coming soon.</span>
                      )}
                    </td>
                  </tr>
                  {industry.bpaWorkflow && expanded && (
                    <tr className="ind-flow-row" id={flowId}>
                      <td colSpan={6}>
                        <div className="ind-flow-tag"><Workflow size={13} style={{ color: industry.accent }} /> {industry.bpaWorkflow.tag}</div>
                        <ol className="ind-flow">
                          {industry.bpaWorkflow.steps.map(step => (
                            <li key={step.num}>
                              <span className="ind-step-num" style={{ borderColor: `${industry.accent}66`, color: industry.accent }}>{step.num}</span>
                              <span><strong>{step.title}</strong><small>{step.desc}</small></span>
                            </li>
                          ))}
                        </ol>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="ind-foot">
        Rates are per connected minute, excluding GST. {fx?.updated ? `USD, PHP and AED amounts are indicative, converted from INR at the exchange rate of ${new Date(fx.updated).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}; your quote is confirmed in your currency. ` : ''}{hasGaps() ? 'Options marked "coming soon" are being recorded. ' : ''}All samples are AI-synthesized demos with fictional names and companies. Ask for a tailored demo in other voices.
        {fx?.updated && <> <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates by Exchange Rate API</a>.</>}
      </p>
    </div>
  );
}
