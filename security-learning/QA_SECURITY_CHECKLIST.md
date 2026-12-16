# QA-to-Security Checklist

Security test cases a QA engineer can add to **regular regression testing**. They need no special tools
beyond browser DevTools, an API client and, for some checks, an intercepting proxy (Burp Suite Community or
OWASP ZAP).

> **Scope and permission.** Run these only against applications and environments you are authorised to test,
> normally your own team's test or staging environment. This checklist does not replace a penetration test;
> it catches common regressions early and cheaply.

**Columns:** **Auto?** = good candidate for automation (API/UI test) · **Pri** = suggested priority
(H/M/L) · **OWASP** = OWASP Top 10 (2021) category.

## How to use it

1. Pick the sections that apply to the feature being released (e.g. a new API endpoint → sections 2, 3, 9).
2. Turn checks into test cases in your normal test management tool, tagged `security`.
3. Automate the ones marked **Auto?**. Access control and input validation tests fit naturally into an
   existing API suite (see `/api-testing` in this portfolio).
4. Set up test data once: at least **two users of the same role** (User A, User B) and **one user per role**
   (e.g. customer, admin).

---

## 1. Authentication

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-AUTH-01 | Login errors do not reveal which field was wrong | Log in with an unknown user, then a known user with a wrong password | Same generic message for both (e.g. "Invalid username or password") | M | ✅ | A07 |
| SEC-AUTH-02 | Brute force is limited | Submit 10+ wrong passwords for one account | Lockout, delay or CAPTCHA after a set number of attempts | H | ✅ | A07 |
| SEC-AUTH-03 | Password policy is enforced server-side | Send a weak password straight to the API (bypassing UI checks) | Rejected by the server | M | ✅ | A07 |
| SEC-AUTH-04 | Password reset does not reveal accounts | Request a reset for existing and non-existing emails | Same response for both | M | ✅ | A07 |
| SEC-AUTH-05 | Reset links are single-use and expire | Use a reset link twice; use one after the expiry time | Second use and expired links are rejected | H | ⚠️ | A07 |
| SEC-AUTH-06 | Credentials are never sent in the URL | Watch the Network tab during login and reset | Credentials only in the POST body, over HTTPS | H | ✅ | A02 |

## 2. Session management

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-SES-01 | Logout invalidates the session on the server | Copy the session cookie/token, log out, replay a request with it | 401 / redirect to login | H | ✅ | A07 |
| SEC-SES-02 | Session expires after inactivity | Stay idle past the agreed timeout, then act | Asked to log in again | M | ⚠️ | A07 |
| SEC-SES-03 | Session id changes after login | Note the session cookie before and after login | Value changes (prevents session fixation) | M | ✅ | A07 |
| SEC-SES-04 | Session cookies have secure flags | DevTools → Application → Cookies | `HttpOnly`, `Secure` and `SameSite=Lax` or `Strict` | H | ✅ | A05 |
| SEC-SES-05 | Back button after logout shows no private data | Log out, press Back | Login page or no sensitive content (cache headers set) | M | ✅ | A04 |

## 3. Access control and IDOR

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-AC-01 | Users cannot read other users' objects (IDOR) | As User A, request User B's resource by changing the id in the URL or body (orders, invoices, profiles, files) | 403 or 404; no B data in the response | H | ✅ | A01 |
| SEC-AC-02 | Users cannot change or delete other users' objects | As User A, send PUT/PATCH/DELETE for User B's resource | 403 or 404; B's data unchanged | H | ✅ | A01 |
| SEC-AC-03 | Admin pages and APIs are blocked for normal users | As a customer, open admin URLs and call admin endpoints directly | 403; nothing shown or changed | H | ✅ | A01 |
| SEC-AC-04 | Hidden UI is not the only protection | Find actions hidden for this role (DevTools, API docs) and call them directly | Rejected by the server | H | ✅ | A01 |
| SEC-AC-05 | Role cannot be changed by the user | Add or edit fields like `role`, `isAdmin`, `userId` in a profile update request | Extra fields ignored or rejected | H | ✅ | A01 |
| SEC-AC-06 | Protected pages need login | Open internal URLs in a private window | Redirect to login | H | ✅ | A01 |
| SEC-AC-07 | IDs do not leak business data | Check whether ids are sequential and guessable | Non-guessable ids, or full access checks (SEC-AC-01) | L | ❌ | A01 |

## 4. Input validation and injection

Use harmless test strings: the goal is to see whether input is handled safely, not to cause damage.

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-INP-01 | User input is displayed as text, not run as HTML/JS | Enter `<b>bold</b>` and `"><i>x</i>` in every field that is shown back (name, comment, search) | Shown literally; no formatting applied, no script runs | H | ✅ | A03 |
| SEC-INP-02 | Search and filters handle special characters | Search for `'`, `"`, `;`, `--`, `%`, `\` | Normal "no results" or results; no 500 error and no database error text | H | ✅ | A03 |
| SEC-INP-03 | Server validates type, length and range | Send wrong types, very long strings, negative numbers, and missing fields to the API | 400 with a clear message; never 500 | M | ✅ | A04 |
| SEC-INP-04 | Prices, quantities and totals cannot be set by the client | Change price, discount or quantity values in the request | Server recalculates; tampered values are ignored | H | ✅ | A04 |
| SEC-INP-05 | Redirect parameters only allow own domain | Change `?returnUrl=` / `?next=` to an external site | Redirect blocked or limited to allowed paths | M | ✅ | A01 |
| SEC-INP-06 | Rich text is sanitised | If HTML/Markdown input is allowed, try a link with `javascript:` | Dangerous links and attributes removed | M | ✅ | A03 |

## 5. File upload

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-UPL-01 | Only allowed file types are accepted | Upload a `.html`, `.svg` and `.exe`, and a `.txt` renamed to `.jpg` | Rejected based on content, not just extension | H | ✅ | A04 |
| SEC-UPL-02 | File size is limited | Upload a file above the stated limit | Clear error; no server error | M | ✅ | A04 |
| SEC-UPL-03 | Uploaded files are not run or shown inline from the app domain | Upload an allowed file and open its URL | Served as a download or from a separate domain, with the correct `Content-Type` | M | ⚠️ | A05 |
| SEC-UPL-04 | Other users cannot access private uploads | Open User B's file URL as User A or logged out | 403 / 404 | H | ✅ | A01 |

## 6. CSRF and browser protections

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-CSRF-01 | State-changing requests need a CSRF token or SameSite cookies | Replay a POST (e.g. change email) without the token, or check cookie `SameSite` | Rejected without a valid token, or cookies are `SameSite=Lax/Strict` | H | ⚠️ | A01 |
| SEC-CSRF-02 | GET requests never change data | Review actions triggered by links | Changes only via POST/PUT/PATCH/DELETE | M | ❌ | A04 |
| SEC-HDR-01 | Security headers are present | Check response headers on main pages | `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `frame-ancestors` or `X-Frame-Options` | M | ✅ | A05 |
| SEC-HDR-02 | CORS does not allow any origin with credentials | Send a request with `Origin: https://example.org` | No `Access-Control-Allow-Origin` echo of untrusted origins with `Allow-Credentials: true` | M | ✅ | A05 |

## 7. Error handling and information disclosure

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-ERR-01 | Errors do not show stack traces or internals | Trigger errors (bad input, unknown URLs, wrong methods) | Generic message; no stack trace, SQL, file paths or framework versions | H | ✅ | A05 |
| SEC-ERR-02 | API responses do not include extra sensitive fields | Compare API responses with what the UI shows | No password hashes, tokens, internal ids or other users' data | H | ✅ | A01 |
| SEC-ERR-03 | No debug pages or files are public | Try `/.env`, `/.git/`, `/debug`, `/swagger`, `/actuator` (as relevant) | 404 or protected | M | ✅ | A05 |
| SEC-ERR-04 | No sensitive data in client storage or logs | DevTools → Application (localStorage, sessionStorage) and Console | No passwords, full card numbers or long-lived tokens | M | ⚠️ | A02 |

## 8. Business logic

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-BL-01 | Workflow steps cannot be skipped | Jump straight to a later step's URL or API (e.g. confirm order without payment) | Blocked or sent back to the correct step | H | ✅ | A04 |
| SEC-BL-02 | Limits hold under repeated or parallel requests | Apply a single-use coupon twice, or send the same request quickly in parallel | Applied once only | H | ⚠️ | A04 |
| SEC-BL-03 | Negative and zero values are rejected where they make no sense | Quantity `-1`, amount `0`, transfer to yourself | Rejected with a clear message | H | ✅ | A04 |

## 9. APIs

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-API-01 | Every endpoint requires auth unless public by design | Call each endpoint without a token, with an expired token and with an invalid token | 401 for all three | H | ✅ | A07 |
| SEC-API-02 | Unused HTTP methods are rejected | Send PUT/DELETE/PATCH to read-only endpoints | 405 | M | ✅ | A05 |
| SEC-API-03 | Rate limiting on expensive or sensitive endpoints | Send a burst of requests to login, search and export endpoints (in a test environment) | 429 after the agreed limit | M | ✅ | A04 |
| SEC-API-04 | List endpoints are paginated and capped | Request `?limit=100000` | Capped page size | L | ✅ | A04 |

## 10. Transport and dependencies

| ID | Check | How to test | Expected | Pri | Auto? | OWASP |
| --- | --- | --- | --- | :---: | :---: | --- |
| SEC-TLS-01 | HTTPS everywhere | Open the `http://` version of pages and APIs | Redirect to HTTPS; HSTS header present | H | ✅ | A02 |
| SEC-DEP-01 | Known-vulnerable dependencies are flagged | Check CI for `npm audit` / Dependabot / SCA results | No unreviewed High or Critical findings at release | M | ✅ | A06 |

---

## Release sign-off: minimum security set

If time is short, run at least these before signing off a release:

- **SEC-AC-01, SEC-AC-02, SEC-AC-03**: access control (the most common serious issue in web apps)
- **SEC-SES-01, SEC-SES-04**: session handling
- **SEC-INP-01, SEC-INP-04**: output encoding and client-controlled prices
- **SEC-ERR-01, SEC-ERR-02**: no data leaks in errors or API responses
- **SEC-API-01**: authentication on every endpoint

## References

- [OWASP Top 10 (2021)](https://owasp.org/Top10/)
- [OWASP Web Security Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security)

[← Back to security log](README.md)
