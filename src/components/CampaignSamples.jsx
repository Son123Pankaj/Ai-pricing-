import React, { useEffect, useId, useRef, useState } from 'react';
import { Play, Pause, ArrowUpRight } from 'lucide-react';
import { CAMPAIGNS, CAMPAIGN_TIERS, getCampaignClip } from '../data/campaignSamples';
import { getAssetUrl } from '../utils/assetUrl';
import { claimPlayback, onOtherPlayback } from '../utils/playback';
import './CampaignSamples.css';

const fmt = seconds => `${Math.floor((seconds || 0) / 60)}:${String(Math.floor((seconds || 0) % 60)).padStart(2, '0')}`;

/** Full sample calls per business campaign, with a transcript that follows the audio. */
export default function CampaignSamples({ navigateTo, initialTier = 'premium-indian', initialCampaign = 'realestate' }) {
  const owner = useId();
  const audio = useRef(null);
  const [tier, setTier] = useState(initialTier);
  const [campaign, setCampaign] = useState(initialCampaign);
  const [status, setStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const clip = getCampaignClip(tier, campaign);
  const tierInfo = CAMPAIGN_TIERS.find(item => item.id === tier);
  const playing = status === 'playing' || status === 'loading';
  const activeTurn = clip ? clip.turns.findIndex(turn => elapsed >= turn.start && elapsed < turn.end + 0.3) : -1;

  useEffect(() => {
    const element = audio.current;
    const remove = onOtherPlayback(owner, () => { element?.pause(); setStatus('paused'); });
    return () => { element?.pause(); remove(); };
  }, [owner]);

  const choose = (nextTier, nextCampaign) => {
    audio.current?.pause();
    setTier(nextTier); setCampaign(nextCampaign);
    setStatus('idle'); setElapsed(0); setDuration(0);
  };
  const toggle = async () => {
    if (!audio.current || !clip) return;
    if (playing) { audio.current.pause(); setStatus('paused'); return; }
    claimPlayback(owner); setStatus('loading');
    try { await audio.current.play(); setStatus('playing'); }
    catch (error) { if (error.name !== 'AbortError') setStatus('error'); }
  };
  const seek = time => { if (audio.current) { audio.current.currentTime = time; setElapsed(time); } };
  const demoLink = `/contact?${new URLSearchParams({ voice: clip?.agent?.name || '', campaign })}`;

  return <section className="campaign-samples" aria-label="Sample calls by campaign">
    <div className="cs-head"><h2>Hear a real call, not a greeting</h2><p>Pick a voice tier and a campaign. Each sample is a full conversation between an AI agent and a customer. Agent names differ between samples to show the range of voices. Your agent's voice and name are set up for your brand.</p></div>
    <div className="cs-card">
      {clip && <audio ref={audio} key={clip.src} src={getAssetUrl(clip.src)} preload="none"
        onLoadedMetadata={event => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
        onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)}
        onPlay={() => setStatus('playing')} onPause={() => setStatus(current => current === 'error' ? current : 'paused')}
        onEnded={() => { setStatus('ended'); setElapsed(0); }} onError={() => setStatus('error')} />}
      <div className="voice-tier-tabs" role="group" aria-label="Voice tier">
        {CAMPAIGN_TIERS.map(item => <button key={item.id} type="button" aria-pressed={tier === item.id} onClick={() => choose(item.id, campaign)}>{item.label}</button>)}
      </div>
      <div className="cs-tabs" role="group" aria-label="Campaign">
        {CAMPAIGNS.map(item => <button key={item.id} type="button" aria-pressed={campaign === item.id} onClick={() => choose(tier, item.id)}>{item.label}</button>)}
      </div>
      {clip ? <>
        <div className="voice-now-playing">
          <button className="voice-play" type="button" onClick={toggle} aria-label={`${playing ? 'Pause' : 'Play'} ${clip.title}`}>{playing ? <Pause size={24}/> : <Play size={24}/>}</button>
          <div className="cs-meta"><span>{tierInfo?.label} · agent {clip.agent.name}</span><strong>{clip.title}</strong></div>
          <span className="voice-time">{fmt(elapsed)} / {fmt(duration || clip.duration)}</span>
        </div>
        <input className="voice-seek" type="range" min="0" max={duration || clip.duration} step="0.1" value={Math.min(elapsed, duration || clip.duration)}
          aria-label={`Seek within ${clip.title}`} aria-valuetext={`${fmt(elapsed)} of ${fmt(duration || clip.duration)}`} onChange={event => seek(Number(event.target.value))}/>
        <div className="cs-transcript" aria-label="Call transcript">
          {clip.turns.map((turn, index) => <button type="button" key={index} onClick={() => seek(turn.start)}
            className={`cs-line ${turn.speaker === 'customer' ? 'is-customer' : ''} ${index === activeTurn ? 'is-active' : ''}`}
            lang={tier === 'gold' ? 'hi' : 'en'}><b>{turn.speaker === 'agent' ? 'AI agent' : 'Customer'}</b>{turn.text}</button>)}
        </div>
        <span className="voice-status" role="status">{status === 'error' ? 'Audio is unavailable. Please request a demo.' : status === 'loading' ? 'Loading audio…' : status === 'playing' ? 'Playing sample call' : 'Press play. Tap any line to jump to it.'}</span>
        <a className="voice-demo-link" href={demoLink} onClick={navigateTo ? event => { event.preventDefault(); navigateTo(demoLink); } : undefined}>Request a demo for this campaign<ArrowUpRight size={16}/></a>
        <p className="cs-note">AI-synthesized demo with fictional names and companies. A tailored demo lets you test your own script, language and call flow.</p>
      </> : <p>This sample is not available yet.</p>}
    </div>
  </section>;
}
