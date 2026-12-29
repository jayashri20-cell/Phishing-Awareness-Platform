# Security Testing Guide — OWASP ZAP, Burp Suite & Wireshark

> **Important:** Only run these security tests against **your own local instance** (`http://localhost:5173` and `http://localhost:5000`) or an environment you explicitly own and have permission to test.

---

## Built-In Security Controls to Verify

| Control | Implementation |
|---------|----------------|
| Password Hashing | `bcryptjs` with cost factor 12; `password` excluded by `select: false` |
| JWT Auth & Expiry | `HS256` with issuer verification; older tokens invalidated on password change |
| Input Validation | `express-validator` schemas on every write route + Mongoose validation |
| NoSQL Injection Defense | Operator-key sanitizer strips `$` and `.` keys on `body`, `query`, `params` |
| Security Headers | `helmet()` enabled, `X-Powered-By` disabled |
| CORS Allowlist | Strictly allows `CLIENT_URL` only |
| Rate Limiting | 250 req/15m on `/api`, 25 req/15m on auth/password routes |
| Ownership Isolation (IDOR) | Every read/delete filters by `{ _id, user: req.user._id }` |
| Safe URL Inspection | Zero outbound HTTP/DNS/socket calls in `urlAnalyzer.js` & `emailAnalyzer.js` |
| XSS Protection | React escapes all rendered strings (zero `dangerouslySetInnerHTML`) |
| Quiz Integrity | `correctIndex` is never returned by `GET /api/quiz/questions` |

---

## 1. OWASP ZAP Testing Workflow

1. Launch **OWASP ZAP** and configure the local proxy (`127.0.0.1:8080`).
2. Run a **Manual Explore** through the platform (`http://localhost:5173`):
   - Register a test user (`tester@example.com`).
   - Log in, visit Dashboard, URL Checker, Email Checker, Quiz, History, and Profile.
3. Import or verify API endpoints under `http://localhost:5000/api/*` in ZAP's Sites tree.
4. Run a **Passive Scan** first and inspect Alerts:
   - Confirm `X-Content-Type-Options: nosniff`, `X-Frame-Options` / `frame-ancestors`, and no `X-Powered-By` header leakage.
   - Verify no sensitive tokens, stack traces, or password hashes appear in JSON responses.
5. Run an **Active Scan** scoped strictly to `http://localhost:5000/api`:
   - Test XSS payloads like `<script>alert(1)</script>` inside URL Checker, Email Checker, and Profile Bio — verify React renders them harmlessly as text.
   - Test malformed MongoDB operators (e.g. `{"email": {"$ne": null}, "password": "x"}`) on `/api/auth/login` — verify HTTP `400` validation rejection.
   - Test `javascript:alert(1)` in `/api/urls/analyze` — verify it is flagged as `high` risk statically and never executed.

---

## 2. Burp Suite Testing Workflow

1. Open **Burp Suite Community/Pro**, go to **Proxy → Intercept**, and open Burp's built-in browser.
2. Browse to `http://localhost:5173` and authenticate two separate test users (**User A** and **User B**).
3. Test **Broken Object Level Authorization (IDOR)**:
   - Capture `GET /api/urls/<USER_A_RECORD_ID>` or `DELETE /api/history/url/<USER_A_RECORD_ID>` in **Repeater**.
   - Replace the `Authorization: Bearer <TOKEN_A>` header with User B's token.
   - **Expected result:** `404 Not Found` (record is strictly isolated to User A).
4. Test **JWT Integrity & Password Change Invalidation**:
   - Tamper with one character of the JWT payload or signature → expect `401 Unauthorized`.
   - Change User A's password via `/api/auth/change-password`, then replay the previous JWT on `/api/auth/me` → expect `401 Unauthorized`.
5. Test **Rate Limiting**:
   - Send 30 rapid login requests in **Intruder** to `/api/auth/login` → expect `429 Too Many Requests` after 25 attempts.
6. Test **Quiz Tampering**:
   - Inspect `GET /api/quiz/questions` response → confirm `correctIndex` and `explanation` are absent.

---

## 3. Wireshark Network Verification

1. Start **Wireshark** and select your loopback adapter (`Adapter for loopback traffic capture` on Windows / `lo` on Linux).
2. Apply display filter:
   ```text
   tcp.port == 5000 || http
   ```
3. In the app, submit a fake external domain such as `http://never-visit-this-test-domain.xyz/login` to the **URL Checker**.
4. Verify in Wireshark that:
   - The only HTTP traffic is between your browser (`localhost:5173`) and the Express API (`localhost:5000`).
   - **Zero outbound DNS queries or TCP/HTTP connections** are generated toward `never-visit-this-test-domain.xyz`.
5. (For production deployment verification) Confirm traffic uses **TLS/HTTPS** (`tls` filter instead of cleartext `http`) so JWTs, credentials, and emails cannot be sniffed in transit.
