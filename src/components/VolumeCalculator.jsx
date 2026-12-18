import React, { useState } from 'react';
import { PLANS, VOLUME_BANDS, volumeBandFor, rateLabel } from '../data/offer';

const MAX_MINUTES = 1200000;

export default function VolumeCalculator() {
  const [minutes, setMinutes] = useState(60000);
  const [draft, setDraft] = useState('60000');
  const valid = Number.isInteger(Number(draft)) && Number(draft) >= 1 && Number(draft) <= MAX_MINUTES;
  const band = volumeBandFor(minutes);

  const chooseMinutes = value => {
    setMinutes(value);
    setDraft(String(value));
  };

  return <section className="studio-section volume-estimate" id="volume">
    <div className="studio-container">
      <div className="studio-section-heading centered">
        <h2>Estimate monthly AI usage</h2>
        <p>The calculator uses a separate volume offer. Ask us to confirm which rates your usage qualifies for.</p>
      </div>
      <div className="volume-panel">
        <div className="volume-presets" role="group" aria-label="Monthly minute bands">
          {VOLUME_BANDS.map(item => <button key={item.label} type="button"
            aria-pressed={valid && item === band} onClick={() => chooseMinutes(item.preset)}>{item.label}</button>)}
        </div>
        <label htmlFor="estimate-minutes">Estimated monthly connected minutes</label>
        <input id="estimate-minutes" type="number" min="1" max={MAX_MINUTES} step="1" value={draft}
          aria-invalid={!valid} aria-describedby={valid ? undefined : 'estimate-minutes-help'}
          onChange={event => {
            setDraft(event.target.value);
            if (event.target.validity.valid && event.target.value) setMinutes(event.target.valueAsNumber);
          }}/>
        {!valid && <p id="estimate-minutes-help">Enter a whole number from 1 to 12,00,000 to update the estimate.</p>}
        <input type="range" min="1" max={MAX_MINUTES} step="1" value={minutes}
          aria-label="Adjust monthly connected minutes" onChange={event => chooseMinutes(event.target.valueAsNumber)}/>
        <div aria-live="polite">
          {valid && <>
            <div className="volume-results">
              {PLANS.map(plan => {
                const rate = Number(band?.[plan.id]);
                const hasRate = Number.isFinite(rate) && rate > 0;
                return <article key={plan.id}>
                  <h3>{plan.name}</h3>
                  <strong>{hasRate ? <>₹{rateLabel(rate)}<small>/min</small></> : 'On request'}</strong>
                  <span>{hasRate ? `₹${(minutes * rate).toLocaleString('en-IN', { maximumFractionDigits: 2 })} estimated AI usage` : 'Contact sales for estimate'}</span>
                </article>;
              })}
            </div>
            <p><strong>Band:</strong> {band.label} minutes/month. Estimates exclude GST, phone charges, fixed fees and deposits. Call rounding can affect actual usage.</p>
          </>}
        </div>
      </div>
    </div>
  </section>;
}
