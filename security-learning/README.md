# Security Learning Log

My log of hands-on web security practice, written from a QA engineer's point of view: how a vulnerability
shows up, how to test for it, how developers fix it, and which regression test stops it coming back.

| | |
| --- | --- |
| [LAB_NOTES_TEMPLATE.md](LAB_NOTES_TEMPLATE.md) | Template for every lab or challenge note |
| [QA_SECURITY_CHECKLIST.md](QA_SECURITY_CHECKLIST.md) | Security test cases a QA engineer can add to regular regression testing |
| [portswigger/](portswigger/) | Notes for PortSwigger Web Security Academy labs |
| [juice-shop/](juice-shop/) | OWASP Juice Shop challenge notes and how to run it locally |
| [tryhackme/](tryhackme/) | TryHackMe room notes |

## Rules for this log

1. **Practice platforms only:** PortSwigger Web Security Academy, OWASP Juice Shop (run locally) and TryHackMe.
2. **Never** include details of real or undisclosed vulnerabilities in any real company's systems, including
   employers, clients or bug bounty targets. If I find something real, it goes through that organisation's
   responsible disclosure process, not into this repository.
3. **Only test what I am authorised to test.** The techniques here are for labs, my own local apps and test
   environments where I have written permission.
4. Notes focus on **understanding, testing and prevention**, not on ready-to-use attack tooling.

## PortSwigger Web Security Academy — progress

Lab totals were taken from the [All labs](https://portswigger.net/web-security/all-labs) page on
**2026-12-16** (32 topics, 278 labs). PortSwigger adds labs over time, so totals may grow.
**A / P / E** = Apprentice / Practitioner / Expert labs in the topic.

**Progress: 0 / 278 labs (0%)** · Last updated: 2026-12-16

### Core topics (start here: most relevant to everyday QA)

| Topic | Labs done / total | A / P / E | Key takeaway |
| --- | :---: | :---: | --- |
| Access control & IDOR | 0 / 13 | 9 / 4 / 0 | |
| Authentication | 0 / 14 | 3 / 9 / 2 | |
| SQL injection | 0 / 18 | 2 / 16 / 0 | |
| Cross-site scripting (XSS) | 0 / 30 | 9 / 16 / 5 | |
| Cross-site request forgery (CSRF) | 0 / 11 | 1 / 10 / 0 | |
| Server-side request forgery (SSRF) | 0 / 7 | 2 / 3 / 2 | |
| Information disclosure | 0 / 5 | 4 / 1 / 0 | |
| Business logic vulnerabilities | 0 / 12 | 4 / 7 / 1 | |
| File upload vulnerabilities | 0 / 7 | 2 / 4 / 1 | |
| API testing | 0 / 5 | 1 / 3 / 1 | |
| Path traversal | 0 / 6 | 1 / 5 / 0 | |
| OS command injection | 0 / 5 | 1 / 4 / 0 | |
| Clickjacking | 0 / 5 | 3 / 2 / 0 | |
| CORS | 0 / 3 | 2 / 0 / 1 | |

### Further topics

| Topic | Labs done / total | A / P / E | Key takeaway |
| --- | :---: | :---: | --- |
| JWT | 0 / 8 | 2 / 4 / 2 | |
| OAuth authentication | 0 / 6 | 1 / 4 / 1 | |
| GraphQL API vulnerabilities | 0 / 5 | 1 / 4 / 0 | |
| NoSQL injection | 0 / 4 | 2 / 2 / 0 | |
| XML external entity (XXE) injection | 0 / 9 | 2 / 6 / 1 | |
| Server-side template injection | 0 / 7 | 0 / 5 / 2 | |
| DOM-based vulnerabilities | 0 / 7 | 0 / 5 / 2 | |
| WebSockets | 0 / 2 | 1 / 1 / 0 | |
| Race conditions | 0 / 6 | 1 / 4 / 1 | |
| HTTP Host header attacks | 0 / 7 | 2 / 4 / 1 | |
| Insecure deserialization | 0 / 10 | 1 / 6 / 3 | |
| Prototype pollution | 0 / 10 | 0 / 9 / 1 | |
| Web cache poisoning | 0 / 13 | 0 / 9 / 4 | |
| Web cache deception | 0 / 5 | 1 / 3 / 1 | |
| HTTP request smuggling | 0 / 22 | 0 / 15 / 7 | |
| Web LLM attacks | 0 / 8 | 3 / 4 / 1 | |
| MCP server vulnerabilities | 0 / 6 | 3 / 2 / 1 | |
| Essential skills | 0 / 2 | 0 / 2 / 0 | |

**How to update:** after each lab, add a note in `portswigger/<topic>/` using the
[template](LAB_NOTES_TEMPLATE.md), increase the count above, and write the key takeaway in one sentence,
focused on what a tester should look for (e.g. *"Check every object ID in a URL or request body with
a second user's session"*).

## OWASP Juice Shop — progress

See [juice-shop/README.md](juice-shop/README.md) for setup and the challenge log.

**Challenges solved: 0** · Last updated: 2026-12-16

## TryHackMe — progress

| Room | Status | Key takeaway | Notes |
| --- | --- | --- | --- |
| _(none yet)_ | | | |

## How this connects to my QA work

Every lab note ends with a **QA test case to prevent it**. The useful ones become part of the
[QA-to-Security checklist](QA_SECURITY_CHECKLIST.md), which is designed to be added to normal regression
testing without needing a separate security team for every release.

[← Back to portfolio](../README.md)
