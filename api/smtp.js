import crypto from 'node:crypto';
import net from 'node:net';
import tls from 'node:tls';

const DEFAULT_SMTP_CONFIG = {
  host: 'mail.avyukta.in',
  port: 25,
  fromEmail: 'leads@avyukta.in',
  fromName: 'AvyuktaLEADS',
  replyToEmail: 'leads@avyukta.in',
  replyToName: 'AvyuktaLeads',
  toEmail: 'pankaj.thapak2002@gmail.com',
  toName: 'LEADS Team',
};

function sanitizeHeaderValue(value) {
  return String(value || '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildLeadEmailHtml(data, refId) {
  const rows = [
    ['Reference ID', refId],
    ['Name', data.name],
    ['Phone / WhatsApp', data.phone || '—'],
    ['Email', data.email || '—'],
    ['Company', data.company || '—'],
    ['Use Case', data.useCase],
    ['Preferred Language', data.language || '—'],
    ['Voice Plan', data.plan || '—'],
    ['Voice', data.voice || '—'],
    ['Details', data.message || '—'],
    ['Source Page', data.page || '/contact'],
    ['Lead Source', data.source || 'website-demo'],
    ['Submitted At (UTC)', new Date().toISOString()],
  ];

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:8px 12px;border:1px solid #e2e8f0;font-weight:600;background:#f8fafc;width:180px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border:1px solid #e2e8f0;">${escapeHtml(value).replace(/\n/g, '<br/>')}</td></tr>`
    )
    .join('');

  return `<!doctype html>
<html>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.5;">
  <h2 style="margin:0 0 12px;color:#0a1b3d;">New Demo Request — Avyukta AI Pricing</h2>
  <p style="margin:0 0 16px;color:#475569;">A visitor submitted an enquiry on <strong>ai-pricing-bice.vercel.app</strong>.</p>
  <table style="border-collapse:collapse;width:100%;max-width:640px;">${rowsHtml}</table>
</body>
</html>`;
}

export function formatRawMimeMessage({
  fromEmail,
  fromName,
  replyToEmail,
  replyToName,
  toEmail,
  toName,
  subject,
  html,
}) {
  const encodedSubject = `=?UTF-8?B?${Buffer.from(sanitizeHeaderValue(subject), 'utf8').toString('base64')}?=`;
  const base64Body = Buffer.from(html, 'utf8')
    .toString('base64')
    .replace(/.{1,76}/g, '$&\r\n')
    .trimEnd();

  const toList = String(toEmail || '')
    .split(',')
    .map(addr => sanitizeHeaderValue(addr))
    .filter(Boolean);
  const toHeader = toList.length === 1
    ? `"${sanitizeHeaderValue(toName)}" <${toList[0]}>`
    : toList.map(addr => `<${addr}>`).join(', ');

  const headers = [
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@avyukta.in>`,
    `From: "${sanitizeHeaderValue(fromName)}" <${sanitizeHeaderValue(fromEmail)}>`,
    `Reply-To: "${sanitizeHeaderValue(replyToName)}" <${sanitizeHeaderValue(replyToEmail)}>`,
    `To: ${toHeader}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ];

  // RFC 5321 dot-stuffing so lines starting with '.' do not terminate DATA early
  const safeBody = base64Body.replace(/^\./gm, '..');
  return `${headers.join('\r\n')}\r\n\r\n${safeBody}`;
}

function cleanEnvValue(value) {
  return String(value ?? '').trim().replace(/^(['"])(.*)\1$/, '$2').trim();
}

export function resolveSmtpConfig(env = process.env) {
  const host = cleanEnvValue(env.SMTP_HOST ?? DEFAULT_SMTP_CONFIG.host);
  const port = Number(cleanEnvValue(env.SMTP_PORT ?? DEFAULT_SMTP_CONFIG.port));
  const user = cleanEnvValue(env.SMTP_USER);
  const rawPass = String(env.SMTP_PASS ?? '').replace(/^(['"])(.*)\1$/, '$2');
  // Google displays App Passwords in 4-character groups separated by spaces
  const pass = host.toLowerCase().includes('gmail.com')
    ? rawPass.replace(/\s+/g, '')
    : rawPass;
  const defaultFrom = user.includes('@') ? user : DEFAULT_SMTP_CONFIG.fromEmail;
  return {
    host,
    port,
    user,
    pass,
    fromEmail: cleanEnvValue(env.SMTP_FROM ?? defaultFrom),
    fromName: cleanEnvValue(env.SMTP_FROM_NAME ?? DEFAULT_SMTP_CONFIG.fromName),
    replyToEmail: cleanEnvValue(env.SMTP_REPLY_TO ?? defaultFrom),
    replyToName: cleanEnvValue(env.SMTP_REPLY_TO_NAME ?? DEFAULT_SMTP_CONFIG.replyToName),
    toEmail: cleanEnvValue(env.SMTP_TO ?? DEFAULT_SMTP_CONFIG.toEmail),
    toName: cleanEnvValue(env.SMTP_TO_NAME ?? DEFAULT_SMTP_CONFIG.toName),
    webhookUrl: cleanEnvValue(env.LEAD_MAIL_WEBHOOK_URL),
    webhookSecret: cleanEnvValue(env.LEAD_MAIL_WEBHOOK_SECRET),
  };
}

async function sendViaWebhook({ cfg, data, refId, subject, html, fetchImpl, timeoutMs }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.webhookSecret) headers['X-Webhook-Secret'] = cfg.webhookSecret;
    const response = await fetchImpl(cfg.webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify({ refId, to: cfg.toEmail, from: cfg.fromEmail, subject, html, lead: data }),
      signal: controller.signal,
    });
    if (!response.ok) {
      return { ok: false, error: `Mail webhook returned HTTP ${response.status}` };
    }
    return { ok: true, response: `Webhook HTTP ${response.status}` };
  } catch (err) {
    return { ok: false, error: err?.message || 'Mail webhook error' };
  } finally {
    clearTimeout(timer);
  }
}

export async function sendSmtpMail({
  data,
  refId,
  env = process.env,
  connectImpl = net.createConnection,
  connectTlsImpl = tls.connect,
  upgradeTlsImpl = tls.connect,
  fetchImpl = fetch,
  timeoutMs = 12000,
}) {
  const cfg = resolveSmtpConfig(env);
  const recipients = cfg.toEmail
    .split(',')
    .map(addr => sanitizeHeaderValue(addr))
    .filter(Boolean);
  const subject = `New Demo Request (${refId}) - ${data.name}`;
  const html = buildLeadEmailHtml(data, refId);

  if (cfg.webhookUrl) {
    return sendViaWebhook({ cfg, data, refId, subject, html, fetchImpl, timeoutMs });
  }

  if (!cfg.host || !Number.isInteger(cfg.port) || cfg.port <= 0 || !cfg.fromEmail || recipients.length === 0) {
    return { ok: false, error: 'SMTP is not configured.' };
  }

  const rawMessage = formatRawMimeMessage({ ...cfg, toEmail: recipients.join(','), subject, html });
  const useAuth = Boolean(cfg.user && cfg.pass);
  const useImplicitTls = cfg.port === 465;

  return new Promise(resolve => {
    let settled = false;
    let step = 'GREETING';
    let rcptIndex = 0;
    let buffer = '';
    let overallTimer;
    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(overallTimer);
      resolve(result);
    };

    let activeSocket = useImplicitTls
      ? connectTlsImpl({ host: cfg.host, port: cfg.port, servername: cfg.host, timeout: timeoutMs })
      : connectImpl({ host: cfg.host, port: cfg.port, timeout: timeoutMs });
    overallTimer = setTimeout(() => {
      activeSocket.destroy();
      finish({ ok: false, error: `SMTP timeout after ${timeoutMs}ms` });
    }, timeoutMs);

    const attachListeners = sock => {
      sock.on('timeout', () => {
        sock.destroy();
        finish({ ok: false, error: `SMTP socket timeout after ${timeoutMs}ms` });
      });
      sock.on('error', err => {
        finish({ ok: false, error: err.message || 'SMTP connection error' });
      });
      sock.on('close', () => {
        if (!settled) {
          finish({ ok: false, error: 'SMTP connection closed unexpectedly' });
        }
      });
      sock.on('data', chunk => {
        buffer += chunk.toString('utf8');
        const lines = buffer.split('\r\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line || !/^\d{3} /.test(line)) continue;
          const code = Number(line.slice(0, 3));

          if (step === 'GREETING' && code === 220) {
            step = useImplicitTls ? 'EHLO_TLS' : 'EHLO';
            sock.write('EHLO ai-pricing-bice.vercel.app\r\n');
          } else if (step === 'EHLO' && code === 250) {
            if (useAuth) {
              step = 'STARTTLS';
              sock.write('STARTTLS\r\n');
            } else {
              step = 'MAIL_FROM';
              sock.write(`MAIL FROM:<${sanitizeHeaderValue(cfg.fromEmail)}>\r\n`);
            }
          } else if (step === 'STARTTLS' && code === 220) {
            buffer = '';
            const tlsSocket = upgradeTlsImpl({ socket: sock, servername: cfg.host }, () => {
              step = 'EHLO_TLS';
              tlsSocket.write('EHLO ai-pricing-bice.vercel.app\r\n');
            });
            activeSocket = tlsSocket;
            attachListeners(tlsSocket);
            return;
          } else if (step === 'EHLO_TLS' && code === 250) {
            if (useAuth) {
              step = 'AUTH_LOGIN';
              sock.write('AUTH LOGIN\r\n');
            } else {
              step = 'MAIL_FROM';
              sock.write(`MAIL FROM:<${sanitizeHeaderValue(cfg.fromEmail)}>\r\n`);
            }
          } else if (step === 'AUTH_LOGIN' && code === 334) {
            step = 'AUTH_USER';
            sock.write(`${Buffer.from(cfg.user, 'utf8').toString('base64')}\r\n`);
          } else if (step === 'AUTH_USER' && code === 334) {
            step = 'AUTH_PASS';
            sock.write(`${Buffer.from(cfg.pass, 'utf8').toString('base64')}\r\n`);
          } else if (step === 'AUTH_PASS' && code === 235) {
            step = 'MAIL_FROM';
            sock.write(`MAIL FROM:<${sanitizeHeaderValue(cfg.fromEmail)}>\r\n`);
          } else if (step === 'MAIL_FROM' && code === 250) {
            step = 'RCPT_TO';
            rcptIndex = 1;
            sock.write(`RCPT TO:<${recipients[0]}>\r\n`);
          } else if (step === 'RCPT_TO' && code === 250) {
            if (rcptIndex < recipients.length) {
              sock.write(`RCPT TO:<${recipients[rcptIndex++]}>\r\n`);
            } else {
              step = 'DATA';
              sock.write('DATA\r\n');
            }
          } else if (step === 'DATA' && code === 354) {
            step = 'BODY';
            sock.write(`${rawMessage}\r\n.\r\n`);
          } else if (step === 'BODY' && code === 250) {
            step = 'DONE';
            finish({ ok: true, response: line });
            sock.write('QUIT\r\n');
            sock.end();
          } else {
            finish({ ok: false, error: `SMTP error at ${step}: ${line}` });
            sock.write('QUIT\r\n');
            sock.end();
          }
        }
      });
    };

    attachListeners(activeSocket);
  });
}
