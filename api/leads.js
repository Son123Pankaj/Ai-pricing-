import crypto from 'node:crypto';
import { validateEmailAddress } from '../src/utils/validation.js';
import { sendSmtpMail } from './smtp.js';

function validateLeadPayload(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const phone = typeof body?.phone === 'string' ? body.phone.trim() : '';
  const company = typeof body?.company === 'string' ? body.company.trim() : '';
  const useCase = typeof body?.useCase === 'string' ? body.useCase.trim() : '';
  const language = typeof body?.language === 'string' ? body.language.trim() : '';
  const plan = typeof body?.plan === 'string' ? body.plan.trim() : '';
  const voice = typeof body?.voice === 'string' ? body.voice.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const source = typeof body?.source === 'string' ? body.source.trim().slice(0, 80) : 'website-demo';
  const page = typeof body?.page === 'string' ? body.page.trim().slice(0, 120) : '/contact';
  const consent = Boolean(body?.consent);

  if (name.length < 2 || !/^[\p{L}\s.'-]+$/u.test(name) || !/\p{L}{2,}/u.test(name)) {
    return { error: 'Please enter a valid name using letters only.' };
  }
  if (!email && !phone) {
    return { error: 'Add a phone number or email so we can contact you.' };
  }
  if (email) {
    const emailError = validateEmailAddress(email);
    if (emailError) return { error: emailError };
  }
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!/^\+?[\d\s().-]{7,25}$/.test(phone) || digits.length < 7 || digits.length > 15) {
      return { error: 'Enter a valid phone number (7–15 digits).' };
    }
  }
  if (!useCase) {
    return { error: 'Choose what you would like help with.' };
  }
  if (language && (!/^[\p{L}\s,/&-]+$/u.test(language) || !/\p{L}{2,}/u.test(language))) {
    return { error: 'Enter a valid language name.' };
  }
  if (!consent) {
    return { error: 'Please confirm we may contact you about this request.' };
  }

  return {
    data: { name, email, phone, company, useCase, language, plan, voice, message, source, page },
  };
}

export function createLeadHandler({
  sendMailImpl = sendSmtpMail,
  env = process.env,
} = {}) {
  return async function handler(req, res) {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method not allowed.' }));
      return;
    }

    let body = req.body;
    if (Buffer.isBuffer(body)) {
      body = body.toString('utf8');
    }
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
        return;
      }
    }

    // Honeypot trap for automated spam bots
    if (typeof body?.website === 'string' && body.website.trim().length > 0) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          id: `REQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          emailSent: true,
        })
      );
      return;
    }

    const validated = validateLeadPayload(body);
    if (validated.error) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: validated.error }));
      return;
    }

    const refId = `REQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const mailResult = await sendMailImpl({ data: validated.data, refId, env }).catch(err => ({
      ok: false,
      error: err?.message || 'Unexpected SMTP error',
    }));

    if (!mailResult.ok) {
      console.error('Lead email delivery failed:', refId, mailResult.error);
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error:
            'We could not send your enquiry email right now. Please retry, or email pankaj.thapak2002@gmail.com directly.',
        })
      );
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ id: refId, emailSent: true }));
  };
}

export default createLeadHandler();
