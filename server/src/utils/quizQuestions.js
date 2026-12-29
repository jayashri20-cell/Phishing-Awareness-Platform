/**
 * 18 curated cybersecurity & phishing awareness multiple-choice questions.
 * correctIndex is ONLY kept server-side during grading and never sent to clients beforehand.
 */

export const QUIZ_QUESTIONS = [
  {
    id: 1,
    category: 'URL Safety',
    difficulty: 'easy',
    question: 'Which part of the URL "https://paypal.com.account-verify.xyz/login" is the actual registered domain?',
    options: [
      'paypal.com',
      'account-verify.xyz',
      'paypal.com.account-verify',
      'login',
    ],
    correctIndex: 1,
    explanation: 'The actual base domain is always the segment right before the first single slash ("/"). Here, "paypal.com" is only a deceptive subdomain hosted on "account-verify.xyz".',
  },
  {
    id: 2,
    category: 'Email Recognition',
    difficulty: 'easy',
    question: 'You receive an urgent email claiming your bank account will be closed in 2 hours unless you click a link to verify your password. What should you do?',
    options: [
      'Click the link quickly so your account is not closed',
      'Reply to the email asking if it is genuine',
      'Do not click the link; open your bank app or type its official URL manually',
      'Forward the email to your colleagues to check the link for you',
    ],
    correctIndex: 2,
    explanation: 'Artificial urgency is a classic phishing tactic. Always navigate independently via official bookmarks, apps, or verified phone numbers.',
  },
  {
    id: 3,
    category: 'URL Safety',
    difficulty: 'medium',
    question: 'What does a browser actually visit when someone opens "https://trustedbank.com@evil-site.net/signin"?',
    options: [
      'trustedbank.com',
      'Both domains simultaneously',
      'evil-site.net',
      'The browser blocks it automatically as a DNS error',
    ],
    correctIndex: 2,
    explanation: 'Everything before the "@" symbol in the URL authority section is treated as a username trick; the actual host contacted is "evil-site.net".',
  },
  {
    id: 4,
    category: 'Authentication',
    difficulty: 'easy',
    question: 'Does seeing a padlock icon (HTTPS) next to a URL guarantee that a website is legitimate and safe from phishing?',
    options: [
      'Yes, only verified legitimate companies can obtain SSL/TLS certificates',
      'No, HTTPS only encrypts the connection — phishing sites also use free HTTPS certificates',
      'Yes, HTTPS prevents attackers from creating fake login forms',
      'Only if the padlock is green',
    ],
    correctIndex: 1,
    explanation: 'Over 80% of modern phishing sites use HTTPS. The padlock means your connection to the server is encrypted — NOT that the server belongs to who it claims.',
  },
  {
    id: 5,
    category: 'Attack Types',
    difficulty: 'easy',
    question: 'What is "spear phishing"?',
    options: [
      'Sending identical spam emails to millions of random people',
      'A targeted phishing attack customized for a specific person or organization',
      'Stealing data by guessing Wi-Fi passwords in public places',
      'A legitimate penetration test run by your ISP',
    ],
    correctIndex: 1,
    explanation: 'Spear phishing uses researched personal or organizational details (job role, manager name, active projects) to make fraudulent messages far more convincing.',
  },
  {
    id: 6,
    category: 'Attack Types',
    difficulty: 'medium',
    question: 'Which term describes phishing attacks delivered through SMS text messages?',
    options: [
      'Vishing',
      'Pharming',
      'Smishing',
      'Whaling',
    ],
    correctIndex: 2,
    explanation: 'Smishing combines "SMS" + "phishing". Vishing refers to voice calls, while whaling targets senior executives.',
  },
  {
    id: 7,
    category: 'Email Recognition',
    difficulty: 'medium',
    question: 'An email displays the sender name "IT Security Team", but the actual email address is "helpdesk-alert99@gmail.com". What does this indicate?',
    options: [
      'Your company switched to Gmail for security alerts',
      'Strong likelihood of sender spoofing / impersonation',
      'Guaranteed authentic internal communication',
      'A normal DKIM signature rotation',
    ],
    correctIndex: 1,
    explanation: 'Display names can be set to anything in seconds. Always inspect the actual email address domain behind the display name.',
  },
  {
    id: 8,
    category: 'URL Safety',
    difficulty: 'medium',
    question: 'Why are URL shorteners (like bit.ly or tinyurl.com) risky in unsolicited emails or messages?',
    options: [
      'They always contain viruses inside the short URL string itself',
      'They hide the true destination domain until after you click or expand them',
      'They disable HTTPS encryption on the final website',
      'They delete cookies from your browser',
    ],
    correctIndex: 1,
    explanation: 'Shortened links mask the real domain name, making it easy for attackers to disguise malicious or credential-harvesting URLs.',
  },
  {
    id: 9,
    category: 'Attachments & Malware',
    difficulty: 'easy',
    question: 'You receive an unexpected invoice named "Invoice_2026.docm" instructing you to "Enable Content / Macros" to view the total. What is the safest action?',
    options: [
      'Open it on your laptop while disconnected from Wi-Fi and enable macros',
      'Enable macros only once, then save as PDF',
      'Do not open or enable macros; verify the invoice directly with the vendor via a known channel',
      'Change the file extension to .txt and run it',
    ],
    correctIndex: 2,
    explanation: 'Macro-enabled Office files (.docm, .xlsm) can execute malicious scripts the moment you click "Enable Content".',
  },
  {
    id: 10,
    category: 'URL Safety',
    difficulty: 'hard',
    question: 'What is a "homograph (IDN) attack" involving a URL like "xn--pple-43d.com"?',
    options: [
      'Flooding a web server with duplicate HTTP requests',
      'Using visually similar Unicode characters (e.g., Cyrillic "а") to mimic a legitimate domain name',
      'Injecting SQL commands directly into a URL path',
      'Hiding a server behind a numeric IPv4 address',
    ],
    correctIndex: 1,
    explanation: 'Internationalized Domain Names (IDNs) encoded in Punycode ("xn--") allow lookalike characters from different alphabets to spoof trusted brands visually.',
  },
  {
    id: 11,
    category: 'URL Safety',
    difficulty: 'medium',
    question: 'Why is a login link such as "http://198.51.100.42/webmail/login" a major red flag?',
    options: [
      'It uses a standard HTTPS certificate',
      'Legitimate organizations rarely host public logins on raw IP addresses, and it uses unencrypted HTTP',
      'IP addresses are only valid on mobile networks',
      'It has too few query parameters',
    ],
    correctIndex: 1,
    explanation: 'Raw IP hosts bypass domain-based checks and often indicate disposable or compromised servers; plain HTTP also exposes submitted credentials in plaintext.',
  },
  {
    id: 12,
    category: 'Authentication',
    difficulty: 'medium',
    question: 'Which Multi-Factor Authentication (MFA) method provides the strongest protection against real-time phishing sites?',
    options: [
      'SMS one-time passwords (OTPs)',
      'Email verification codes',
      'FIDO2 / WebAuthn hardware security keys or passkeys',
      'Security questions (e.g., mother’s maiden name)',
    ],
    correctIndex: 2,
    explanation: 'Passkeys and FIDO2/WebAuthn keys are cryptographically bound to the real origin domain, making them phishing-resistant even if you accidentally visit a fake site.',
  },
  {
    id: 13,
    category: 'Attack Types',
    difficulty: 'medium',
    question: 'Your "CEO" emails asking you to urgently buy five $200 gift cards and send photos of the codes before a board meeting. What type of attack is this?',
    options: [
      'Cross-Site Scripting (XSS)',
      'Business Email Compromise (BEC) / Executive Impersonation',
      'DNS Cache Poisoning',
      'Brute-Force Attack',
    ],
    correctIndex: 1,
    explanation: 'BEC attacks impersonate executives or vendors to trick employees into sending wire transfers or gift cards, often bypassing links and malware entirely.',
  },
  {
    id: 14,
    category: 'Email Recognition',
    difficulty: 'easy',
    question: 'Which combination of clues is MOST characteristic of a phishing email?',
    options: [
      'Personalized greeting, expected receipt, official sender domain, no urgent deadline',
      'Generic greeting ("Dear Customer"), misspelled sender domain, urgent threat, suspicious link',
      'Signed internal memo from your manager with no links or attachments',
      'Monthly newsletter you subscribed to with a clear unsubscribe link',
    ],
    correctIndex: 1,
    explanation: 'Phishing emails typically combine generic greetings, spoofed/mismatched domains, high-pressure threats, and deceptive links or attachments.',
  },
  {
    id: 15,
    category: 'Incident Response',
    difficulty: 'easy',
    question: 'You accidentally entered your work password on a suspected phishing website. What should you do FIRST?',
    options: [
      'Ignore it and hope nobody uses the password',
      'Clear your browser history only',
      'Immediately change your password on the real site, revoke active sessions, enable MFA, and alert IT/security',
      'Shut down your computer for 24 hours without changing passwords',
    ],
    correctIndex: 2,
    explanation: 'Fast containment matters: rotate the compromised password everywhere it was reused, sign out active sessions, and notify security immediately.',
  },
  {
    id: 16,
    category: 'URL Safety',
    difficulty: 'hard',
    question: 'What risk does a query parameter like "https://example.com/logout?redirect=https://evil-login.top" illustrate?',
    options: [
      'Man-in-the-Middle certificate pinning',
      'Open Redirect abuse — bouncing a user from a trusted domain to an attacker site',
      'Password hashing salt reuse',
      'ARP spoofing on a local LAN',
    ],
    correctIndex: 1,
    explanation: 'Open redirects exploit trusted websites to make phishing URLs appear legitimate at first glance before redirecting victims to attacker-controlled pages.',
  },
  {
    id: 17,
    category: 'Incident Response',
    difficulty: 'medium',
    question: 'Why should security analysts inspect suspicious URLs statically instead of opening them directly in a regular browser?',
    options: [
      'Static analysis is always slower than clicking',
      'Visiting the URL can confirm your email is active, trigger drive-by exploits, or expose your IP address',
      'Browsers cannot display URLs with subdomains',
      'Regular browsers automatically block all HTTP requests',
    ],
    correctIndex: 1,
    explanation: 'Even loading a phishing URL can alert attackers via tracking tokens, log your IP/device fingerprint, or trigger browser/download exploits.',
  },
  {
    id: 18,
    category: 'Email Recognition',
    difficulty: 'hard',
    question: 'Which email authentication standards help receiving mail servers verify that an email genuinely originated from the claimed domain?',
    options: [
      'HTML, CSS, and JSON',
      'SPF, DKIM, and DMARC',
      'FTP, Telnet, and SSH',
      'JPEG, PNG, and SVG',
    ],
    correctIndex: 1,
    explanation: 'SPF validates authorized sending IPs, DKIM cryptographically signs email content, and DMARC enforces policy when SPF/DKIM fail or misalign.',
  },
];

export const getPublicQuizQuestions = () =>
  QUIZ_QUESTIONS.map(({ id, category, difficulty, question, options }) => ({
    id,
    category,
    difficulty,
    question,
    options,
  }));

export const gradeQuizSubmission = (submittedAnswers = []) => {
  const answerMap = new Map();
  for (const item of submittedAnswers) {
    if (item && Number.isInteger(item.questionId) && Number.isInteger(item.selectedIndex)) {
      answerMap.set(item.questionId, item.selectedIndex);
    }
  }

  let score = 0;
  const categoryStats = new Map();
  const detailedAnswers = [];

  for (const q of QUIZ_QUESTIONS) {
    const selectedIndex = answerMap.has(q.id) ? answerMap.get(q.id) : -1;
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) score += 1;

    if (!categoryStats.has(q.category)) {
      categoryStats.set(q.category, { category: q.category, correct: 0, total: 0 });
    }
    const stat = categoryStats.get(q.category);
    stat.total += 1;
    if (isCorrect) stat.correct += 1;

    detailedAnswers.push({
      questionId: q.id,
      question: q.question,
      category: q.category,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
      explanation: q.explanation,
    });
  }

  const totalQuestions = QUIZ_QUESTIONS.length;
  const percentage = Math.round((score / totalQuestions) * 100);
  const passed = percentage >= 70;

  let level = 'Beginner';
  if (percentage >= 90) level = 'Cyber Defender';
  else if (percentage >= 75) level = 'Proficient';
  else if (percentage >= 50) level = 'Developing';

  const categoryBreakdown = Array.from(categoryStats.values()).map((c) => ({
    ...c,
    percentage: Math.round((c.correct / c.total) * 100),
  }));

  return {
    score,
    totalQuestions,
    percentage,
    passed,
    level,
    categoryBreakdown,
    answers: detailedAnswers,
  };
};
