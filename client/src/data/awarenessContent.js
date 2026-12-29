export const PHISHING_TYPES = [
  {
    id: 'email-phishing',
    title: 'Bulk Email Phishing',
    tag: 'Most Common',
    description:
      'Mass fraudulent emails impersonating banks, streaming platforms, couriers, or tech giants to lure users into fake sign-in pages.',
    redFlags: [
      'Generic greetings like "Dear Customer"',
      'Urgent suspension or account closure warnings',
      'Misspelled or unrelated sender domain',
    ],
  },
  {
    id: 'spear-phishing',
    title: 'Spear Phishing',
    tag: 'Targeted',
    description:
      'Highly customized attacks targeting specific employees or individuals using researched job titles, active projects, or manager names.',
    redFlags: [
      'Unexpected requests bypassing normal approval workflows',
      'Links hosted on lookalike or newly registered domains',
      'Subtle pressure to keep the conversation confidential',
    ],
  },
  {
    id: 'smishing',
    title: 'Smishing (SMS Phishing)',
    tag: 'Mobile',
    description:
      'Deceptive text messages claiming missed package deliveries, unpaid tolls, or bank fraud alerts with shortened malicious links.',
    redFlags: [
      'Shortened URLs (bit.ly, tinyurl) from unknown numbers',
      'Unexpected delivery fee or OTP confirmation requests',
      'Sender claims to be a courier or tax agency',
    ],
  },
  {
    id: 'vishing',
    title: 'Vishing (Voice Phishing)',
    tag: 'Phone / Audio',
    description:
      'Fraudulent phone calls posing as IT support, banks, or law enforcement to talk victims into sharing OTP codes or installing remote access tools.',
    redFlags: [
      'Callers demanding immediate OTP or card numbers',
      'Threats of arrest, fines, or instant account freeze',
      'Refusing to let you hang up and call the official number',
    ],
  },
  {
    id: 'bec',
    title: 'Business Email Compromise (BEC)',
    tag: 'High Impact',
    description:
      'Attackers spoof or hijack executive accounts to request urgent wire transfers, gift cards, or payroll account changes — often without any malicious link.',
    redFlags: [
      '"Are you at your desk? I need a quick favor"',
      'Requests for gift cards, crypto, or updated bank details',
      'Claiming to be stuck in a meeting and unreachable by phone',
    ],
  },
  {
    id: 'clone-phishing',
    title: 'Clone & Homograph Phishing',
    tag: 'Advanced',
    description:
      'Exact replicas of legitimate emails or websites hosted on visually identical Unicode/Punycode domains (like substituting Cyrillic letters).',
    redFlags: [
      'Resent "updated" email with a replaced attachment or link',
      'Punycode domains starting with "xn--" in the address bar',
      'Minor character swaps such as "paypa1.com" or "rnicrosoft.com"',
    ],
  },
];

export const PHISHING_EXAMPLES = [
  {
    id: 'bank-suspend',
    title: 'Fake Bank Security Suspension Alert',
    category: 'Credential Harvesting',
    riskLevel: 'high',
    sender: '"National Bank Security" <alerts-desk@secure-notice-online.xyz>',
    subject: 'FINAL NOTICE: Your account will be suspended in 24 hours!',
    body: [
      'Dear Valued Customer,',
      'We detected unauthorized login attempts on your online banking account from an unrecognized device. For your protection, your access will be permanently locked within 24 hours unless you verify your identity immediately.',
      'Click the link below to restore access:',
      'http://nationalbank.com.verify-customer-login.xyz/auth/reset',
      'Failure to respond right away will result in temporary suspension of your debit card.',
    ],
    annotations: [
      { label: 'Spoofed Sender Domain', detail: 'Display name says "National Bank Security", but the real domain is secure-notice-online.xyz.' },
      { label: 'Artificial Urgency', detail: '"FINAL NOTICE" and "within 24 hours" push victims to panic and skip verification.' },
      { label: 'Generic Greeting', detail: 'Banks address you by your real name, not "Dear Valued Customer".' },
      { label: 'Deceptive Subdomain URL', detail: 'The true base domain is verify-customer-login.xyz over insecure HTTP — not nationalbank.com.' },
    ],
  },
  {
    id: 'it-password',
    title: 'Internal IT Password Expiry Scam',
    category: 'Corporate / SaaS Phishing',
    riskLevel: 'high',
    sender: '"IT Helpdesk Support" <helpdesk.portal99@gmail.com>',
    subject: 'ACTION REQUIRED: Corporate Email Password Expires Today',
    body: [
      'Dear User,',
      'Your Microsoft 365 mailbox password is set to expire today. To avoid losing access to incoming emails and Teams messages, keep your same password by confirming your credentials below:',
      'https://bit.ly/3xM365KeepPass',
      'Please enter your current password and 2FA code on the confirmation portal.',
    ],
    annotations: [
      { label: 'Free Webmail Sender', detail: 'Internal IT teams never send password alerts from @gmail.com.' },
      { label: 'URL Shortener', detail: 'Uses bit.ly to hide the real credential-harvesting destination.' },
      { label: 'OTP / Password Request', detail: 'Legitimate IT staff will never ask you to enter your current password AND 2FA code via an email link.' },
    ],
  },
  {
    id: 'ceo-giftcard',
    title: 'Executive Gift Card Impersonation (BEC)',
    category: 'Social Engineering',
    riskLevel: 'suspicious',
    sender: '"David Chen (CEO)" <d.chen.office.exec@outlook.com>',
    subject: 'Urgent favor before my board meeting',
    body: [
      'Hi,',
      'Are you available right now? I am heading into a client presentation and cannot take calls.',
      'I need you to quickly purchase five $200 Apple gift cards for client appreciation rewards and email me clear photos of the redemption codes ASAP. Keep this between us as a surprise. I will reimburse you this afternoon.',
    ],
    annotations: [
      { label: 'Lookalike External Account', detail: 'Uses a personal @outlook.com account instead of the verified corporate email.' },
      { label: 'Secrecy & Unreachable Excuse', detail: '"Cannot take calls" and "keep this between us" stop you from verifying out-of-band.' },
      { label: 'Irreversible Payment', detail: 'Gift cards are untraceable once redeemed — a hallmark of BEC fraud.' },
    ],
  },
];

export const EMAIL_COMPARISONS = [
  {
    scenario: 'Account Verification Notice',
    legitimate: {
      sender: 'no-reply@accounts.company.com',
      subject: 'Your monthly account statement is ready',
      greeting: 'Hi Jordan Patel,',
      body: 'Your April statement is now available in your dashboard. To view it, sign in directly through our mobile app or visit company.com using your saved bookmark. We will never ask for your password or OTP by email.',
      link: 'https://company.com/billing (or no link required)',
      points: [
        'Official domain matches the organization exactly',
        'Addresses recipient by full name',
        'Zero artificial panic or countdown threats',
        'Encourages independent navigation instead of forced clicks',
      ],
    },
    suspicious: {
      sender: '"Company Billing Team" <billing-alert42@company-support.top>',
      subject: 'URGENT!! Account LOCKED — Verify within 2 hours',
      greeting: 'Dear Valued Customer,',
      body: 'Unusual activity detected! Your account has been frozen immediately. Click here right now to confirm your password, credit card CVV, and one-time verification code to avoid permanent deletion.',
      link: 'http://company.com.login-restore.top/verify',
      points: [
        'Mismatched display name and disposable .top domain',
        'Generic greeting and excessive exclamation marks',
        'Demands sensitive credentials, CVV, and OTP code',
        'Deceptive subdomain disguising login-restore.top over HTTP',
      ],
    },
  },
  {
    scenario: 'Package Delivery Notification',
    legitimate: {
      sender: 'tracking@dhl.com',
      subject: 'Shipment #48291044 — Estimated delivery tomorrow',
      greeting: 'Hello Priya Nair,',
      body: 'Your scheduled shipment #48291044 from Acme Electronics is out for transit. You can check delivery status anytime by entering your tracking number directly on dhl.com.',
      link: 'https://www.dhl.com/en/express/tracking.html',
      points: [
        'Exact verified courier domain (dhl.com)',
        'Includes real order/tracking number and merchant name',
        'No surprise small customs fee demanded via link',
        'Clear HTTPS official domain',
      ],
    },
    suspicious: {
      sender: '"DHL Delivery Desk" <parcel-notice@dhl-redelivery.click>',
      subject: 'Package on hold: pay $1.99 fee immediately',
      greeting: 'Dear Recipient,',
      body: 'Your parcel could not be delivered because of an incomplete address. Pay a $1.99 redelivery fee within 12 hours using the link below or your package will be returned to sender.',
      link: 'https://tinyurl.com/dhl-pay-now',
      points: [
        'Disposable .click domain masquerading as DHL',
        'No real tracking number or merchant reference',
        'Small fee lure designed to steal your full credit card details',
        'Shortened URL conceals the true malicious destination',
      ],
    },
  },
];

export const PREVENTION_TIPS = [
  {
    title: 'Inspect the True Base Domain',
    detail: 'Always read the domain right before the first single "/" in a URL. Everything to the left (subdomains) or before an "@" can be faked.',
  },
  {
    title: 'Pause Against Urgency',
    detail: 'Attackers weaponize fear and countdown timers ("24 hours", "final notice"). Slow down and verify through an independent official channel.',
  },
  {
    title: 'Never Click Unexpected Login Links',
    detail: 'If an alert asks you to reset a password or review unusual activity, open the official app or type the website address from your bookmarks.',
  },
  {
    title: 'Check the Actual Sender Address',
    detail: 'Display names can be spoofed effortlessly. Expand the sender header to verify the real email domain behind the name.',
  },
  {
    title: 'Use Phishing-Resistant MFA',
    detail: 'Enable passkeys, FIDO2 hardware keys, or authenticator apps instead of relying solely on SMS OTPs. Never share OTP codes with anyone.',
  },
  {
    title: 'Treat Attachments With Caution',
    detail: 'Avoid opening unexpected .zip, .exe, .iso, or macro-enabled (.docm/.xlsm) attachments. Never click "Enable Content" on unsolicited documents.',
  },
  {
    title: 'Don’t Trust Padlocks Alone',
    detail: 'HTTPS encrypts traffic between you and a server, but phishing websites also obtain free TLS certificates in seconds.',
  },
  {
    title: 'Report and Rotate Quickly',
    detail: 'Report suspected phishing to IT/security immediately. If you accidentally submitted credentials, change the password everywhere and revoke active sessions.',
  },
];
