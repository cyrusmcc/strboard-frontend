# Online safety risk assessment

Strboard is a user-to-user service reachable from the UK, so the Online Safety Act applies. Ofcom
expects a small, low-risk service to keep a written risk assessment, clear terms, a way to report
content backed by a complaints process, quick removal of illegal content, and a named person
responsible ([Ofcom guidance for small services](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/helping-small-services-navigate-the-online-safety-act)).
This document is that assessment. Review it before launch and whenever a feature changes what people
can post.

**Responsible person:** Cyrus, dev@cyrusmcc.com
**Last reviewed:** not yet (fill in at launch)

## What people can do

Post anonymous text (8 to 1000 characters), reply to a star, and report a star. No accounts, no
images, no links shown (a star with a link is held), no direct messages, no profiles, no search.

## Risks and controls

| Risk | Likelihood | Controls |
|---|---|---|
| Harassment or hate in a star | Medium | Word list and safety screen hold matches; reports (3 distinct reporters hold a star); review page; terms forbid it |
| Personal information about someone (doxxing) | Medium | Email, phone, handle and link patterns are held; reports; removal on request by email |
| Spam and bots | High without controls | Proof of work, per-sender rate limits, links held, text only |
| Grooming or contact with children | Low | No direct messages, profiles or contact details shown; contact details are held; 13+ terms |
| Illegal images (CSAM) | None | Text only; no uploads of any kind |
| Self-harm content | Low to medium | Reports and review; see open item |

## Open items

- Add a short support line (for example a crisis line link) on stars removed for self-harm content.
- Decide a target time for reviewing held stars (suggest within 48 hours).
