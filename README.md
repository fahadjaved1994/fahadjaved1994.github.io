# Fahad Javed — Portfolio

Personal portfolio of Fahad Javed, senior full-stack & AI developer (React, Next.js, Node.js, React Native, AWS, RAG / LLM).

- Domain: https://fahadjaved.is-a.dev (GitHub Pages address: https://fahadjaved1994.github.io)
- Stack: plain HTML, CSS and JavaScript. No dependencies. One small Node script builds the
  case-study and service pages (`node tools/build.js`).
- Hosting: GitHub Pages (free). Contact form: Web3Forms (free plan, 250 messages a month).

## Files

```
index.html               all page content, SEO tags and JSON-LD (Person, Service, FAQ)
assets/css/style.css     styles; site colours are in :root, project colours in .art--<name>
assets/js/main.js        menu, hero slider, service tabs, project filters, reveal, contact form
assets/img/work/         website screenshots (WebP, 1200px wide)
assets/img/apps/         app store screens (WebP)
assets/img/logos/        project logos
assets/img/og-image.png  link preview for WhatsApp / LinkedIn / X (1200x630)
assets/img/mehfil/       Mehfil Invites phone screens (demo designs only, never customer cards)
assets/video/            short Mehfil opening clip (muted, plays when on screen)
tools/site-data.js       text for every case study and service page (edit this)
tools/build.js           builds work/*, services/*, sitemap.xml, llms.txt and the shared footer
work/<slug>/index.html   one case-study page per project (generated, do not edit by hand)
services/<slug>/         one page per service (generated)
sitemap.xml, robots.txt  for Google (sitemap is generated)
llms.txt                 plain-text summary for AI search tools (generated)
thanks.html, 404.html    form fallback page and not-found page
```

## Add a project

Copy one `<article class="work-card">` block inside `#work` in `index.html` and change the
name, text, links and image. The coloured artwork on top is the `.art` block:

- website: `art art--site` with `style="--art-bg:#e2f1fb;--art-ink:#0d4f7a"` and a screenshot in `.art__browser`
- mobile app: `art__phones` with two app screens

`data-cat` drives the filter buttons: `web`, `mobile`, `ai` and/or `product` (your own products).

Then add the project to `projects` in `tools/site-data.js` (same slug as the card's
"Case study" link) and run:

```
node tools/build.js
```

That writes its case-study page, adds it to the sitemap, llms.txt and the work index.

## Contact form

Messages go to fahadjaved1994@gmail.com through https://web3forms.com (account: that Gmail).
The form's `access_key` in index.html is public by design: it can only send mail to that inbox.
If sending fails or takes over 45 s, the form offers the same message by email or WhatsApp.
On localhost the form only shows a preview note and sends nothing.

## Run locally

```
python -m http.server 5507
```

Then open http://127.0.0.1:5507

## Custom domain (is-a.dev)

1. Site must be live at `https://fahadjaved1994.github.io` first.
2. Fork https://github.com/is-a-dev/register and add `domains/fahadjaved.json`:

   ```json
   {
     "owner": {
       "username": "fahadjaved1994"
     },
     "records": {
       "CNAME": "fahadjaved1994.github.io"
     }
   }
   ```

3. Open a pull request using their template, with the live link and a screenshot.
4. After it is merged: this repo → Settings → Pages → Custom domain → `fahadjaved.is-a.dev`,
   then tick **Enforce HTTPS**.

## After the domain works (SEO)

1. Google Search Console → Add property → URL prefix `https://fahadjaved.is-a.dev/`
   → verify with the HTML tag method (paste the meta tag into `<head>` of index.html).
2. Sitemaps → submit `sitemap.xml`. URL inspection → Request indexing.
3. Bing Webmaster Tools → import the site from Search Console (one click), submit the sitemap.
   Bing also feeds ChatGPT search and Copilot.
4. Put the link on Upwork, LinkedIn (Contact info + Featured), GitHub profile and the
   Mehfil Invites footer. Links from your own profiles help Google find the site sooner.
5. Use the same name, photo and title ("Senior Full-Stack & AI Developer") on the site,
   LinkedIn, GitHub and Upwork. Google joins them into one "Fahad Javed" through the
   `sameAs` links in the Person data on the home page.
6. Share each case study once on LinkedIn (one post per project, with the link).
7. Check Search Console after 2–4 weeks: Pages (indexed?), Performance (which searches).

What to expect: a search for your name usually shows your own site near the top within a
few weeks of indexing. Broad searches like "React developer Pakistan" are competitive and
take months; the case-study and service pages are there to win the longer, specific
searches ("Next.js Node.js developer for SaaS", "RAG developer for legal documents").
