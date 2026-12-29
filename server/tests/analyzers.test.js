import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeUrl } from '../src/utils/urlAnalyzer.js';
import { analyzeEmail } from '../src/utils/emailAnalyzer.js';
import { QUIZ_QUESTIONS, getPublicQuizQuestions, gradeQuizSubmission } from '../src/utils/quizQuestions.js';

test('URL Analyzer: clean HTTPS official domain scores safe', () => {
  const result = analyzeUrl('https://www.github.com/features');
  assert.equal(result.riskLevel, 'safe');
  assert.ok(result.riskScore < 20);
  assert.equal(result.metadata.usesHttps, true);
  assert.equal(result.domain, 'github.com');
});

test('URL Analyzer: detects raw IP address, HTTP, and phishing path', () => {
  const result = analyzeUrl('http://198.51.100.42/secure/login/verify-password');
  assert.equal(result.metadata.hasIpAddress, true);
  assert.ok(result.riskScore >= 40);
  assert.ok(result.findings.some((f) => f.code === 'IP_BASED_HOST'));
  assert.ok(result.findings.some((f) => f.code === 'INSECURE_HTTP'));
});

test('URL Analyzer: detects brand impersonation and suspicious TLD', () => {
  const result = analyzeUrl('https://login.paypal.com.account-verify.xyz/signin');
  assert.equal(result.riskLevel, 'high');
  assert.equal(result.domain, 'account-verify.xyz');
  assert.ok(result.findings.some((f) => f.code === 'BRAND_IMPERSONATION'));
  assert.ok(result.findings.some((f) => f.code === 'SUSPICIOUS_TLD'));
});

test('URL Analyzer: detects URL shortener', () => {
  const result = analyzeUrl('https://bit.ly/3xFakeOffer');
  assert.equal(result.metadata.isShortener, true);
  assert.ok(result.findings.some((f) => f.code === 'URL_SHORTENER'));
});

test('URL Analyzer: detects @ symbol trick and Punycode homograph', () => {
  const atRes = analyzeUrl('https://paypal.com@evil-login.net/auth');
  assert.ok(atRes.findings.some((f) => f.code === 'AT_SYMBOL_TRICK'));
  assert.equal(atRes.metadata.hasMisleadingChars, true);

  const punyRes = analyzeUrl('https://xn--pple-43d.com/login');
  assert.ok(punyRes.findings.some((f) => f.code === 'PUNYCODE_IDN'));
});

test('URL Analyzer: flags javascript: URI scheme as critical without executing', () => {
  const result = analyzeUrl('javascript:alert(1)');
  assert.equal(result.riskLevel, 'high');
  assert.ok(result.riskScore >= 90);
  assert.ok(result.findings.some((f) => f.code === 'DANGEROUS_SCHEME'));
});

test('URL Analyzer: rejects invalid URL format', () => {
  assert.throws(() => analyzeUrl('not a valid url with spaces'), /spaces/i);
  assert.throws(() => analyzeUrl('   '), /enter a URL/i);
});

test('Email Analyzer: flags obvious phishing email with urgency, fake login, spoofed sender and link', () => {
  const result = analyzeEmail({
    subject: 'URGENT: YOUR ACCOUNT WILL BE SUSPENDED!!!',
    sender: '"PayPal Security" <alerts-991@gmail.com>',
    content:
      'Dear Customer, we detected unauthorized access on your account. Act now within 24 hours or your account will be suspended. Click here to verify your account: http://paypal.com.verify-login.xyz/auth?reset=1',
  });

  assert.equal(result.riskLevel, 'high');
  assert.ok(result.categoryCounts.urgency >= 1);
  assert.ok(result.categoryCounts.credentials >= 1);
  assert.ok(result.categoryCounts.genericGreeting >= 1);
  assert.ok(result.categoryCounts.suspiciousLinks >= 1);
  assert.ok(result.findings.some((f) => f.code === 'DISPLAY_NAME_MISMATCH' || f.code === 'FREE_EMAIL_IMPERSONATION'));
});

test('Email Analyzer: legitimate normal email scores safe', () => {
  const result = analyzeEmail({
    subject: 'Team sprint planning notes for Thursday',
    sender: 'Alex Rivera <alex@company.com>',
    content:
      'Hi Sam, thanks for joining the planning meeting today. I have summarized our roadmap items and timelines for next week. Let me know if we missed anything before tomorrow afternoon.',
  });

  assert.equal(result.riskLevel, 'safe');
  assert.ok(result.riskScore < 20);
});

test('Quiz Bank: has at least 15 questions and hides answers from public payload', () => {
  assert.ok(QUIZ_QUESTIONS.length >= 15);
  const pub = getPublicQuizQuestions();
  assert.equal(pub.length, QUIZ_QUESTIONS.length);
  for (const q of pub) {
    assert.equal('correctIndex' in q, false);
    assert.equal('explanation' in q, false);
  }
});

test('Quiz Grader: calculates score and percentage accurately', () => {
  const perfect = QUIZ_QUESTIONS.map((q) => ({ questionId: q.id, selectedIndex: q.correctIndex }));
  const graded = gradeQuizSubmission(perfect);
  assert.equal(graded.score, QUIZ_QUESTIONS.length);
  assert.equal(graded.percentage, 100);
  assert.equal(graded.passed, true);
  assert.equal(graded.level, 'Cyber Defender');
});
