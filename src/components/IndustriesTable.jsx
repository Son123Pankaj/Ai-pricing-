import React, { useEffect, useId, useRef, useState } from 'react';
import { Play, Pause, ChevronDown, Workflow } from 'lucide-react';
import { CURRENCIES, formatRate, industrySamples } from '../data/industrySamples';
import { getAssetUrl } from '../utils/assetUrl';
import { claimPlayback, onOtherPlayback } from '../utils/playback';
import './IndustriesTable.css';

const fmt = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;

/**
 * Industries as a table: one row per industry. Picking a sample (S1..Sn) plays it and
 * updates that row's rate, language, gender and accent to match what you are hearing.
 */
export default function IndustriesTable({ industries }) {
  const owner = useId();
  const audio = useRef(null);
  const [currency, setCurrency] = useState('INR');
  const [selected, setSelected] = useState({});
  const [active, setActive] = useState(null); // { industry, sample }
  const [status, setStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [open, setOpen] = useState({});

  useEffect(() => {
    const element = audio.current;
    const remove = onOtherPlayback(owner, () => { element?.pause(); setStatus('paused'); });
    return () => { element?.pause(); remove(); };
  }, [owner]);

  const pick = async (industry, sample) => {
    const element = audio.current;
    if (!element) return;
    setSelected(current => ({ ...current, [industry.id]: sample.id }));
    const same = active && active.industry === industry.id && active.sample === sample.id;
    if (same && status === 'playing') { element.pause(); setStatus('paused'); return; }
    if (!same) {
      element.pause();
      element.src = getAssetUrl(sample.src);
      element.currentTime = 0;
      setActive({ industry: industry.id, sample: sample.id });
      setElapsed(0); setDuration(sample.duration);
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

      <div className="ind-toolbar">
        <div className="ind-currency" role="group" aria-label="Currency">
          <span>Currency</span>
          {CURRENCIES.map(code => (
            <button key={code} type="button" aria-pressed={currency === code} onClick={() => setCurrency(code)}>{code}</button>
          ))}
        </div>
        <p className="ind-note">
          {currency === 'INR'
            ? 'Rates are per connected minute, excluding GST. Pick S1–S5 on a row to hear it and see its rate.'
            : `${currency} pricing is quoted on request. Showing sample details only.`}
        </p>
      </div>

      <div className="ind-scroll">
        <table className="ind-table">
          <caption className="ind-sr">Industries, with sample calls, voice details and per-minute rates</caption>
          <thead>
            <tr>
              <th scope="col">Industry</th>
              <th scope="col">Rate / min</th>
              <th scope="col">Language</th>
              <th scope="col">Voice</th>
              <th scope="col">Accent</th>
              <th scope="col">Samples</th>
            </tr>
          </thead>
          <tbody>
            {industries.map(industry => {
              const Icon = industry.icon;
              const samples = industrySamples(industry.id.replace(/-/g, ''));
              const current = samples.find(item => item.id === selected[industry.id]) || samples[0];
              const isActive = active?.industry === industry.id && current && active.sample === current.id;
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
                          <button type="button" className="ind-flow-toggle" aria-expanded={expanded} aria-controls={flowId}
                            onClick={() => setOpen(state => ({ ...state, [industry.id]: !state[industry.id] }))}>
                            <Workflow size={13} /> 4-step workflow <ChevronDown size={13} className={expanded ? 'is-open' : ''} />
                          </button>
                        )}
                      </span>
                      </div>
                    </th>
                    {current ? (
                      <>
                        <td data-label="Rate / min"><strong className="ind-rate">{formatRate(currency, current.plan)}</strong><small>{current.tier}</small></td>
                        <td data-label="Language">{current.language}</td>
                        <td data-label="Voice">{current.gender}</td>
                        <td data-label="Accent">{current.accent}</td>
                        <td data-label="Samples" className="ind-samples-cell">
                          <div className="ind-sample-buttons" role="group" aria-label={`${industry.title} sample calls`}>
                            {samples.map(sample => {
                              const on = active?.industry === industry.id && active.sample === sample.id && (status === 'playing' || status === 'loading');
                              const label = `${sample.id}: ${sample.tier}, ${sample.language}, ${sample.gender} voice, ${sample.accent} accent, ${fmt(sample.duration)}`;
                              return (
                                <button key={sample.id} type="button" className={`ind-sample ${current.id === sample.id ? 'is-selected' : ''}`}
                                  aria-pressed={current.id === sample.id} aria-label={`${on ? 'Pause' : 'Play'} ${label}`} title={label}
                                  onClick={() => pick(industry, sample)}>
                                  {on ? <Pause size={14} /> : <Play size={14} />}{sample.id}
                                </button>
                              );
                            })}
                          </div>
                          <div className="ind-sample-meta">
                            {isActive ? (
                              <>
                                <input className="ind-seek" type="range" min="0" max={duration || current.duration} step="0.1"
                                  value={Math.min(elapsed, duration || current.duration)} onChange={event => seek(Number(event.target.value))}
                                  aria-label={`Seek within ${current.id}`} aria-valuetext={`${fmt(elapsed)} of ${fmt(duration || current.duration)}`} />
                                <span>{status === 'error' ? 'Audio unavailable' : `${fmt(elapsed)} / ${fmt(duration || current.duration)}`}</span>
                              </>
                            ) : (
                              <span>{current.id} · {current.agent} · {fmt(current.duration)}</span>
                            )}
                            {playing && <span className="ind-live" aria-hidden="true">PLAYING</span>}
                          </div>
                        </td>
                      </>
                    ) : (
                      <td colSpan={5} data-label="Samples" className="ind-empty">Sample call coming soon.</td>
                    )}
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
        All samples are AI-synthesized demos with fictional names and companies. Other languages, male voices and accents are available on request. Ask for a tailored demo.
      </p>
    </div>
  );
}
