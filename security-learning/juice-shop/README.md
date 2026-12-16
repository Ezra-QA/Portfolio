# OWASP Juice Shop — Challenge Notes

[OWASP Juice Shop](https://owasp.org/www-project-juice-shop/) is a deliberately insecure web shop for
security training. It contains challenges across the OWASP Top 10 and more, rated from ⭐ to ⭐⭐⭐⭐⭐⭐.

## Run it locally with Docker

> ⚠️ Juice Shop is **intentionally vulnerable**. Run it only on your own machine, bound to `localhost`, and
> never expose it to a network or the internet.

1. Install [Docker Desktop](https://docs.docker.com/get-docker/) and start it.
2. Pull and run the image, bound to localhost only:

   ```bash
   docker pull bkimminich/juice-shop
   docker run --rm -p 127.0.0.1:3000:3000 --name juice-shop bkimminich/juice-shop
   ```

3. Open http://localhost:3000.
4. Stop it with `Ctrl+C` (or `docker stop juice-shop`). `--rm` deletes the container, which **resets all
   progress**. To keep progress between sessions, use the in-app option to save it, or leave out `--rm` and
   restart the same container with `docker start -a juice-shop`.

**Tip:** finding the Score Board is itself the first challenge. It shows every challenge, its difficulty
and whether you have solved it.

**Useful tools:** browser DevTools (Network, Application, Console) and an intercepting proxy such as
Burp Suite Community or OWASP ZAP, pointed at `localhost:3000`.

## How to take notes

1. Copy [`../LAB_NOTES_TEMPLATE.md`](../LAB_NOTES_TEMPLATE.md) to `challenges/<challenge-name>.md`.
2. Focus on **where to look, how to test, how to fix and the QA test case**. Keep step-by-step solutions
   short, because the value of Juice Shop is in figuring things out.
3. Add a row to the log below and update the count in the [main README](../README.md).

## Challenge log

**Solved: 0** · Juice Shop version: _&lt;fill in from the About page or `docker image inspect`&gt;_

| # | Challenge | Category | Difficulty | Date | Note | QA test case added? |
| ---: | --- | --- | :---: | --- | --- | :---: |
| | _(none yet)_ | | | | | |

### Suggested path for a QA engineer

Start with challenges that match everyday functional testing, then move to more technical ones:

1. ⭐ challenges in any category, to learn the app
2. **Improper Input Validation** and **Broken Access Control**, the closest to regular negative testing
3. **Broken Authentication** and **Sensitive Data Exposure**
4. **Injection** and **XSS**
5. Higher-star challenges in the categories above

[← Back to security log](../README.md)
