import { EventEmitter } from 'node:events';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createLeadHandler } from './leads.js';
import { sendSmtpMail, buildLeadEmailHtml } from './smtp.js';

function mockRes() {
  const res = { statusCode: 200, headers: {}, body: '' };
  res.setHeader = (k, v) => { res.headers[k] = v; };
  res.end = chunk => { res.body = chunk; };
  return res;
}

const VALID_BODY = {
  name: 'Pankaj Sharma',
  phone: '+91 9876543210',
  email: 'john.doe+demo@gmail.com',
  company: 'Avyukta',
  useCase: 'Follow up leads',
  language: 'Hindi and English',
  plan: 'bronze',
  voice: 'Aarav',
  message: 'Need 50k minutes per month quote.',
  source: 'website-demo',
  page: '/contact',
  consent: true,
};

test('rejects invalid Gmail with # at backend level', async () => {
  let mailCalled = false;
  const handler = createLeadHandler({
    sendMailImpl: async () => {
      mailCalled = true;
      return { ok: true };
    },
  });
  const res = mockRes();
  await handler({ method: 'POST', body: { ...VALID_BODY, email: 'test#user@gmail.com' } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(mailCalled, false);
  const parsed = JSON.parse(res.body);
  assert.ok(parsed.error);
});

test('routes valid enquiry directly to leads@avyukta.in with all customer details', async () => {
  const sentCalls = [];
  const handler = createLeadHandler({
    sendMailImpl: async payload => {
      sentCalls.push(payload);
      return { ok: true, response: '250 2.0.0 Ok' };
    },
  });
  const res = mockRes();
  await handler({ method: 'POST', body: VALID_BODY }, res);
  assert.equal(res.statusCode, 200);
  const parsed = JSON.parse(res.body);
  assert.match(parsed.id, /^REQ-/);
  assert.equal(parsed.emailSent, true);
  assert.equal(sentCalls.length, 1);
  assert.deepEqual(sentCalls[0].data, {
    name: 'Pankaj Sharma',
    phone: '+91 9876543210',
    email: 'john.doe+demo@gmail.com',
    company: 'Avyukta',
    useCase: 'Follow up leads',
    language: 'Hindi and English',
    plan: 'bronze',
    voice: 'Aarav',
    message: 'Need 50k minutes per month quote.',
    source: 'website-demo',
    page: '/contact',
  });
});

test('returns 502 when email delivery fails so frontend displays retry error', async () => {
  const handler = createLeadHandler({
    sendMailImpl: async () => ({ ok: false, error: 'SMTP port 25 unavailable' }),
  });
  const res = mockRes();
  await handler({ method: 'POST', body: VALID_BODY }, res);
  assert.equal(res.statusCode, 502);
  const parsed = JSON.parse(res.body);
  assert.match(parsed.error, /retry|pankaj\.thapak2002@gmail\.com/i);
});

test('rejects non-POST methods with 405 and short-circuits honeypot submissions', async () => {
  const getHandler = createLeadHandler();
  const getRes = mockRes();
  await getHandler({ method: 'GET' }, getRes);
  assert.equal(getRes.statusCode, 405);

  let mailCalled = false;
  const botHandler = createLeadHandler({
    sendMailImpl: async () => {
      mailCalled = true;
      return { ok: true };
    },
  });
  const botRes = mockRes();
  await botHandler({ method: 'POST', body: { ...VALID_BODY, website: 'https://spam.example' } }, botRes);
  assert.equal(botRes.statusCode, 200);
  assert.equal(mailCalled, false);
});

test('sendSmtpMail executes SMTP port 25 handshake with UTF-8 base64 payload and escapes HTML', async () => {
  const written = [];
  const connectOpts = [];
  const result = await sendSmtpMail({
    data: { ...VALID_BODY, message: '<script>alert(1)</script>' },
    refId: 'REQ-TEST1234',
    env: {},
    connectImpl: opts => {
      connectOpts.push(opts);
      const sock = new EventEmitter();
      sock.write = chunk => {
        written.push(chunk);
        queueMicrotask(() => {
          if (chunk.startsWith('EHLO')) sock.emit('data', Buffer.from('250 avyukta.in\r\n'));
          else if (chunk.startsWith('MAIL FROM:')) sock.emit('data', Buffer.from('250 2.1.0 Ok\r\n'));
          else if (chunk.startsWith('RCPT TO:')) sock.emit('data', Buffer.from('250 2.1.5 Ok\r\n'));
          else if (chunk === 'DATA\r\n') sock.emit('data', Buffer.from('354 End data with <CR><LF>.<CR><LF>\r\n'));
          else if (chunk.endsWith('\r\n.\r\n')) sock.emit('data', Buffer.from('250 2.0.0 Ok: queued\r\n'));
        });
      };
      sock.end = () => sock.emit('close');
      sock.destroy = () => sock.emit('close');
      queueMicrotask(() => sock.emit('data', Buffer.from('220 avyukta.in ESMTP Postfix\r\n')));
      return sock;
    },
  });

  assert.equal(result.ok, true);
  assert.equal(connectOpts[0].host, 'mail.avyukta.in');
  assert.equal(connectOpts[0].port, 25);
  assert.ok(written.some(c => c === 'MAIL FROM:<leads@avyukta.in>\r\n'));
  assert.ok(written.some(c => c === 'RCPT TO:<pankaj.thapak2002@gmail.com>\r\n'));
  const mimeChunk = written.find(c => c.includes('Content-Transfer-Encoding: base64'));
  assert.ok(mimeChunk.includes('From: "AvyuktaLEADS" <leads@avyukta.in>'));
  assert.ok(mimeChunk.includes('Reply-To: "AvyuktaLeads" <leads@avyukta.in>'));
  assert.ok(mimeChunk.includes('To: "LEADS Team" <pankaj.thapak2002@gmail.com>'));
  const html = buildLeadEmailHtml({ ...VALID_BODY, message: '<script>alert(1)</script>' }, 'REQ-TEST1234');
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('bronze'));
  assert.ok(html.includes('/contact'));
});

test('sendSmtpMail supports implicit TLS on port 465 with AUTH and multiple recipients', async () => {
  const written = [];
  const tlsOpts = [];
  const result = await sendSmtpMail({
    data: VALID_BODY,
    refId: 'REQ-TLS465',
    env: {
      SMTP_HOST: 'smtp.gmail.com',
      SMTP_PORT: '465',
      SMTP_USER: 'pankaj.thapak2002@gmail.com',
      SMTP_PASS: 'app-pass-secret',
      SMTP_TO: 'pankaj.thapak2002@gmail.com, leads@avyukta.in',
    },
    connectTlsImpl: opts => {
      tlsOpts.push(opts);
      const sock = new EventEmitter();
      sock.write = chunk => {
        written.push(chunk);
        queueMicrotask(() => {
          if (chunk.startsWith('EHLO')) sock.emit('data', Buffer.from('250 smtp.gmail.com\r\n'));
          else if (chunk === 'AUTH LOGIN\r\n') sock.emit('data', Buffer.from('334 VXNlcm5hbWU6\r\n'));
          else if (chunk.startsWith(Buffer.from('pankaj.thapak2002@gmail.com').toString('base64'))) sock.emit('data', Buffer.from('334 UGFzc3dvcmQ6\r\n'));
          else if (chunk.startsWith(Buffer.from('app-pass-secret').toString('base64'))) sock.emit('data', Buffer.from('235 2.7.0 Accepted\r\n'));
          else if (chunk.startsWith('MAIL FROM:')) sock.emit('data', Buffer.from('250 2.1.0 OK\r\n'));
          else if (chunk.startsWith('RCPT TO:')) sock.emit('data', Buffer.from('250 2.1.5 OK\r\n'));
          else if (chunk === 'DATA\r\n') sock.emit('data', Buffer.from('354 Go ahead\r\n'));
          else if (chunk.endsWith('\r\n.\r\n')) sock.emit('data', Buffer.from('250 2.0.0 OK\r\n'));
        });
      };
      sock.end = () => sock.emit('close');
      sock.destroy = () => sock.emit('close');
      queueMicrotask(() => sock.emit('data', Buffer.from('220 smtp.gmail.com ESMTP\r\n')));
      return sock;
    },
  });

  assert.equal(result.ok, true);
  assert.equal(tlsOpts[0].host, 'smtp.gmail.com');
  assert.equal(tlsOpts[0].port, 465);
  assert.ok(written.some(c => c === 'RCPT TO:<pankaj.thapak2002@gmail.com>\r\n'));
  assert.ok(written.some(c => c === 'RCPT TO:<leads@avyukta.in>\r\n'));
});
