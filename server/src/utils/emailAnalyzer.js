import crypto from 'crypto';
import { analyzeUrl } from './urlAnalyzer.js';

const PHRASE_RULES = [
  // Urgency & Pressure
  { pattern: /\b(act now|act immediately|immediate action required|urgent action|take action now)\b/i, category: 'urgency', severity: 'high', explanation: 'Creates artificial time pressure to prevent you from thinking carefully or verifying.' },
  { pattern: /\b(within\s+\d+\s*(hours?|hrs?|minutes?|days?)|in the next\s+\d+\s*(hours?|hrs?))\b/i, category: 'urgency', severity: 'medium', explanation: 'Imposes a short countdown deadline — a classic social engineering tactic.' },
  { pattern: /\b(final notice|last warning|final reminder|expires today|expiring soon|limited time only)\b/i, category: 'urgency', severity: 'high', explanation: 'Uses alarmist deadline language to push victims into hasty clicks.' },
  { pattern: /\b(account will be (suspended|closed|deleted|terminated|deactivated|disabled))\b/i, category: 'urgency', severity: 'high', explanation: 'Threatens imminent account loss to induce panic.' },
  { pattern: /\b(urgent|asap|right away|do not ignore|failure to respond)\b/i, category: 'urgency', severity: 'medium', explanation: 'Urgency cues discourage checking with official support channels.' },

  // Fake Login & Credential Harvesting
  { pattern: /\b(verify your (account|identity|email|login|information|details))\b/i, category: 'credentials', severity: 'high', explanation: 'Legitimate organizations rarely ask you to verify accounts through unsolicited email links.' },
  { pattern: /\b(confirm your (identity|account|password|login|details|billing))\b/i, category: 'credentials', severity: 'high', explanation: 'Prompts the reader to hand over sensitive account or authentication details.' },
  { pattern: /\b(click here to (login|log in|sign in|verify|unlock|update|reset|confirm))\b/i, category: 'credentials', severity: 'high', explanation: 'Generic "click here" login prompts frequently disguise malicious destination URLs.' },
  { pattern: /\b(reset your password|update your password|password has expired|password expires)\b/i, category: 'credentials', severity: 'medium', explanation: 'Unexpected password-reset alerts are widely used to hijack accounts.' },
  { pattern: /\b(re-?activate your account|restore your account|unlock your account|validate your (account|login))\b/i, category: 'credentials', severity: 'high', explanation: 'Fake reactivation messages steer targets to credential-stealing portals.' },
  { pattern: /\b(enter your (password|pin|otp|verification code|2fa|one-time|security code))\b/i, category: 'credentials', severity: 'high', explanation: 'No legitimate service asks for passwords or OTP codes via email.' },
  { pattern: /\b(sign in below|login below|log in immediately|keep your same password)\b/i, category: 'credentials', severity: 'high', explanation: 'Directs victims straight to an embedded fake sign-in form or link.' },

  // Threats & Security Scare Tactics
  { pattern: /\b(unauthorized (access|login|sign-?in|activity|transaction))\b/i, category: 'threats', severity: 'high', explanation: 'Claims of unauthorized access trigger fear so victims skip normal verification.' },
  { pattern: /\b(unusual (activity|sign-?in|login attempt)|suspicious (activity|login|attempt))\b/i, category: 'threats', severity: 'medium', explanation: 'Commonly spoofed alert — always verify by logging into the official app directly.' },
  { pattern: /\b(account (has been |is )?(locked|suspended|restricted|compromised|flagged|frozen))\b/i, category: 'threats', severity: 'high', explanation: 'Fake account lockouts are one of the most prevalent phishing lures.' },
  { pattern: /\b(legal action|law enforcement|arrest warrant|court summons|criminal charges|fine of|penalty)\b/i, category: 'threats', severity: 'high', explanation: 'Uses intimidation and legal threats to coerce compliance or payment.' },
  { pattern: /\b(security breach|account compromised|mailbox full|storage quota exceeded)\b/i, category: 'threats', severity: 'medium', explanation: 'Fake IT/security warnings are commonly used in corporate credential phishing.' },

  // Financial / Payment / Prize Lures
  { pattern: /\b(wire transfer|gift cards?|itunes card|steam card|google play card|bitcoin|cryptocurrency|crypto wallet)\b/i, category: 'financial', severity: 'high', explanation: 'Irreversible payment methods (wire, gift cards, crypto) are hallmarks of scams.' },
  { pattern: /\b(payment (failed|declined|overdue)|billing (issue|problem|error|update)|update your payment)\b/i, category: 'financial', severity: 'medium', explanation: 'Billing failure lures often target Netflix, Amazon, Apple, and bank customers.' },
  { pattern: /\b(invoice (attached|enclosed|overdue|pending)|outstanding balance|overdue payment)\b/i, category: 'financial', severity: 'medium', explanation: 'Fake invoices trick recipients into opening malware attachments or paying attackers.' },
  { pattern: /\b(tax refund|claim your (refund|reward|prize|bonus)|you('ve| have) won|lottery|inheritance|million dollars)\b/i, category: 'financial', severity: 'high', explanation: 'Too-good-to-be-true rewards and unexpected refunds are classic advance-fee phishing lures.' },
  { pattern: /\b(credit card|bank account number|routing number|cvv|social security|\bssn\b|card number)\b/i, category: 'financial', severity: 'high', explanation: 'Directly requests highly sensitive financial or identity information.' },

  // Generic Impersonal Greetings
  { pattern: /\b(dear (valued )?(customer|user|member|client|account holder|sir\/madam|friend))\b/i, category: 'genericGreeting', severity: 'low', explanation: 'Mass phishing emails often use generic greetings because attackers lack your real name.' },

  // Attachment / Macro Tricks
  { pattern: /\b(enable (macros?|content|editing)|open the attached|see attached (invoice|document|file|receipt)|download the attachment)\b/i, category: 'attachments', severity: 'high', explanation: 'Attackers instruct victims to open attachments or enable macros to execute malware.' },
  { pattern: /\b\S+\.(exe|scr|bat|vbs|js|apk|zip|rar|docm|xlsm|iso)\b/i, category: 'attachments', severity: 'high', explanation: 'References a risky executable, archive, or macro-enabled attachment file type.' },
];

const FREE_EMAIL_PROVIDERS = new Set([
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'aol.com',
  'icloud.com',
  'protonmail.com',
  'mail.com',
  'yandex.com',
  'zoho.com',
  'gmx.com',
]);

const BRAND_WORDS = [
  'paypal', 'microsoft', 'google', 'apple', 'amazon', 'netflix', 'bank',
  'chase', 'wellsfargo', 'citibank', 'dhl', 'fedex', 'usps', 'irs',
  'support', 'security', 'admin', 'helpdesk', 'hr', 'payroll', 'billing',
];

const SUSPICIOUS_SENDER_TLDS = new Set(['xyz', 'top', 'click', 'gq', 'ml', 'cf', 'tk', 'ga', 'buzz', 'icu', 'cfd', 'work', 'rest', 'info']);

const extractUrlsFromText = (text) => {
  const candidates = new Set();

  // Match http/https/hxxp/hxxps URLs
  const schemeRegex = /\b(?:https?|hxxps?):\/\/[^\s<>"')\]}]+/gi;
  const matches = text.match(schemeRegex) || [];
  for (const m of matches) {
    candidates.add(m.replace(/[.,;:!?]+$/, ''));
  }

  // Match www. links not preceded by //
  const wwwRegex = /(?<!\/\/)\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"')\]}]*)?/gi;
  const wwwMatches = text.match(wwwRegex) || [];
  for (const m of wwwMatches) {
    candidates.add(m.replace(/[.,;:!?]+$/, ''));
  }

  // Match defanged domains with [.]
  const defangedRegex = /\b[a-z0-9-]+(?:\[\.\][a-z0-9-]+)+(?:\/[^\s<>"')\]}]*)?/gi;
  const defangedMatches = text.match(defangedRegex) || [];
  for (const m of defangedMatches) {
    candidates.add(m.replace(/[.,;:!?]+$/, ''));
  }

  return Array.from(candidates).slice(0, 15);
};

const analyzeSender = (sender, combinedText) => {
  const senderFindings = [];
  if (!sender || !sender.trim()) return senderFindings;

  const trimmed = sender.trim();
  const angleMatch = trimmed.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
  const displayName = (angleMatch?.[1] || '').trim().toLowerCase();
  const emailAddr = (angleMatch?.[2] || trimmed).trim().toLowerCase();

  const atParts = emailAddr.split('@');
  if (atParts.length !== 2) return senderFindings;

  const domain = atParts[1];
  const tld = domain.split('.').pop() || '';
  const combinedLower = `${displayName} ${combinedText.toLowerCase()}`;

  if (FREE_EMAIL_PROVIDERS.has(domain)) {
    const mentionsBrandOrDept = BRAND_WORDS.find(
      (b) => displayName.includes(b) || (combinedLower.includes(b) && /\b(verify|suspended|invoice|password|urgent|security)\b/i.test(combinedText))
    );
    if (mentionsBrandOrDept) {
      senderFindings.push({
        code: 'FREE_EMAIL_IMPERSONATION',
        category: 'Sender',
        severity: 'high',
        score: 24,
        title: `Free Webmail Sender Claiming Official Identity (${domain})`,
        description: `The sender uses a free email provider (${domain}) while referencing "${mentionsBrandOrDept}". Official organizations send alerts from their own corporate domains.`,
        evidence: trimmed,
      });
    }
  }

  if (SUSPICIOUS_SENDER_TLDS.has(tld)) {
    senderFindings.push({
      code: 'SUSPICIOUS_SENDER_TLD',
      category: 'Sender',
      severity: 'medium',
      score: 18,
      title: `Suspicious Sender Domain Extension (.${tld})`,
      description: `Sender domain "${domain}" uses an extension frequently associated with disposable phishing infrastructure.`,
      evidence: emailAddr,
    });
  }

  if (displayName) {
    const brandInDisplay = BRAND_WORDS.find((b) => displayName.includes(b));
    if (brandInDisplay && !domain.includes(brandInDisplay)) {
      senderFindings.push({
        code: 'DISPLAY_NAME_MISMATCH',
        category: 'Sender',
        severity: 'high',
        score: 26,
        title: 'Display Name Does Not Match Sender Domain',
        description: `Display name mentions "${brandInDisplay}", but the actual email address is hosted on "${domain}".`,
        evidence: trimmed,
      });
    }
  }

  return senderFindings;
};

const classifyRiskLevel = (score) => {
  if (score >= 65) return { level: 'high', verdict: 'High Risk — Likely Phishing / Social Engineering Email' };
  if (score >= 40) return { level: 'suspicious', verdict: 'Suspicious — Multiple Phishing Patterns Found' };
  if (score >= 20) return { level: 'low', verdict: 'Low Risk — Minor Indicators Worth Checking' };
  return { level: 'safe', verdict: 'Safe-Looking — No Strong Phishing Patterns Detected' };
};

export const analyzeEmail = ({ subject = '', sender = '', content = '' }) => {
  if (typeof content !== 'string' || !content.trim()) {
    const err = new Error('Please paste the email body content to analyze.');
    err.statusCode = 400;
    throw err;
  }

  const safeSubject = typeof subject === 'string' ? subject.trim().slice(0, 300) : '';
  const safeSender = typeof sender === 'string' ? sender.trim().slice(0, 254) : '';
  const safeContent = content.trim().slice(0, 15000);
  const combined = `${safeSubject}\n${safeContent}`;

  const findings = [];
  const detectedPhrases = [];
  const seenPhrases = new Set();
  const categoryCounts = {
    urgency: 0,
    credentials: 0,
    threats: 0,
    financial: 0,
    genericGreeting: 0,
    attachments: 0,
    suspiciousLinks: 0,
  };

  // 1. Phrase pattern analysis
  for (const rule of PHRASE_RULES) {
    const match = combined.match(rule.pattern);
    if (match) {
      const phrase = match[0].trim();
      const key = `${rule.category}:${phrase.toLowerCase()}`;
      if (!seenPhrases.has(key)) {
        seenPhrases.add(key);
        categoryCounts[rule.category] += 1;
        detectedPhrases.push({
          phrase,
          category: rule.category,
          severity: rule.severity,
          explanation: rule.explanation,
        });
      }
    }
  }

  // Convert category phrase hits into structured findings with capped scores so no single category dominates unfairly
  const categoryMeta = {
    urgency: { title: 'Urgent Pressure Language Detected', base: 10, perHit: 6, cap: 24, severity: 'medium' },
    credentials: { title: 'Fake Login / Credential Harvesting Phrases', base: 18, perHit: 8, cap: 36, severity: 'high' },
    threats: { title: 'Account Threat / Fear Tactics Detected', base: 14, perHit: 7, cap: 28, severity: 'high' },
    financial: { title: 'Sensitive Payment or Financial Lures', base: 14, perHit: 8, cap: 30, severity: 'high' },
    genericGreeting: { title: 'Generic Impersonal Greeting', base: 8, perHit: 2, cap: 10, severity: 'low' },
    attachments: { title: 'Risky Attachment / Macro Prompt', base: 18, perHit: 8, cap: 28, severity: 'high' },
  };

  for (const [cat, meta] of Object.entries(categoryMeta)) {
    const count = categoryCounts[cat];
    if (count > 0) {
      const examples = detectedPhrases
        .filter((p) => p.category === cat)
        .slice(0, 4)
        .map((p) => `"${p.phrase}"`)
        .join(', ');

      findings.push({
        code: `EMAIL_${cat.toUpperCase()}`,
        category: cat,
        severity: count >= 2 && meta.severity !== 'low' ? 'high' : meta.severity,
        score: Math.min(meta.cap, meta.base + (count - 1) * meta.perHit),
        title: `${meta.title} (${count})`,
        description: `Found ${count} indicator(s) associated with ${cat} social engineering techniques.`,
        evidence: examples,
      });
    }
  }

  // 2. Sender analysis
  const senderFindings = analyzeSender(safeSender, combined);
  findings.push(...senderFindings);

  // 3. Extract & statically analyze URLs embedded in the email (NEVER fetched!)
  const extractedUrls = extractUrlsFromText(combined);
  const detectedUrls = [];
  let maxUrlScore = 0;

  for (const rawUrl of extractedUrls) {
    try {
      const res = analyzeUrl(rawUrl);
      maxUrlScore = Math.max(maxUrlScore, res.riskScore);
      if (res.riskLevel === 'suspicious' || res.riskLevel === 'high') {
        categoryCounts.suspiciousLinks += 1;
      }
      detectedUrls.push({
        url: rawUrl,
        domain: res.domain,
        riskScore: res.riskScore,
        riskLevel: res.riskLevel,
        reasons: res.findings
          .filter((f) => f.severity !== 'info')
          .slice(0, 3)
          .map((f) => f.title),
      });
    } catch {
      // Ignore malformed extracted fragments
    }
  }

  if (categoryCounts.suspiciousLinks > 0) {
    findings.push({
      code: 'SUSPICIOUS_EMBEDDED_LINKS',
      category: 'Links',
      severity: maxUrlScore >= 65 ? 'high' : 'medium',
      score: Math.min(35, Math.round(maxUrlScore * 0.45)),
      title: `Suspicious Embedded Link(s) Detected (${categoryCounts.suspiciousLinks})`,
      description: 'One or more URLs extracted from the email triggered static phishing indicators (analyzed safely offline without visiting).',
      evidence: detectedUrls
        .filter((u) => u.riskLevel === 'suspicious' || u.riskLevel === 'high')
        .map((u) => u.domain || u.url.slice(0, 40))
        .slice(0, 3)
        .join(', '),
    });
  } else if (detectedUrls.length > 0 && maxUrlScore >= 20) {
    findings.push({
      code: 'CAUTION_EMBEDDED_LINKS',
      category: 'Links',
      severity: 'low',
      score: 10,
      title: `Embedded Links Require Verification (${detectedUrls.length})`,
      description: 'The email contains links with minor caution signals. Always verify destination domains before clicking.',
      evidence: detectedUrls.slice(0, 3).map((u) => u.domain || u.url).join(', '),
    });
  }

  // 4. Excessive exclamation marks / ALL-CAPS subject
  const exclamations = (safeSubject.match(/!/g) || []).length + (safeContent.match(/!/g) || []).length;
  if (exclamations >= 4) {
    findings.push({
      code: 'EXCESSIVE_EXCLAMATION',
      category: 'Style',
      severity: 'low',
      score: 6,
      title: 'Excessive Exclamation Marks',
      description: `Found ${exclamations} exclamation marks — professional notifications rarely rely on sensational punctuation.`,
      evidence: `${exclamations} "!" marks`,
    });
  }

  if (safeSubject.length >= 10 && safeSubject === safeSubject.toUpperCase() && /[A-Z]{5,}/.test(safeSubject)) {
    findings.push({
      code: 'ALL_CAPS_SUBJECT',
      category: 'Style',
      severity: 'low',
      score: 8,
      title: 'ALL-CAPS Subject Line',
      description: 'Subject lines written entirely in capital letters are often used to alarm recipients into opening phishing messages.',
      evidence: safeSubject.slice(0, 80),
    });
  }

  const rawScore = findings.reduce((sum, f) => sum + f.score, 0);
  const riskScore = Math.min(100, Math.round(rawScore));
  const { level, verdict } = classifyRiskLevel(riskScore);

  const severityOrder = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
  findings.sort((a, b) => (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0));

  const recommendations = [];
  if (level === 'high' || level === 'suspicious') {
    recommendations.push('Do NOT click any links, reply to the sender, or open attachments in this email.');
    recommendations.push('Contact the organization directly using a phone number or URL from their official website (not from this email).');
    recommendations.push('Report the message as phishing in your email client or to your security team, then delete it.');
  } else {
    recommendations.push('Verify the sender address carefully — display names can be forged easily.');
    recommendations.push('If the message asks for any sign-in, payment, or sensitive detail, navigate to the official app manually.');
  }
  if (categoryCounts.credentials > 0) {
    recommendations.push('Never enter passwords or OTP codes after clicking an email link. If you already clicked, change your password immediately and enable MFA.');
  }
  if (categoryCounts.attachments > 0) {
    recommendations.push('Scan unexpected attachments cautiously and never enable macros on unsolicited Office documents.');
  }

  const contentHash = crypto.createHash('sha256').update(combined).digest('hex');

  return {
    subject: safeSubject || '(No subject provided)',
    sender: safeSender,
    contentPreview: safeContent.slice(0, 2000),
    contentLength: safeContent.length,
    contentHash,
    riskScore,
    riskLevel: level,
    verdict,
    findings,
    detectedPhrases,
    detectedUrls,
    categoryCounts,
    recommendations,
  };
};
