# PAFDS small-project page

Prepared December 2, 2026. This addition turns the public service offer into three scoped project paths and gives visitors a useful, browser-local project brief.

## Included files

- `business-projects.html`: service descriptions, readiness checklist, time-value estimate and project brief controls.
- `business-projects.css`: responsive presentation and accessible focus states.
- `business-projects.js`: local calculations, checklist summary, text export, clipboard copy and deliberate email-draft preparation.
- `index.html` and `sitemap.xml`: small links from the existing portfolio source to the new page.

The service page contains no account sign-in, payment processing, analytics library or automated inquiry submission. Values entered in the planner stay in the current browser page unless the visitor chooses to copy, download or share them. Normal hosting access logs are separate from the page's behavior. Email actions prepare a draft; the visitor still reviews and sends it. The existing PAFDS contact form remains available at `https://pafds.tech/#contact`.

## Production installation

The connected portfolio repository is not a verified deployment path for the current custom-domain host. A commit or merge here must not be described as a production deployment.

1. Identify the authoritative source and active document root for the intended domain. Preserve any newer production content and the existing contact backend.
2. Back up existing files with these three names, if any. Copy only the three `business-projects` files together into that document root. Do not replace the active PAFDS homepage with the older portfolio `index.html` from this repository.
3. Add a navigation or service-section link to the active homepage:

   ```html
   <a href="/business-projects.html">Plan a small IT project</a>
   ```

4. Set the page's canonical URL, if used, and add the new page to the active domain's sitemap. The proposed portfolio sitemap entry applies only when this repository is actually deployed to LukeLavender.com.
5. Check the page on desktop and mobile, exercise the readiness checklist and calculator, and verify that the exported brief matches the visible result. Check the email address and the existing contact link. Verify actual inquiry delivery separately before relying on it as the only contact route.
6. Confirm the live URL contains the intended new content, not merely HTTP 200. Keep the previous files available for rollback.

No DNS change, new subscription, checkout account, service booking or customer commitment is required by this static addition. Scope, price and scheduling remain subject to a written project quote.

## Preview

A separate owner-only Sites preview is used for review. Its deployment preserves private access and uses `noindex,nofollow`. It is not the public PAFDS production website.

## Boundaries for future changes

Keep the business contact verified. Do not publish residential addresses, active-certification claims, guaranteed response times, client testimonials, unverified partner designations, or another business's payment account. Use synthetic or approved, redacted data in demonstrations. Review generated technical work before it is used in a customer environment.
