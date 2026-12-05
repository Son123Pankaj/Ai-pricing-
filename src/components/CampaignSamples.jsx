import React, { useEffect, useId, useRef, useState } from 'react';
import { Play, Pause, ArrowUpRight } from 'lucide-react';
import { CAMPAIGNS, CAMPAIGN_TIERS, getCampaignClip } from '../data/campaignSamples';
import { SAMPLES } from '../data/offer';
import { getAssetUrl } from '../utils/assetUrl';
import { claimPlayback, onOtherPlayback } from '../utils/playback';
import './CampaignSamples.css';

const fmt = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;

const bronzeSamples = SAMPLES.filter(sample => sample.plan === 'bronze');
const voiceTiers = [...CAMPAIGN_TIERS, { id: 'bronze', label: 'Bronze' }];
const planTier = { silver: 'silver', gold: 'gold', platinum: 'premium-indian', bronze: 'bronze' };
export default function CampaignSamples({ navigateTo, initialPlan }) {
  const owner = useId();
  const audio = useRef(null);
  const transcript = useRef(null);
  const [tier, setTier] = useState(planTier[initialPlan] || 'premium-indian');
  const [campaign, setCampaign] = useState('realestate');
  const [bronzeId, setBronzeId] = useState(bronzeSamples[0]?.id);
  const [status, setStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const isBronze = tier === 'bronze';
  const bronzeSample = bronzeSamples.find(sample => sample.id === bronzeId);
  const clip = isBronze && bronzeSample
    ? { src: bronzeSample.src, title: bronzeSample.name, turns: [] }
    : getCampaignClip(tier, campaign);
  const tierInfo = voiceTiers.find(item => item.id === tier);
  const playing = status === 'playing' || status === 'loading';
  const activeTurn = clip?.turns.findIndex(turn => elapsed >= turn.start && elapsed < turn.end);
  const trackLength = duration || clip?.duration || 0;

  useEffect(() => {
    return onOtherPlayback(owner, () => audio.current?.pause());
  }, [owner]);

  useEffect(() => {
    const list = transcript.current;
    const line = list?.querySelector('.is-active');
    if (!line || !list.clientHeight) return;
    const offset = line.getBoundingClientRect().top - list.getBoundingClientRect().top;
    if (offset < 0 || offset + line.offsetHeight > list.clientHeight) list.scrollTop += offset;
  }, [activeTurn]);

  const choose = (nextTier, nextCampaign, nextBronzeId = bronzeId) => {
    if (nextTier === tier && nextCampaign === campaign && nextBronzeId === bronzeId) return;
    audio.current?.pause();
    setTier(nextTier);
    setCampaign(nextCampaign);
    setBronzeId(nextBronzeId);
    setStatus('idle');
    setElapsed(0);
    setDuration(0);
  };

  const toggle = async () => {
    const element = audio.current;
    if (!element || !clip) return;
    if (playing) {
      element.pause();
      setStatus('paused');
      return;
    }
    claimPlayback(owner);
    setStatus('loading');
    try {
      await element.play();
    } catch (error) {
      if (audio.current === element && error.name !== 'AbortError') setStatus('error');
    }
  };

  const seek = time => {
    if (!audio.current) return;
    audio.current.currentTime = time;
    setElapsed(time);
  };

  const plan = tier.startsWith('premium-') ? 'platinum' : tier;
  const demoParams = new URLSearchParams({ plan });
  if (isBronze && bronzeSample) demoParams.set('voice', bronzeSample.name);
  if (clip?.agent) {
    const sample = SAMPLES.find(item => item.src === clip.src);
    demoParams.set('voice', sample?.name || clip.agent.name);
    demoParams.set('campaign', campaign);
  }
  const demoLink = `/contact?${demoParams}`;

  return <section className="campaign-samples" aria-label="Sample calls by campaign">
    <div className="cs-head"><h2>Hear the voices in action</h2><p>Choose a voice tier and a call scenario. Bronze has short voice previews.</p></div>
    <div className="cs-card">
      {clip && <audio ref={audio} key={clip.src} src={getAssetUrl(clip.src)} preload="none"
        onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
        onPlaying={() => setStatus('playing')} onPause={() => setStatus(current => current === 'error' ? current : 'paused')}
        onEnded={() => { setStatus('ended'); setElapsed(0); }} onError={() => setStatus('error')} />}
      <div className="voice-tier-tabs" role="group" aria-label="Voice tier">
        {voiceTiers.map(item => <button key={item.id} type="button" aria-pressed={tier === item.id} onClick={() => choose(item.id, campaign)}>{item.label}</button>)}
      </div>
      {isBronze ? (
        <label className="cs-select">Voice preview
          <select value={bronzeId} onChange={event => choose(tier, campaign, event.target.value)}>
            {bronzeSamples.map(sample => <option key={sample.id} value={sample.id}>{sample.name}</option>)}
          </select>
        </label>
      ) : <div className="cs-tabs" role="group" aria-label="Campaign">
        {CAMPAIGNS.map(item => <button key={item.id} type="button" aria-pressed={campaign === item.id} onClick={() => choose(tier, item.id)}>{item.label}</button>)}
      </div>}
      {clip ? <>
        <div className="voice-now-playing">
          <button className="voice-play" type="button" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'} ${clip.title}`}>{playing ? <Pause size={24}/> : <Play size={24}/>}</button>
          <div className="cs-meta"><span>{tierInfo?.label}{clip.agent && ` · agent ${clip.agent.name}`}</span><strong>{clip.title}</strong></div>
          <span className="voice-time">{fmt(elapsed)} / {fmt(trackLength)}</span>
        </div>
        <input className="voice-seek" type="range" min="0" max={trackLength} disabled={!trackLength} step="0.1" value={Math.min(elapsed, trackLength)}
          aria-label={`Seek within ${clip.title}`} aria-valuetext={`${fmt(elapsed)} of ${fmt(trackLength)}`} onChange={event => seek(Number(event.target.value))}/>
        {clip.turns.length > 0 && <details className="cs-transcript-panel">
          <summary>Read the transcript</summary>
          <div ref={transcript} className="cs-transcript" aria-label="Call transcript">
          {clip.turns.map((turn, index) => <button type="button" key={index} onClick={() => seek(turn.start)}
            className={`cs-line ${turn.speaker === 'customer' ? 'is-customer' : ''} ${index === activeTurn ? 'is-active' : ''}`}
            aria-current={index === activeTurn ? 'true' : undefined} lang={tier === 'gold' ? 'hi' : 'en'}><b>{turn.speaker === 'agent' ? 'AI agent' : 'Customer'}</b>{turn.text}</button>)}
          </div>
        </details>}
        <span className="voice-status" role="status">{status === 'error' ? 'Audio is unavailable. Please request a demo.' : status === 'loading' ? 'Loading audio…' : status === 'playing' ? 'Playing sample' : ''}</span>
        <a className="voice-demo-link" href={demoLink} onClick={navigateTo ? event => { event.preventDefault(); navigateTo(demoLink); } : undefined}>Request a tailored demo<ArrowUpRight size={16}/></a>
        <p className="cs-note">AI-synthesized audio demo.</p>
      </> : <p>This sample is not available yet.</p>}
    </div>
  </section>;
}
