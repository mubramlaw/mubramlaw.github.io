# Mubram Advocates & Legal Consultants: website

Plain HTML, one stylesheet (`assets/css/style.css`) and one small script (`assets/js/site.js`, mobile menu and contact form only). No frameworks, no build step, no cookies, no tracking. Arabic is in `/ar/`, English in `/en/`, and the root `index.html` only sends visitors straight to the Arabic home page (`/ar/`); there is no language choice page. Every page has a language switch in its header.

Pages marked `<!-- DRAFT: review -->` at the top (the six practice-area pages and the privacy notice, in both languages) contain draft text for the firm to check. The marker is an HTML comment and is not shown on the page.

**Revision 2 (December 2026):** the whole site speaks as the firm ("we", "the firm", "our team" / «نحن»، «المكتب»، «فريق المكتب»). All Arabic text was rewritten natively and all English text was rewritten to match. The design was rebuilt as a quiet editorial layout (12-column grid on desktop, hairline dividers, numbered practice-area list, four-step "How we work").

**Final pass (17 December 2026):** the contact form now sends the enquiry directly to info@mubramlaw.com through the form service **Web3Forms** (no account login needed on the site; the access key is in the form). It asks for name, email, telephone, nature of the matter, an optional message and an unticked consent box. Without JavaScript the form still posts normally. The old "prepare message / copy / Gmail / Outlook" mechanism is gone; the Call, WhatsApp and Email buttons remain. The privacy notice describes Web3Forms and is dated 17 December 2026. Every visible `[[placeholder]]` was removed (see "To add later" below). The header logo is larger (48px high on phones, 56px on desktop), the home page shows the logo beside the headline on desktop, and Arabic headlines carry no diacritics except in the name مُبرَم. The article-template byline now names the firm instead of a person.

**Removed in revision 2:** the language choice page (the root now redirects to `/ar/`, and every `x-default` points to the Arabic page); the personal name and the Bar number from every page, meta tag and structured data (in the final pass it was also removed from the article-template byline and from the source-code comments); every use of «محامية» / "the advocate" / "I"; the photo slot and the `[[professional photo]]` and `[[Education and qualifications…]]` placeholders; the personal profile on the About page (it is now an About-the-firm page).

The HTML is produced by `_tools/gen.py` (outside this folder); you may edit the HTML files directly instead. (If you edit the HTML by hand, do not run `gen.py` again, or your edits will be overwritten.)

## 1. Placeholders still in the files

No placeholder is visible on any published page. Only these remain:

| Placeholder | File(s) |
|---|---|
| `[[github username]]` | this README only (DNS step below) |
| Article fields: `[[Article title]]`, `[[Article summary…]]`, `[[Related practice area]]`, `[[Publication date]]`, `[[Last reviewed date]]`, `[[YYYY-MM-DD]]`, `[[YYYY-MM-DD last reviewed]]`, `[[n]]`, `[[Article introduction]]`, `[[Section heading]]`, `[[Article text]]` | ar/insights/article-template.html, en/insights/article-template.html (hidden, not linked; fill these in a copy, not in the template) |

## To add later

These items were removed from the pages until the information exists. Add each one in **both** `ar/` and `en/`.

| Item | Exactly where to add it |
|---|---|
| Office address | 1) `contact.html`, section "Telephone and email": after the row `<div><dt>City</dt>…</div>` (Arabic: `المدينة`) add `<div><dt>Address</dt><dd>THE ADDRESS</dd></div>` (Arabic: `<dt>العنوان</dt>`). 2) `legal-notice.html`: the row "Address" / «العنوان» now says only "Amman, Jordan"; add the street before it. 3) Structured data in `index.html` and `contact.html` (the `<script type="application/ld+json">` block in the head): inside `"address": {…}` add `"streetAddress": "THE ADDRESS",` before `"addressLocality"`. |
| Office hours | `contact.html`, same list, after the address row: `<div><dt>Office hours</dt><dd>…</dd></div>` (Arabic: `<dt>ساعات العمل</dt>`). |
| Google Maps link | `contact.html`, same list, after the hours row: `<div><dt>Map</dt><dd><a href="MAPS LINK">Open in Google Maps</a></dd></div>` (Arabic: `<dt>الخريطة</dt>` … `الفتح في خرائط Google`). |
| Reply time ("We reply within one working day.") | `contact.html`, top of the page, inside `<div class="c-full head-contact">`, directly after the three buttons (`</div>` of `class="actions"`): `<p class="note">We reply within one working day.</p>` (Arabic: `نردّ على الاستفسارات خلال يوم عمل واحد.`). Add only if the firm commits to it. |
| About text | `about.html`, section "Who we are" / «من نحن»: a new `<p>…</p>` after the second paragraph inside `<div class="c-body prose">`. |
| LinkedIn and Google Business Profile links | Structured data in `index.html` and `contact.html`: after `"knowsLanguage": ["ar", "en"]` add a comma, then `"sameAs": ["LINKEDIN URL", "GOOGLE BUSINESS PROFILE URL"]` (keep the JSON valid: commas between items, none after the last). |

The footer now reads simply "© 2026" followed by the firm name on every page; change the year there when needed.

## 2. How to add an article

Copy `ar/insights/article-template.html` (and the English one) to a new name such as `my-article.html` in the same folder, fill in every `[[...]]` and update the file name in the canonical, hreflang, og:url and mainEntityOfPage lines and delete the `noindex` line, then add one `<li>` line to `insights.html` and to the “Latest insights” list in `index.html` (examples are in comments there; the home section appears automatically once the list has an item), remove the `noindex` line from `insights.html`, un-comment the Insights menu item on every page, and add the new pages to `sitemap.xml`.

## 3. Publishing on mubramlaw.com without breaking email

Your email (Namecheap Private Email) must keep working. Follow the steps in order, one action per step.

**A. Put the site on GitHub Pages**

1. Go to github.com and create a free account.
2. Click “+” (top right) > “New repository”.
3. Name it (for example `mubram-website`), choose **Public**, click “Create repository”.
4. Click “uploading an existing file”.
5. Open the `mubram-website` folder on your computer, select **everything inside it** (not the folder itself) and drag it into the browser window. The file `index.html` must end up at the top level of the repository, next to `CNAME`.
6. Click “Commit changes”.
7. Check that the file `CNAME` is in the list and contains exactly: `mubramlaw.com`
8. Open **Settings** > **Pages**.
9. Under “Build and deployment”, choose “Deploy from a branch”, branch **main**, folder **/ (root)**, click “Save”.
10. Under “Custom domain”, type `mubramlaw.com` and click “Save”.

**B. Namecheap: what NOT to touch**

11. Log in to Namecheap > **Domain List** > `mubramlaw.com` > **Manage**.
12. Do **not** change **Nameservers**. They must stay on “Namecheap BasicDNS”.
13. Do **not** change **Mail Settings**. It must stay on “Private Email”.

**C. Namecheap: DNS records**

14. Open the **Advanced DNS** tab.
15. **Take a screenshot of the whole Advanced DNS page and keep it.** This is your backup.
16. In **Host Records** only: if there is a CNAME record `www` → `parkingpage.namecheap.com`, delete it (bin icon).
17. If there is a “URL Redirect Record” for host `@`, delete it.
18. Never delete or edit any **MX** record, any **TXT** record (SPF, DKIM, DMARC), or any mail-related **CNAME** (such as `autoconfig`, `autodiscover`, `mail`).
19. Click “Add new record” > **A Record**, Host `@`, Value `185.199.108.153`, save (tick).
20. Add **A Record**, Host `@`, Value `185.199.109.153`, save.
21. Add **A Record**, Host `@`, Value `185.199.110.153`, save.
22. Add **A Record**, Host `@`, Value `185.199.111.153`, save.
23. Add **CNAME Record**, Host `www`, Value `[[github username]].github.io` (your GitHub user name), save.
24. Compare the page with your screenshot: all MX, TXT and mail records must still be there, unchanged.

**D. Secure connection (HTTPS)**

25. Wait for DNS to update. This can take a few hours.
26. In GitHub > Settings > Pages, tick **Enforce HTTPS**. The option can take up to a day to appear; come back later if it is greyed out.
27. Open https://mubramlaw.com and https://www.mubramlaw.com and check that both show the site.

**E. Check email**

28. Send a test email from another address (for example a Gmail account) to info@mubramlaw.com and check it arrives.
29. Reply from info@mubramlaw.com and check the reply arrives.

**F. Google**

30. Go to search.google.com/search-console and click “Add property”.
31. Choose **Domain**, type `mubramlaw.com`, click “Continue”. Google shows a TXT record; copy it.
32. In Namecheap > Advanced DNS > Host Records, click “Add new record” > **TXT Record**, Host `@`, Value = the text from Google, save. (Adding a new TXT record does not affect email. Do not edit the existing SPF TXT record.)
33. Back in Search Console click “Verify”. If it fails, wait an hour and try again.
34. In Search Console open **Sitemaps**, enter `sitemap.xml`, click “Submit”.
35. Once the office address is real, go to business.google.com and create a Google Business Profile with the real office name only: “Mubram Advocates & Legal Consultants”.
36. Choose the most specific category (for example “Law firm” or “Lawyer”).
37. Add the website link `https://mubramlaw.com/`.
38. When the profile is live, add its link (and your LinkedIn link) to `index.html` and `contact.html` (both languages) as described in "To add later", and upload the changed files.
39. Send one test enquiry through the contact form on the live site and check it arrives at info@mubramlaw.com. (The first Web3Forms message may land in spam; mark it "not spam".)

## Notes

- Logo: `assets/img/logo-*` are proportional scales of `logo.png` only. The square favicons are the whole logo scaled down with its own white background extended to a square; nothing is cropped or recoloured. `assets/img/favicon-512.png` can be used as the Google Business Profile logo.
- Fonts: Amiri and Caladea from the official Google Fonts files (SIL Open Font Licence, see `assets/fonts/OFL-*.txt`), converted to WOFF2 with all Arabic letters and shaping features kept.
- Insights pages and the article template are `noindex` and are not in `sitemap.xml` until the first article is published. The 404 pages are also excluded.
- To update a page later: edit the HTML file in GitHub (pencil icon) or upload the new version; the site updates within a few minutes.
