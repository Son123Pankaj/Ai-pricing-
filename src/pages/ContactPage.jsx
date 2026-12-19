import React, { useRef, useState } from 'react';
import {
  Phone,
  Mail,
  ArrowUpRight,
  CheckCircle2,
  Send,
  Clock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PLANS, SAMPLES, normalizePlan } from '../data/offer';
import { validateEmailAddress } from '../utils/validation';
import AiMagicWand from '../components/AiMagicWand';
import './ContactPage.css';

const USE_CASES = [
  'Answer customer enquiries',
  'Follow up leads',
  'Appointments and reminders',
  'Customer support',
  'Something else',
];

const NEXT_STEPS = [
  {
    title: 'Share your requirement',
    detail: 'Tell us your calling goal, language, and estimated volume.',
  },
  {
    title: 'Review a voice & call flow',
    detail: 'Hear tailored AI voice samples and map your script.',
  },
  {
    title: 'Confirm setup & quote',
    detail: 'Get clear per-minute commercials and CRM integration plan.',
  },
];

const createRequestKey = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export default function ContactPage() {
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = normalizePlan(params.get('plan'));
  const selectedVoice =
    SAMPLES.find(sample => sample.plan === selectedPlan && sample.name === params.get('voice'))?.name || '';

  const createEmptyForm = (plan = '', voice = '') => ({
    name: '',
    email: '',
    phone: '',
    company: '',
    useCase: '',
    language: '',
    message: '',
    plan,
    voice,
    consent: false,
    website: '',
  });

  const [form, setForm] = useState(() => createEmptyForm(selectedPlan, selectedVoice));
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [receipt, setReceipt] = useState('');
  const [failure, setFailure] = useState('');
  const key = useRef(createRequestKey());

  const validateField = (name, value, currentForm = form) => {
    const trimmed = typeof value === 'string' ? value.trim() : value;
    switch (name) {
      case 'name': {
        if (trimmed.length < 2) return 'Please enter your name (at least 2 characters).';
        if (!/^[\p{L}\s.'-]+$/u.test(trimmed) || !/\p{L}{2,}/u.test(trimmed)) {
          return 'Enter a valid name using letters only (no numbers).';
        }
        return '';
      }
      case 'company': {
        if (trimmed && (trimmed.length < 2 || !/\p{L}/u.test(trimmed))) {
          return 'Enter a valid company name.';
        }
        return '';
      }
      case 'email': {
        if (!trimmed && !currentForm.phone.trim()) {
          return 'Add a phone number or email so we can contact you.';
        }
        return validateEmailAddress(trimmed);
      }
      case 'phone': {
        if (!trimmed && !currentForm.email.trim()) {
          return 'Add a phone number or email so we can contact you.';
        }
        const digits = trimmed.replace(/\D/g, '');
        if (trimmed && (!/^\+?[\d\s().-]{7,25}$/.test(trimmed) || digits.length < 7 || digits.length > 15)) {
          return 'Enter a valid phone number (7–15 digits, with country code if outside India).';
        }
        return '';
      }
      case 'language': {
        if (trimmed && (!/^[\p{L}\s,/&-]+$/u.test(trimmed) || !/\p{L}{2,}/u.test(trimmed))) {
          return 'Enter a valid language name (e.g. Hindi and English).';
        }
        return '';
      }
      case 'useCase':
        return trimmed ? '' : 'Choose what you would like help with.';
      case 'consent':
        return value ? '' : 'Please confirm we may contact you about this request.';
      default:
        return '';
    }
  };

  const change = event => {
    const { name, checked, type } = event.target;
    let { value } = event.target;
    if (name === 'phone') {
      value = value.replace(/[^\d+\s().-]/g, '');
    }
    const nextValue = type === 'checkbox' ? checked : value;
    const nextForm = {
      ...form,
      [name]: nextValue,
      ...(name === 'plan' ? { voice: '' } : {}),
    };
    setForm(nextForm);
    setErrors(previous => {
      const updated = { ...previous, [name]: '' };
      if ((name === 'email' || name === 'phone') && (nextForm.email.trim() || nextForm.phone.trim())) {
        if (previous.phone === 'Add a phone number or email so we can contact you.') updated.phone = '';
        if (previous.email === 'Add a phone number or email so we can contact you.') updated.email = '';
      }
      return updated;
    });
    key.current = createRequestKey();
  };

  const handleBlur = event => {
    const { name, value, checked, type } = event.target;
    const fieldError = validateField(name, type === 'checkbox' ? checked : value);
    if (fieldError) {
      setErrors(previous => ({ ...previous, [name]: fieldError }));
    }
  };

  const validate = () => {
    const fields = ['name', 'company', 'phone', 'email', 'useCase', 'language', 'consent'];
    const next = {};
    for (const field of fields) {
      const msg = validateField(field, form[field], form);
      if (msg) next[field] = msg;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const firstInvalid = fields.find(field => next[field]);
      const el = firstInvalid ? document.querySelector(`[name="${firstInvalid}"]`) : null;
      el?.focus();
      return false;
    }
    return true;
  };

  const submit = async event => {
    event.preventDefault();
    if (!validate() || status === 'submitting') return;
    setStatus('submitting');
    setFailure('');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new Error('You appear to be offline. Check your internet connection and retry.');
      }
      const endpoint = import.meta.env.VITE_LEAD_ENDPOINT || '/api/leads';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key.current },
        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          company: form.company.trim(),
          language: form.language.trim(),
          message: form.message.trim(),
          source: 'website-demo',
          page: window.location.pathname,
        }),
        signal: controller.signal,
      });
      const contentType = response.headers.get('content-type') || '';
      const result = contentType.includes('application/json')
        ? await response.json().catch(() => ({}))
        : {};
      if (!response.ok || !result.id || result.emailSent !== true) {
        throw new Error(
          result.error ||
            'We could not send your enquiry email right now. Please retry, or email pankaj.thapak2002@gmail.com directly.'
        );
      }
      setReceipt(result.id);
      setStatus('success');
    } catch (error) {
      setStatus('error');
      setFailure(
        error.name === 'AbortError'
          ? 'The request took too long. Please retry; the same request will not be saved twice.'
          : error.message || 'Unable to submit your request. Please check your connection and retry.'
      );
    } finally {
      clearTimeout(timeout);
    }
  };

  const renderInput = (name, label, type = 'text', placeholder = '', required = false) => (
    <label className="contact-field">
      <span className="contact-field-label">
        {label}{' '}
        {required ? '*' : <span className="contact-field-opt">(optional)</span>}
      </span>
      <input
        name={name}
        type={type}
        value={form[name]}
        onChange={change}
        onBlur={handleBlur}
        autoComplete={{ name: 'name', email: 'email', phone: 'tel', company: 'organization' }[name]}
        maxLength={name === 'phone' ? 25 : 160}
        placeholder={placeholder}
        aria-required={required}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && (
        <small id={`${name}-error`} role="alert" className="contact-error-text">
          {errors[name]}
        </small>
      )}
    </label>
  );

  return (
    <div className="studio-page contact-page">
      <section className="contact-hero">
        <div className="studio-container contact-hero-inner">
          <span className="studio-eyebrow">
            <span className="studio-eyebrow-dot" aria-hidden="true" />
            LET'S MAKE IT RELEVANT TO YOU
          </span>
          <h1 className="contact-hero-title">
            Your business. <span className="studio-accent">Your first conversation.</span>
          </h1>
          <p className="contact-hero-desc">
            Tell us what you want your AI assistant to help with. Choose a voice, share a preferred
            language, and request a tailored demo for your team.
          </p>
          <div className="contact-hero-pills">
            <span className="contact-hero-pill">
              <Clock size={14} aria-hidden="true" />
              Fast response from our specialists
            </span>
            <span className="contact-hero-pill">
              <Sparkles size={14} aria-hidden="true" />
              Custom voice &amp; script demo
            </span>
            <span className="contact-hero-pill">
              <ShieldCheck size={14} aria-hidden="true" />
              Transparent per-minute pricing
            </span>
          </div>
        </div>
      </section>

      <section className="contact-main-section">
        <div className="studio-container contact-grid">
          <aside className="contact-aside">
            <div className="contact-aside-head">
              <h2>Start with a real use case.</h2>
              <p>
                We'll explore the conversation, supported integrations, and complete cost with you.
                No need to know the technical terms.
              </p>
            </div>

            <div className="contact-steps-card">
              <span className="contact-steps-label">How it works</span>
              <ol className="contact-steps-list">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step.title}>
                    <span className="contact-step-num" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div>
                      <strong>{step.title}</strong>
                      <span>{step.detail}</span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="contact-channels">
              <a href="tel:+918560000600" className="contact-channel-card">
                <span className="contact-channel-icon" aria-hidden="true">
                  <Phone size={20} />
                </span>
                <span className="contact-channel-meta">
                  <small>Call our team</small>
                  <strong>+91 85600 00600</strong>
                </span>
                <ArrowUpRight size={18} className="contact-channel-arrow" aria-hidden="true" />
              </a>

              {/* <a href="mailto:sales@avyukta.in" className="contact-channel-card">
                <span className="contact-channel-icon" aria-hidden="true">
                  <Mail size={20} />
                </span>
                <span className="contact-channel-meta">
                  <small>Email us</small>
                  <strong>sales[At]avyukta.in</strong>
                </span>
                <ArrowUpRight size={18} className="contact-channel-arrow" aria-hidden="true" />
              </a> */}
            </div>
          </aside>

          <div className="contact-form-card">
            {status === 'success' ? (
              <div className="contact-success-box" role="status">
                <div className="contact-success-icon" aria-hidden="true">
                  <CheckCircle2 size={34} />
                </div>
                <h2>Your enquiry has been submitted.</h2>
                <span className="contact-success-ref">Reference: {receipt}</span>
                <p>
                  Thank you. Your details have been sent to our team at{' '}
                  <strong>pankaj.thapak2002@gmail.com</strong>, and a specialist will follow up shortly.
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <a
                    className="studio-btn studio-btn-primary"
                    href="mailto:pankaj.thapak2002@gmail.com"
                  >
                    <Mail size={17} aria-hidden="true" />
                    Email pankaj.thapak2002@gmail.com
                  </a>
                  <button
                    className="studio-btn studio-btn-secondary"
                    type="button"
                    onClick={() => {
                      setForm(createEmptyForm());
                      setErrors({});
                      setReceipt('');
                      setFailure('');
                      setStatus('idle');
                      key.current = createRequestKey();
                    }}
                  >
                    Make another request
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="contact-form-head" id="demo-request">
                  <span className="contact-form-eyebrow">Request a demo</span>
                  <h2>What would a useful call do for you?</h2>
                  <p>
                    Add your name and at least one contact method. Company and additional details
                    are optional.
                  </p>
                </div>

                <form onSubmit={submit} className="contact-form" noValidate>
                  <fieldset disabled={status === 'submitting'} className="lead-fields">
                    <div className="contact-form-grid">
                      {renderInput('name', 'Your name', 'text', 'Your name', true)}
                      {renderInput('company', 'Company', 'text', 'Business name')}
                      {renderInput('phone', 'Phone / WhatsApp', 'tel', '+91…')}
                      {renderInput('email', 'Email', 'email', 'you@company.com')}

                      <label className="contact-field">
                        <span className="contact-field-label">What do you need help with? *</span>
                        <select
                          name="useCase"
                          value={form.useCase}
                          onChange={change}
                          onBlur={handleBlur}
                          aria-required="true"
                          aria-invalid={Boolean(errors.useCase)}
                          aria-describedby={errors.useCase ? 'useCase-error' : undefined}
                        >
                          <option value="">Choose a use case</option>
                          {USE_CASES.map(item => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                        {errors.useCase && (
                          <small id="useCase-error" className="contact-error-text" role="alert">
                            {errors.useCase}
                          </small>
                        )}
                      </label>

                      {renderInput('language', 'Preferred language', 'text', 'e.g. Hindi and English')}

                      <label className="contact-field">
                        <span className="contact-field-label">
                          Voice plan <span className="contact-field-opt">(optional)</span>
                        </span>
                        <select name="plan" value={form.plan} onChange={change}>
                          <option value="">Help me choose</option>
                          {PLANS.map(plan => (
                            <option key={plan.id} value={plan.id}>
                              {plan.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="contact-field">
                        <span className="contact-field-label">
                          Voice <span className="contact-field-opt">(optional)</span>
                        </span>
                        <select name="voice" value={form.voice} onChange={change}>
                          <option value="">Help me choose</option>
                          {SAMPLES.filter(sample => !form.plan || sample.plan === form.plan).map(sample => (
                            <option key={sample.id} value={sample.name}>
                              {sample.name} · {sample.tier}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="contact-message-wrap">
                      <div className="contact-message-header">
                        <label htmlFor="lead-message-input">Anything else? (optional)</label>
                        <AiMagicWand
                          currentText={form.message}
                          onApply={newText => setForm(prev => ({ ...prev, message: newText }))}
                          inputName="message"
                        />
                      </div>
                      <textarea
                        id="lead-message-input"
                        name="message"
                        value={form.message}
                        onChange={change}
                        rows={4}
                        maxLength={3000}
                        placeholder="Share your call volume, common customer questions or an example conversation."
                      />
                    </div>

                    <div className="lead-trap" aria-hidden="true">
                      <label>
                        Website
                        <input
                          name="website"
                          value={form.website}
                          onChange={change}
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </label>
                    </div>

                    <label className="contact-consent">
                      <input
                        name="consent"
                        type="checkbox"
                        checked={form.consent}
                        onChange={change}
                        aria-required="true"
                        aria-invalid={Boolean(errors.consent)}
                        aria-describedby={errors.consent ? 'consent-error' : undefined}
                      />
                      <span>
                        I agree that Avyukta may use these details to contact me about this demo
                        request.{' '}
                        <a href="/privacy" target="_blank" rel="noreferrer">
                          Privacy policy
                        </a>
                      </span>
                    </label>
                    {errors.consent && (
                      <small id="consent-error" role="alert" className="contact-error-text">
                        {errors.consent}
                      </small>
                    )}

                    {failure && (
                      <p className="lead-submit-error" role="alert">
                        {failure} Your details are still here.
                      </p>
                    )}

                    <button
                      type="submit"
                      className="studio-btn studio-btn-primary contact-submit-btn"
                    >
                      {status === 'submitting' ? 'Sending enquiry…' : status === 'error' ? 'Retry request' : 'Request my demo'}
                      <Send size={17} aria-hidden="true" />
                    </button>
                  </fieldset>

                  <p className="contact-form-footnote">
                    Confirmation appears only after our server delivers your enquiry to pankaj.thapak2002@gmail.com.
                  </p>

                  <div className="contact-divider">
                    <span>or</span>
                  </div>

                  <a
                    className="contact-whatsapp-btn"
                    href="mailto:pankaj.thapak2002@gmail.com"
                  >
                    <Mail size={17} aria-hidden="true" />
                    <span>Email pankaj.thapak2002@gmail.com directly</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <p className="contact-form-footnote">
                    Or call our specialists directly on +91 85600 00600.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
