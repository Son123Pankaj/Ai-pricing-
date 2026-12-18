const GENERAL_EMAIL_RE = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
const GMAIL_BASE_RE = /^[a-zA-Z0-9]+(?:\.[a-zA-Z0-9]+)*$/;
const GMAIL_ALIAS_RE = /^[a-zA-Z0-9]+(?:[._-][a-zA-Z0-9]+)*$/;

/**
 * Validates email syntax and enforces Gmail/Googlemail local-part rules while supporting +aliases.
 * Returns an empty string when valid, or a descriptive error message when invalid.
 */
export function validateEmailAddress(rawEmail) {
  const email = typeof rawEmail === 'string' ? rawEmail.trim() : '';
  if (!email) return '';

  if (email.includes('..') || !GENERAL_EMAIL_RE.test(email)) {
    return 'Enter a valid email address without unsupported special characters (e.g. you@company.com).';
  }

  const atIndex = email.indexOf('@');
  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1).toLowerCase();

  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    return 'Email username cannot start or end with a dot.';
  }

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const plusParts = localPart.split('+');
    if (plusParts.length > 2) {
      return 'Enter a valid Gmail address (only one + alias is allowed).';
    }
    const [base, alias] = plusParts;
    if (!GMAIL_BASE_RE.test(base)) {
      return 'Gmail addresses may only contain letters, numbers, dots (.), and an optional +alias.';
    }
    if (plusParts.length === 2 && !GMAIL_ALIAS_RE.test(alias)) {
      return 'Enter a valid Gmail +alias using letters, numbers, dots, underscores, or hyphens.';
    }
  }

  return '';
}
