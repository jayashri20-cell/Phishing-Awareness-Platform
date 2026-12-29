/**
 * Pure static URL heuristic analyzer.
 * IMPORTANT SECURITY GUARANTEE:
 * This module NEVER fetches, resolves DNS, opens sockets, visits, or executes any submitted URL.
 * All inspection is performed strictly on the input string using safe URL parsing and regex rules.
 */

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'shorturl.at',
  'rb.gy',
  'tiny.cc',
  'lnkd.in',
  's.id',
  'bl.ink',
  'clck.ru',
  'v.gd',
  'adf.ly',
  't.ly',
  'short.io',
  'bitly.com',
  'trib.al',
  'mcaf.ee',
  'po.st',
  'x.co',
]);

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'zip',
  'mov',
  'loan',
  'work',
  'gq',
  'ml',
  'cf',
  'tk',
  'ga',
  'buzz',
  'support',
  'cam',
  'rest',
  'icu',
  'cfd',
  'sbs',
  'shop',
  'online',
  'live',
  'monster',
  'quest',
  'fit',
  'bond',
  'cyou',
  'vip',
  'cc',
  'ru',
  'su',
]);

const DANGEROUS_SCHEMES = new Set(['javascript:', 'data:', 'vbscript:', 'file:', 'blob:']);

const PHISHING_KEYWORDS = [
  'login',
  'signin',
  'sign-in',
  'log-in',
  'verify',
  'verification',
  'update',
  'secure',
  'security',
  'account',
  'banking',
  'confirm',
  'password',
  'passwd',
  'credential',
  'suspend',
  'suspended',
  'locked',
  'unlock',
  'urgent',
  'wallet',
  'recover',
  'recovery',
  'billing',
  'invoice',
  'authenticate',
  'auth',
  'webscr',
  'reset',
  'validate',
  'kyc',
  'otp',
  'mfa',
  '2fa',
  'claim',
  'bonus',
  'gift',
  'prize',
  'refund',
  'support-desk',
  'helpdesk',
];

const KNOWN_BRANDS = [
  { brand: 'paypal', officialDomains: ['paypal.com', 'paypal.me', 'paypalobjects.com'] },
  { brand: 'microsoft', officialDomains: ['microsoft.com', 'live.com', 'outlook.com', 'office.com', 'office365.com', 'microsoftonline.com', 'azure.com'] },
  { brand: 'google', officialDomains: ['google.com', 'googleapis.com', 'accounts.google.com', 'gmail.com', 'youtube.com'] },
  { brand: 'apple', officialDomains: ['apple.com', 'icloud.com', 'me.com'] },
  { brand: 'amazon', officialDomains: ['amazon.com', 'amazon.in', 'amazon.co.uk', 'amazon.de', 'aws.amazon.com'] },
  { brand: 'netflix', officialDomains: ['netflix.com'] },
  { brand: 'facebook', officialDomains: ['facebook.com', 'fb.com', 'messenger.com'] },
  { brand: 'instagram', officialDomains: ['instagram.com'] },
  { brand: 'linkedin', officialDomains: ['linkedin.com'] },
  { brand: 'chase', officialDomains: ['chase.com'] },
  { brand: 'bankofamerica', officialDomains: ['bankofamerica.com'] },
  { brand: 'wellsfargo', officialDomains: ['wellsfargo.com'] },
  { brand: 'citibank', officialDomains: ['citibank.com', 'citi.com'] },
  { brand: 'dhl', officialDomains: ['dhl.com'] },
  { brand: 'fedex', officialDomains: ['fedex.com'] },
  { brand: 'usps', officialDomains: ['usps.com'] },
  { brand: 'github', officialDomains: ['github.com', 'github.io'] },
  { brand: 'dropbox', officialDomains: ['dropbox.com'] },
  { brand: 'whatsapp', officialDomains: ['whatsapp.com'] },
  { brand: 'steam', officialDomains: ['steampowered.com', 'steamcommunity.com'] },
  { brand: 'coinbase', officialDomains: ['coinbase.com'] },
  { brand: 'binance', officialDomains: ['binance.com'] },
];

const DANGEROUS_EXTENSIONS = /\.(exe|scr|bat|cmd|ps1|vbs|js|jse|jar|apk|msi|iso|img|docm|xlsm|pptm|zip|rar|7z|hta|lnk)$/i;

const REDIRECT_PARAM_NAMES = new Set([
  'redirect',
  'redirect_uri',
  'redirect_url',
  'next',
  'url',
  'target',
  'goto',
  'continue',
  'return',
  'return_url',
  'dest',
  'destination',
  'redir',
]);

const LEET_MAP = {
  '0': 'o',
  '1': 'l',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  '$': 's',
};

const normalizeLeet = (str) =>
  str
    .toLowerCase()
    .split('')
    .map((ch) => LEET_MAP[ch] || ch)
    .join('');

const isIpv4 = (host) => {
  const parts = host.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => /^\d{1,3}$/.test(p) && Number(p) >= 0 && Number(p) <= 255);
};

const isEncodedIp = (host) => {
  // Single integer decimal IP (e.g. 2130706433) or hex/octal IPv4 (0x7f.0.0.1)
  if (/^\d{8,10}$/.test(host)) return true;
  if (/^(0x[0-9a-f]+)(\.(0x[0-9a-f]+|\d+)){0,3}$/i.test(host)) return true;
  return false;
};

const isIpv6 = (host) => host.startsWith('[') && host.endsWith(']') && host.includes(':');

const isOfficialDomain = (hostname, officialDomains) =>
  officialDomains.some((d) => hostname === d || hostname.endsWith(`.${d}`));

const extractBaseDomain = (hostname) => {
  if (isIpv4(hostname) || isIpv6(hostname)) return hostname;
  const parts = hostname.split('.').filter(Boolean);
  if (parts.length <= 2) return hostname;
  // Handle common two-part public suffixes like .co.uk, .com.au, .co.in
  const lastTwo = parts.slice(-2).join('.');
  const twoPartSuffixes = new Set(['co.uk', 'org.uk', 'ac.uk', 'co.in', 'org.in', 'net.in', 'com.au', 'co.jp', 'com.br']);
  if (twoPartSuffixes.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return parts.slice(-2).join('.');
};

const hasInvisibleOrControlChars = (str) =>
  /[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u0000-\u001F\u007F]/.test(str);

const hasNonAsciiChars = (str) => /[^\x20-\x7E]/.test(str);

const classifyRiskLevel = (score) => {
  if (score >= 65) return { level: 'high', verdict: 'High Risk — Strong Phishing Indicators Detected' };
  if (score >= 40) return { level: 'suspicious', verdict: 'Suspicious — Proceed With Extreme Caution' };
  if (score >= 20) return { level: 'low', verdict: 'Low Risk — Minor Caution Advisable' };
  return { level: 'safe', verdict: 'Safe-Looking — No Major Static Red Flags Detected' };
};

const buildRecommendations = (findings, riskLevel, domain) => {
  const recs = new Set();
  const codes = new Set(findings.map((f) => f.code));

  if (codes.has('DANGEROUS_SCHEME')) {
    recs.add('Do NOT paste, open, or execute this string in a browser address bar or console.');
  }
  if (codes.has('IP_BASED_HOST') || codes.has('ENCODED_IP_HOST')) {
    recs.add('Avoid entering credentials on raw IP addresses — legitimate organizations almost always use verified domain names.');
  }
  if (codes.has('URL_SHORTENER')) {
    recs.add('Do not click shortened links from unexpected messages. Ask the sender for the full official URL or navigate to the site directly.');
  }
  if (codes.has('BRAND_IMPERSONATION') || codes.has('TYPOSQUAT_BRAND')) {
    recs.add('Verify the exact base domain (right before the first single slash). Navigate manually using your own bookmarks instead of this link.');
  }
  if (codes.has('AT_SYMBOL_TRICK')) {
    recs.add('Everything before the "@" symbol in a URL is ignored by browsers as a username trick — only the host after "@" matters.');
  }
  if (codes.has('PUNYCODE_IDN') || codes.has('MISLEADING_UNICODE')) {
    recs.add('Be wary of visually identical international characters (homograph attacks). Copy and inspect the plain-text domain carefully.');
  }
  if (codes.has('INSECURE_HTTP') || codes.has('MISSING_PROTOCOL')) {
    recs.add('Never submit passwords, card numbers, or personal data over unencrypted HTTP connections.');
  }
  if (codes.has('OPEN_REDIRECT')) {
    recs.add('Check redirect query parameters carefully — attackers abuse legitimate sites to bounce users to malicious destinations.');
  }
  if (codes.has('DANGEROUS_EXTENSION')) {
    recs.add('Do not download or run unexpected executable, script, or macro-enabled archive files from untrusted links.');
  }

  if (riskLevel === 'high' || riskLevel === 'suspicious') {
    recs.add('Do not enter passwords, OTPs, or payment details on this site.');
    recs.add('If this link arrived via email or SMS, report it to your IT/security team and delete the message.');
  } else if (riskLevel === 'low') {
    recs.add('Double-check the sender and context before clicking, especially if the link asks you to sign in.');
  } else {
    recs.add(`Confirm "${domain || 'the domain'}" actually matches the organization you expect before entering sensitive data.`);
  }

  recs.add('Note: Static pattern analysis never visits the URL and cannot guarantee a page is 100% safe or free of newly compromised content.');

  return Array.from(recs);
};

export const validateAndDefangInput = (rawInput) => {
  if (typeof rawInput !== 'string') {
    return { valid: false, error: 'URL must be a text string.' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter a URL to analyze.' };
  }
  if (trimmed.length > 2048) {
    return { valid: false, error: 'URL exceeds the maximum allowed length of 2,048 characters.' };
  }
  if (/\s/.test(trimmed.replace(/^[\u200B-\u200F]+|[\u200B-\u200F]+$/g, ''))) {
    return { valid: false, error: 'Invalid URL format: URLs cannot contain spaces.' };
  }

  // De-obfuscate common safe-sharing notations like hxxp:// or [.] ONLY for static parsing
  const candidate = trimmed
    .replace(/^hxxps:\/\//i, 'https://')
    .replace(/^hxxp:\/\//i, 'http://')
    .replace(/\[\.\]/g, '.')
    .replace(/\(dot\)/gi, '.');

  const lower = candidate.toLowerCase();
  const matchedDangerousScheme = Array.from(DANGEROUS_SCHEMES).find((scheme) => lower.startsWith(scheme));
  if (matchedDangerousScheme) {
    return { valid: true, original: trimmed, candidate, dangerousScheme: matchedDangerousScheme };
  }

  const hasProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(candidate);
  const parseTarget = hasProtocol ? candidate : `http://${candidate}`;

  let parsed;
  try {
    parsed = new URL(parseTarget);
  } catch {
    return { valid: false, error: 'Invalid URL format. Example: https://example.com/path' };
  }

  if (!['http:', 'https:', 'ftp:'].includes(parsed.protocol)) {
    return {
      valid: false,
      error: `Unsupported URL scheme "${parsed.protocol}". Provide an http:// or https:// URL.`,
    };
  }

  const host = parsed.hostname;
  if (!host || (!host.includes('.') && !isIpv4(host) && !isIpv6(host) && !isEncodedIp(host) && host !== 'localhost')) {
    return { valid: false, error: 'Invalid URL format: hostname must include a valid domain or IP address.' };
  }

  return {
    valid: true,
    original: trimmed,
    candidate,
    parsed,
    hasProtocol,
    wasDefanged: candidate !== trimmed,
  };
};

export const analyzeUrl = (rawInput) => {
  const validation = validateAndDefangInput(rawInput);
  if (!validation.valid) {
    const err = new Error(validation.error);
    err.statusCode = 400;
    throw err;
  }

  const findings = [];
  const addFinding = (code, category, severity, score, title, description, evidence = '') => {
    findings.push({ code, category, severity, score, title, description, evidence });
  };

  // Immediate critical handling for dangerous executable URI schemes
  if (validation.dangerousScheme) {
    addFinding(
      'DANGEROUS_SCHEME',
      'Scheme',
      'critical',
      90,
      `Dangerous URI Scheme (${validation.dangerousScheme})`,
      'This input uses an executable or local-resource URI scheme often abused for XSS, phishing payloads, or drive-by code execution.',
      validation.original.slice(0, 120)
    );

    const riskScore = 95;
    const { level, verdict } = classifyRiskLevel(riskScore);
    return {
      originalUrl: validation.original,
      normalizedUrl: '',
      protocol: validation.dangerousScheme,
      domain: '',
      riskScore,
      riskLevel: level,
      verdict,
      findings,
      recommendations: buildRecommendations(findings, level, ''),
      metadata: {
        urlLength: validation.original.length,
        subdomainCount: 0,
        hasIpAddress: false,
        isShortener: false,
        hasMisleadingChars: true,
        usesHttps: false,
        port: '',
        tld: '',
        pathLength: 0,
        queryParamCount: 0,
      },
    };
  }

  const { parsed, hasProtocol, original, wasDefanged } = validation;
  const hostname = parsed.hostname.toLowerCase();
  const baseDomain = extractBaseDomain(hostname);
  const fullPathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const labels = hostname.split('.').filter(Boolean);
  const tld = isIpv4(hostname) || isIpv6(hostname) ? '' : labels[labels.length - 1] || '';
  const subdomainCount =
    isIpv4(hostname) || isIpv6(hostname) || isEncodedIp(hostname)
      ? 0
      : Math.max(0, labels.length - baseDomain.split('.').length);

  let hasIpAddress = false;
  let isShortener = false;
  let hasMisleadingChars = false;

  if (wasDefanged) {
    addFinding(
      'DEFANGED_INPUT',
      'Obfuscation',
      'info',
      0,
      'Defanged URL Notation Detected',
      'Input contained defanged markers (such as hxxp:// or [.]) which were normalized for static inspection only.',
      original.slice(0, 120)
    );
  }

  // 1. Protocol checks
  if (!hasProtocol) {
    addFinding(
      'MISSING_PROTOCOL',
      'Protocol',
      'info',
      5,
      'No Protocol Specified',
      'The URL omitted http:// or https://, so HTTPS encryption cannot be confirmed from the link alone.',
      original.slice(0, 100)
    );
  } else if (parsed.protocol === 'http:') {
    addFinding(
      'INSECURE_HTTP',
      'Protocol',
      'medium',
      15,
      'Unencrypted HTTP Connection',
      'The link uses plain HTTP instead of HTTPS. Data submitted on this page can be intercepted or tampered with in transit.',
      'http://'
    );
  } else if (parsed.protocol === 'ftp:') {
    addFinding(
      'FTP_SCHEME',
      'Protocol',
      'medium',
      20,
      'Legacy FTP Protocol',
      'FTP transmits credentials in plaintext and is rarely used for legitimate consumer logins.',
      'ftp://'
    );
  }

  // 2. IP-based hostname checks
  if (isIpv4(hostname) || isIpv6(hostname)) {
    hasIpAddress = true;
    addFinding(
      'IP_BASED_HOST',
      'Domain',
      'high',
      35,
      'Raw IP Address Used Instead of Domain',
      'Phishing campaigns frequently host fake login pages on raw IP addresses to avoid domain reputation filters and registration checks.',
      hostname
    );
  } else if (isEncodedIp(hostname)) {
    hasIpAddress = true;
    hasMisleadingChars = true;
    addFinding(
      'ENCODED_IP_HOST',
      'Obfuscation',
      'high',
      40,
      'Obfuscated (Decimal/Hex) IP Address',
      'The host appears to be an integer- or hex-encoded IP address, a classic technique used to disguise malicious destinations.',
      hostname
    );
  }

  // 3. Embedded '@' credential trick
  if (original.includes('@') && (parsed.username || parsed.password || original.split('/')[2]?.includes('@'))) {
    hasMisleadingChars = true;
    addFinding(
      'AT_SYMBOL_TRICK',
      'Obfuscation',
      'high',
      35,
      'Embedded "@" Symbol in URL Authority',
      'Attackers place a trusted brand name before "@" to trick readers — browsers ignore everything before "@" and connect to the domain after it.',
      original.slice(0, 120)
    );
  }

  // 4. URL Shortener detection
  if (SHORTENER_DOMAINS.has(hostname) || SHORTENER_DOMAINS.has(baseDomain)) {
    isShortener = true;
    addFinding(
      'URL_SHORTENER',
      'Shortener',
      'medium',
      25,
      'URL Shortening Service Detected',
      'Shortened URLs mask the real destination domain, making it impossible to verify where the link leads without inspecting it safely.',
      hostname
    );
  }

  // 5. Punycode / IDN Homograph & misleading Unicode characters
  if (hostname.includes('xn--')) {
    hasMisleadingChars = true;
    addFinding(
      'PUNYCODE_IDN',
      'Misleading Characters',
      'high',
      30,
      'Punycode / Internationalized Domain Detected',
      'Domains containing "xn--" represent non-ASCII Unicode characters and can visually imitate trusted brands (homograph attacks).',
      hostname
    );
  }

  if (hasInvisibleOrControlChars(original)) {
    hasMisleadingChars = true;
    addFinding(
      'INVISIBLE_CHARS',
      'Misleading Characters',
      'high',
      30,
      'Hidden / Zero-Width or Bidirectional Characters',
      'Invisible control or Unicode bidirectional override characters can make a malicious URL appear completely different on screen.',
      'Contains hidden Unicode control character(s)'
    );
  } else if (hasNonAsciiChars(original)) {
    hasMisleadingChars = true;
    addFinding(
      'MISLEADING_UNICODE',
      'Misleading Characters',
      'medium',
      22,
      'Non-ASCII / Potentially Lookalike Characters',
      'The URL contains non-ASCII characters that may include lookalike letters from Cyrillic, Greek, or other scripts.',
      original.slice(0, 120)
    );
  }

  // 6. Excessive subdomains
  if (subdomainCount >= 3) {
    addFinding(
      'EXCESSIVE_SUBDOMAINS',
      'Domain',
      'high',
      22,
      'Excessive Subdomain Nesting',
      `This URL uses ${subdomainCount} subdomains. Attackers often stack subdomains (e.g., login.bank.com.verify.xyz) to hide the true base domain "${baseDomain}".`,
      hostname
    );
  } else if (subdomainCount === 2) {
    addFinding(
      'MULTIPLE_SUBDOMAINS',
      'Domain',
      'low',
      8,
      'Multiple Subdomains Present',
      `Verify that the true base domain "${baseDomain}" belongs to the organization you expect.`,
      hostname
    );
  }

  // 7. Brand impersonation & typosquatting
  if (!hasIpAddress && !isShortener) {
    const normalizedHost = normalizeLeet(hostname);
    const normalizedBase = normalizeLeet(baseDomain);

    for (const entry of KNOWN_BRANDS) {
      if (isOfficialDomain(hostname, entry.officialDomains)) {
        continue;
      }

      const exactBrandInHost = hostname.includes(entry.brand);
      const leetBrandInBase = !exactBrandInHost && normalizedBase.includes(entry.brand) && normalizedHost !== hostname;
      const inSubdomain = labels.slice(0, -baseDomain.split('.').length).some((lbl) => lbl.includes(entry.brand) || normalizeLeet(lbl).includes(entry.brand));

      if (exactBrandInHost && (inSubdomain || baseDomain.includes('-'))) {
        addFinding(
          'BRAND_IMPERSONATION',
          'Impersonation',
          'high',
          32,
          `Possible "${entry.brand}" Brand Impersonation`,
          `The URL references "${entry.brand}", but its true domain "${baseDomain}" is not an official ${entry.brand} domain.`,
          baseDomain
        );
        break;
      }

      if (leetBrandInBase) {
        hasMisleadingChars = true;
        addFinding(
          'TYPOSQUAT_BRAND',
          'Impersonation',
          'high',
          35,
          `Lookalike / Typosquatted "${entry.brand}" Domain`,
          `The domain "${baseDomain}" substitutes characters (such as 0/O or 1/l) to mimic "${entry.brand}".`,
          baseDomain
        );
        break;
      }

      if (exactBrandInHost) {
        addFinding(
          'BRAND_KEYWORD_UNOFFICIAL',
          'Impersonation',
          'medium',
          22,
          `Unofficial Domain Containing "${entry.brand}"`,
          `The domain "${baseDomain}" contains the brand name "${entry.brand}" but does not match its official domains.`,
          baseDomain
        );
        break;
      }
    }
  }

  // 8. Suspicious TLDs
  if (tld && SUSPICIOUS_TLDS.has(tld)) {
    addFinding(
      'SUSPICIOUS_TLD',
      'Domain',
      'medium',
      15,
      `Frequently Abused Top-Level Domain (.${tld})`,
      `The .${tld} domain extension is low-cost and heavily abused in disposable phishing campaigns.`,
      `.${tld}`
    );
  }

  // 9. Non-standard port
  if (parsed.port && !['80', '443'].includes(parsed.port)) {
    addFinding(
      'NON_STANDARD_PORT',
      'Network',
      'medium',
      18,
      `Non-Standard Port (:${parsed.port})`,
      'Legitimate public websites almost always serve traffic on ports 80 or 443. Unusual ports often indicate makeshift or compromised servers.',
      `:${parsed.port}`
    );
  }

  // 10. Excessive hyphens or digits in domain
  const domainPartWithoutTld = baseDomain.split('.')[0] || '';
  const hyphenCount = (hostname.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    addFinding(
      'EXCESSIVE_HYPHENS',
      'Domain',
      'medium',
      14,
      'Unusually High Number of Hyphens in Domain',
      'Attackers frequently stitch together hyphenated keywords (e.g., secure-account-login-verify.com) to appear official.',
      hostname
    );
  }

  const digitCount = (domainPartWithoutTld.match(/\d/g) || []).length;
  if (!hasIpAddress && digitCount >= 4) {
    addFinding(
      'EXCESSIVE_DIGITS',
      'Domain',
      'low',
      10,
      'Many Digits in Base Domain',
      'Randomly generated or numbered domains are common in short-lived phishing infrastructure.',
      baseDomain
    );
  }

  // 11. Phishing keywords in domain & path
  const matchedDomainKeywords = PHISHING_KEYWORDS.filter((kw) => hostname.includes(kw));
  if (matchedDomainKeywords.length > 0 && !isShortener) {
    const score = Math.min(20, 8 + matchedDomainKeywords.length * 4);
    addFinding(
      'SENSITIVE_DOMAIN_KEYWORDS',
      'Keywords',
      matchedDomainKeywords.length >= 2 ? 'medium' : 'low',
      score,
      'Sensitive Keywords Inside Hostname',
      'Legitimate sites rarely cram security or account-verification words into the domain name itself.',
      matchedDomainKeywords.slice(0, 5).join(', ')
    );
  }

  const matchedPathKeywords = PHISHING_KEYWORDS.filter((kw) => fullPathAndQuery.includes(kw));
  if (matchedPathKeywords.length >= 2) {
    addFinding(
      'PHISHING_PATH_KEYWORDS',
      'Keywords',
      'low',
      10,
      'Multiple Account/Urgency Keywords in Path',
      'The URL path or query string combines several credential- or urgency-related keywords commonly used on phishing pages.',
      matchedPathKeywords.slice(0, 6).join(', ')
    );
  }

  // 12. Long URL / obfuscated encoding / double slashes
  if (original.length > 120) {
    addFinding(
      'LONG_URL',
      'Structure',
      original.length > 220 ? 'medium' : 'low',
      original.length > 220 ? 15 : 8,
      `Unusually Long URL (${original.length} characters)`,
      'Very long URLs are often used to push the suspicious base domain out of view on mobile or desktop address bars.',
      `${original.length} chars`
    );
  }

  const percentMatches = original.match(/%[0-9a-f]{2}/gi) || [];
  if (percentMatches.length >= 6) {
    addFinding(
      'EXCESSIVE_ENCODING',
      'Obfuscation',
      'medium',
      15,
      'Heavy URL Percent-Encoding',
      `Detected ${percentMatches.length} percent-encoded sequences, which can obscure keywords, scripts, or redirect targets.`,
      percentMatches.slice(0, 8).join(' ')
    );
  }

  if (parsed.pathname.includes('//')) {
    addFinding(
      'DOUBLE_SLASH_PATH',
      'Structure',
      'low',
      10,
      'Extra Double Slash ("//") in Path',
      'Unexpected double slashes after the domain name can indicate an open-redirect or path-confusion trick.',
      parsed.pathname.slice(0, 80)
    );
  }

  // 13. Dangerous file extension in path
  if (DANGEROUS_EXTENSIONS.test(parsed.pathname)) {
    const ext = parsed.pathname.match(DANGEROUS_EXTENSIONS)?.[0] || '';
    addFinding(
      'DANGEROUS_EXTENSION',
      'Payload',
      'high',
      28,
      `Potentially Dangerous File Extension (${ext})`,
      'Direct links to executables, scripts, installers, or macro-enabled archives are frequently used to distribute malware.',
      ext
    );
  }

  // 14. Open redirect query parameters
  let queryParamCount = 0;
  for (const [key, value] of parsed.searchParams.entries()) {
    queryParamCount += 1;
    if (REDIRECT_PARAM_NAMES.has(key.toLowerCase()) && /^(https?:)?\/\//i.test(value.trim())) {
      addFinding(
        'OPEN_REDIRECT',
        'Redirect',
        'medium',
        18,
        `Potential Open Redirect Parameter ("${key}")`,
        'This URL embeds another external web address inside a redirect parameter, which can bounce victims from a trusted site to a phishing page.',
        `${key}=${value.slice(0, 80)}`
      );
      break;
    }
  }

  // 15. Localhost notice
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    addFinding(
      'LOCAL_HOST_TARGET',
      'Domain',
      'info',
      0,
      'Localhost Address Detected',
      'Points to a local loopback address — normal for local development, suspicious if received from an external sender.',
      hostname
    );
  }

  const rawScore = findings.reduce((sum, f) => sum + f.score, 0);
  const riskScore = Math.min(100, Math.round(rawScore));
  const { level, verdict } = classifyRiskLevel(riskScore);

  // Sort findings by severity weight descending
  const severityOrder = { critical: 5, high: 4, medium: 3, low: 2, info: 1 };
  findings.sort((a, b) => (severityOrder[b.severity] || 0) - (severityOrder[a.severity] || 0));

  return {
    originalUrl: original,
    normalizedUrl: parsed.toString(),
    protocol: parsed.protocol,
    domain: baseDomain,
    riskScore,
    riskLevel: level,
    verdict,
    findings,
    recommendations: buildRecommendations(findings, level, baseDomain),
    metadata: {
      urlLength: original.length,
      subdomainCount,
      hasIpAddress,
      isShortener,
      hasMisleadingChars,
      usesHttps: parsed.protocol === 'https:',
      port: parsed.port || '',
      tld,
      pathLength: parsed.pathname.length,
      queryParamCount,
    },
  };
};
