# Portfolio security review — 2026-12-05

Scope: static HTML pages, client-side navigation, localized rendering, catalog links, local interview state and GitHub Actions verification. The review does not cover live backend products, third-party sites, historical Git objects or the GitHub hosting platform.

## Changes

- Replaced translation HTML assignment with explicit text nodes and only the existing bare editorial tags (i and br). Arbitrary markup is displayed as text.
- Restricted dynamic demo links to the explicitly approved current Dota Exchange URL and repository slugs to the GitHub owner namespace. Other URLs fail closed. Adding a new approved demo requires updating the policy and test.
- Added identical meta Content Security Policy before resource loading on all current root and case HTML pages. Scripts, styles and connections are limited to same origin; object embedding, base URL changes, form submissions and child frames are disabled. No unsafe-inline or unsafe-eval exceptions. Static JSON-LD remains non-executable metadata.
- Added no-referrer metadata to reduce URL disclosure to destinations. New-tab links are checked for noopener. Public contact information is retained intentionally; this does not remove it from search engines or Git history.
- CI retains contents: read, stops after a bounded timeout, disables persistent checkout credentials, and pins the verified checkout v4.2.2 commit. No additional workflow is introduced.
- Security regression gate checks pages, resource declarations and catalog boundaries. Chromium probes localized markup and dynamic link validation and verifies blocking of an inline script. Existing language, theme, simulations, search and interview checks remain.

## Threat boundaries and remaining work

The attacker model for these controls is unexpected markup or URL data entering static content, inline script injection, unneeded third-party resource loads and accidental CI credential persistence. No externally exploitable XSS was demonstrated in the previous trusted translation data.

GitHub Pages meta CSP cannot enforce frame-ancestors, report-only mode, or HTTP security headers such as HSTS and X-Content-Type-Options. Same-origin CSP is not a path sandbox: other resources on the same origin are not isolated by it. A compromised trusted script or repository can bypass content-based controls. Header-level hardening and frame-ancestors require a hosting layer that supports headers; do not imply that these are already enforced. The repository checks are intentionally narrow regression tests, not a complete HTML sanitizer, secret-history scan or independent penetration test.

Interview free-text remains in page memory; only self-assessment ratings persist in localStorage. Browser extensions, other scripts on the same origin and local device access are outside this guarantee. No external API or analytics was added.

Release verification: use the exact PR head's static and Chromium CI logs; check deployment and actual headers separately after publication. Review public contact fields and repository permissions with the owner before changing them.
