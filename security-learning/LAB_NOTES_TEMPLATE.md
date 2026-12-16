# &lt;Lab / challenge name&gt;

<!--
Copy this file to:
  portswigger/<topic>/<lab-name>.md
  juice-shop/challenges/<challenge-name>.md
  tryhackme/<room-name>.md
Delete any section that does not apply. Keep it short: aim for one screen.
-->

| | |
| --- | --- |
| **Platform** | PortSwigger Web Security Academy / OWASP Juice Shop (local) / TryHackMe |
| **Lab / challenge** | &lt;exact name&gt; · &lt;link&gt; |
| **Topic** | e.g. Access control (IDOR) |
| **Difficulty** | Apprentice / Practitioner / Expert · or ⭐ 1–6 for Juice Shop |
| **OWASP Top 10 (2021)** | e.g. A01 Broken Access Control |
| **CWE** | e.g. CWE-639 Authorization Bypass Through User-Controlled Key |
| **Date** | YYYY-MM-DD |
| **Status** | ✅ Solved / 🟡 Solved with hints / 🔴 Not solved yet |
| **Time spent** | e.g. 45 min |

## 1. Vulnerability

_What is wrong, in one or two sentences, in plain language._

> Example: The account page loads data based on an `id` parameter and never checks that the id belongs to
> the logged-in user, so any user can read other users' data.

## 2. Where to look

_Signs in the application that this vulnerability might exist. This is the part that helps in real testing._

- Feature / page:
- Requests or parameters that looked interesting:
- Clues (error messages, predictable ids, hidden fields, response differences):

## 3. How to test

_The steps that confirmed it, written as a tester would: setup, action, observation. Describe the technique
and the evidence; there is no need to paste a full exploit._

1. Setup (accounts, roles, data):
2. Action:
3. Observation that proves the issue:

**Tools used:** e.g. Burp Suite (Proxy, Repeater), browser DevTools

**What did not work first, and why:**

## 4. How to fix it (developer view)

_The root cause and the correct fix, not a workaround._

- **Root cause:**
- **Fix:**
- **Defence in depth:** (e.g. logging, rate limiting, least privilege)
- **Reference:** OWASP Cheat Sheet / PortSwigger topic page

## 5. QA test case to prevent it

_A regression test that would catch this before release. If it is generic enough, add it to
[QA_SECURITY_CHECKLIST.md](QA_SECURITY_CHECKLIST.md)._

| Field | Value |
| --- | --- |
| **ID** | SEC-&lt;area&gt;-&lt;nn&gt; |
| **Title** | e.g. User cannot view another user's order by changing the order id |
| **Preconditions** | e.g. Two test users, A and B, each with one order |
| **Steps** | 1. Log in as A. 2. Open B's order URL / send the request with B's id |
| **Expected result** | e.g. 403 or 404; no data from B in the response |
| **Priority** | High / Medium / Low |
| **Automatable?** | Yes: API test / UI test · No: manual |

## 6. Key takeaway

_One sentence for the progress table in the README._

---

**Before committing this note:**

- [ ] It is about a practice platform (PortSwigger, Juice Shop, TryHackMe) only
- [ ] It contains no details of any real company's systems or undisclosed vulnerabilities
- [ ] It contains no real credentials, tokens or personal data
