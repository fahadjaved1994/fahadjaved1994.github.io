// Builds the case-study pages, service pages, work index, sitemap.xml and llms.txt
// from tools/site-data.js, and refreshes the shared footer in index.html.
// Run from the portfolio folder:  node tools/build.js
"use strict";
const fs = require("fs");
const path = require("path");
const { SITE, projects, services } = require("./site-data");

const ROOT = path.join(__dirname, "..");
const TODAY = new Date().toISOString().slice(0, 10);
const UPWORK = "https://www.upwork.com/freelancers/~01bd0ed2c5cd6a64ed";
const LINKEDIN = "https://www.linkedin.com/in/fahadjaved94";
const GITHUB = "https://github.com/fahadjaved1994";
const WHATSAPP = "https://wa.me/923344333222?text=Hi%20Fahad%2C%20I%20found%20your%20portfolio%20and%20want%20to%20discuss%20a%20project.";
const PERSON_ID = SITE + "/#person";

const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (u) => (u.startsWith("http") ? u : SITE + "/" + u.replace(/^\//, ""));
const ext = (u) => u.startsWith("http");
const linkAttrs = (u) => (ext(u) ? ' target="_blank" rel="noopener"' : "");
const themeStyle = (t) => `--base:${t.base};--glow:${t.glow};--glow2:${t.glow2 || t.glow}`;
const flatStack = (p) => [...new Set(Object.values(p.stack).flat())];

/* ---------------- shared pieces ---------------- */

function head({ title, description, url, image, imageAlt, type = "website", jsonld }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="Fahad Javed">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="#111111">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="Fahad Javed">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:alt" content="${esc(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/style.css">
  <script>document.documentElement.classList.add("js");</script>
  <script type="application/ld+json">
${JSON.stringify({ "@context": "https://schema.org", "@graph": jsonld }, null, 2)}
  </script>
</head>`;
}

function header() {
  return `  <a class="skip" href="#main">Skip to content</a>
  <header class="header" id="top">
    <div class="container container--wide header__inner">
      <a class="logo" href="/" aria-label="Fahad Javed, home">
        <span class="logo__mark" aria-hidden="true">FJ</span>
        <span class="logo__text">Fahad Javed</span>
      </a>
      <nav class="pillnav" id="pillnav" aria-label="Main">
        <a href="/work/">Work</a>
        <a href="/#services">Services</a>
        <a href="/#ai">AI</a>
        <a href="/#about">About</a>
        <a href="/#faq">FAQ</a>
        <a href="/#contact" class="pillnav__cta-mobile">Start a project</a>
      </nav>
      <a class="btn btn--dark btn--icon header__cta" href="/#contact"><span class="btn__circle" aria-hidden="true"><svg class="bi bi--rocket" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg></span>Start a project</a>
      <button class="menu-btn" id="menu-btn" aria-expanded="false" aria-controls="pillnav" aria-label="Open menu"><span></span><span></span></button>
    </div>
  </header>`;
}

// The footer is shared by every page, including index.html (see refreshHomeFooter).
const FOOTER_CASES = ["ai-legal-tech-platform", "mehfil-invites", "nimble", "homematchx", "gulf-workers", "tryme-now"];
const ICONS = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3.5 4.5h17A1.5 1.5 0 0 1 22 6v12a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 18V6a1.5 1.5 0 0 1 1.5-1.5zm.5 3V17.5h16V7.5l-7.4 5a1 1 0 0 1-1.2 0L4 7.5zm1.6-1L12 10.8l6.4-4.3H5.6z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3z"/></svg>',
  work: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M9 3.5h6A2.5 2.5 0 0 1 17.5 6v1H20a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2.5V6A2.5 2.5 0 0 1 9 3.5zm0 2a.5.5 0 0 0-.5.5v1h7V6a.5.5 0 0 0-.5-.5H9zM4 9v3.6c2.4 1 5.1 1.5 8 1.5s5.6-.5 8-1.5V9H4zm16 5.7c-2.5.9-5.2 1.4-8 1.4s-5.5-.5-8-1.4v3.8h16v-3.8z"/></svg>',
  in: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.4 3.5a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2zM3.6 9h3.6v11.5H3.6V9zm5.9 0H13v1.6h.05c.5-.9 1.7-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.6v6.2h-3.6v-5.5c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.6H9.5V9z"/></svg>',
  gh: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>',
};

function footerInner() {
  return `
    <div class="footer__glow" aria-hidden="true"></div>
    <div class="container footer__reach">
      <div class="footer__intro">
        <p class="footer__avail"><span class="dot dot--live" aria-hidden="true"></span>Available for new projects</p>
        <p class="footer__head">Have an idea? Let's build it together.</p>
        <p class="footer__sub">Tell me about your product and I'll reply within 24 hours with next steps.</p>
      </div>
      <div class="footer__cards">
        <a class="fcard" href="mailto:fahadjaved1994@gmail.com"><span class="fcard__icon">${ICONS.mail}</span><span><small>Email</small><b>fahadjaved1994@gmail.com</b></span><i aria-hidden="true">↗</i></a>
        <a class="fcard" href="${WHATSAPP}" target="_blank" rel="noopener"><span class="fcard__icon fcard__icon--wa">${ICONS.wa}</span><span><small>WhatsApp</small><b>+92 334 4333222</b></span><i aria-hidden="true">↗</i></a>
        <a class="fcard" href="${UPWORK}" target="_blank" rel="noopener"><span class="fcard__icon fcard__icon--up">${ICONS.work}</span><span><small>Upwork</small><b>$10K+ earned · 5-star</b></span><i aria-hidden="true">↗</i></a>
      </div>
    </div>
    <div class="container footer__inner footer__inner--wide">
      <div class="footer__brand">
        <a class="logo" href="/"><span class="logo__mark" aria-hidden="true">FJ</span><span class="logo__text">Fahad Javed</span></a>
        <p>Senior full-stack &amp; AI developer in Lahore, Pakistan. React, Next.js, Node.js, Express.js, React Native, AWS and RAG / LLM apps for clients worldwide.</p>
        <p class="footer__clock"><span class="footer__pin" aria-hidden="true"></span>Lahore, Pakistan · <span data-lahore-time>PKT, UTC+5</span></p>
        <div class="footer__social">
          <a href="${LINKEDIN}" target="_blank" rel="noopener" aria-label="Fahad Javed on LinkedIn">${ICONS.in}</a>
          <a href="${GITHUB}" target="_blank" rel="noopener" aria-label="Fahad Javed on GitHub">${ICONS.gh}</a>
          <a href="${UPWORK}" target="_blank" rel="noopener" aria-label="Fahad Javed on Upwork">${ICONS.work}</a>
          <a href="${WHATSAPP}" target="_blank" rel="noopener" aria-label="Message Fahad Javed on WhatsApp">${ICONS.wa}</a>
          <a href="mailto:fahadjaved1994@gmail.com" aria-label="Email Fahad Javed">${ICONS.mail}</a>
        </div>
      </div>
      <nav class="footer__nav" aria-label="Services">
        <p class="footer__title">Services</p>
${services.map((s) => `        <a href="/services/${s.slug}/">${esc(s.name)}</a>`).join("\n")}
      </nav>
      <nav class="footer__nav" aria-label="Case studies">
        <p class="footer__title">Case studies</p>
${FOOTER_CASES.map((slug) => `        <a href="/work/${slug}/">${esc(bySlug[slug].name)}</a>`).join("\n")}
        <a class="footer__more" href="/work/">All ${projects.length} case studies <span aria-hidden="true">→</span></a>
      </nav>
      <nav class="footer__nav" aria-label="Hire me">
        <p class="footer__title">Hire me</p>
        <a href="/#contact">Contact form</a>
        <a href="/#faq">FAQ</a>
        <a href="${UPWORK}" target="_blank" rel="noopener">Upwork <span aria-hidden="true">↗</span></a>
        <a href="${LINKEDIN}" target="_blank" rel="noopener">LinkedIn <span aria-hidden="true">↗</span></a>
        <a href="${GITHUB}" target="_blank" rel="noopener">GitHub <span aria-hidden="true">↗</span></a>
      </nav>
    </div>
    <div class="container footer__bottom">
      <p>© <span id="year">2026</span> Fahad Javed · Full-stack &amp; AI developer</p>
      <a class="footer__up" href="#">Back to top <span aria-hidden="true">↑</span></a>
    </div>
  `;
}

function footer() {
  return `  <footer class="footer">${footerInner()}</footer>

  <a class="wa-float" href="${WHATSAPP}" target="_blank" rel="noopener" aria-label="Chat with Fahad on WhatsApp">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3z"/></svg>
  </a>

  <script src="/assets/js/main.js" defer></script>
  <!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "082d0c97d7b54622a0463dc07e31a89b"}'></script><!-- End Cloudflare Web Analytics -->
</body>
</html>
`;
}

function ctaBand(title, text) {
  return `    <section class="container section">
      <div class="cta-band reveal">
        <div>
          <p class="chip-label chip-label--dark"><span class="dot dot--live" aria-hidden="true"></span>Available for new projects</p>
          <h2>${title}</h2>
          <p>${text}</p>
        </div>
        <div class="cta-band__actions">
          <a class="btn btn--light btn--icon" href="/#contact"><span class="btn__circle btn__circle--dark" aria-hidden="true"><svg class="bi bi--rocket" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg></span>Start a project</a>
          <a class="btn btn--outline-light" href="${UPWORK}" target="_blank" rel="noopener">Hire me on Upwork ↗</a>
          <a class="btn btn--outline-light" href="${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a>
        </div>
      </div>
    </section>`;
}

/* ---------------- visuals ---------------- */

const AI_WINDOW = `<div class="aiwin aiwin--static" aria-hidden="true">
          <div class="aiwin__bar"><i></i><i></i><i></i><span>Case workspace</span><em>Illustration · client confidential</em></div>
          <div class="aiwin__body">
            <ul class="aiwin__files">
              <li><b>PDF</b><span>Witness_Statement_04.pdf<small>212 pages · indexed</small></span></li>
              <li><b>MP3</b><span>Deposition_Audio.mp3<small>Transcribed</small></span></li>
              <li><b>MSG</b><span>Email_Thread_Mar.msg<small>38 messages</small></span></li>
              <li><b>TIF</b><span>Exhibit_12_scan.tif<small>OCR done</small></span></li>
            </ul>
            <div class="aiwin__chat">
              <p class="aiwin__q">Where do the statements disagree about the delivery date?</p>
              <div class="aiwin__a"><p>Two sources conflict. The witness statement gives <b>14 March</b><sup>1</sup>, while the email thread confirms delivery on <b>16 March</b><sup>2</sup>.</p>
                <ul class="aiwin__src"><li><sup>1</sup>Witness_Statement_04.pdf · p. 37</li><li><sup>2</sup>Email_Thread_Mar.msg · msg 12</li></ul>
              </div>
            </div>
          </div>
        </div>`;

function phone(src, alt, w, h, cls = "", eager = false) {
  return `<div class="cs-phone ${cls}"><img src="/${src}" alt="${esc(alt)}" width="${w}" height="${h}"${eager ? "" : ' loading="lazy"'}></div>`;
}

function heroVisual(p) {
  switch (p.visual) {
    case "mehfil":
      return `<div class="cs-visual cs-visual--trio">
        ${phone("assets/img/mehfil/open/roshan-mahal.webp", "Roshan Mahal wedding invitation: paper lanterns over a palace at dusk", 584, 1264, "cs-phone--l", true)}
        ${phone("assets/img/mehfil/open/neelam-mahal.webp", "Neelam Mahal wedding invitation: the couple under a marble arch", 584, 1264, "cs-phone--c", true)}
        ${phone("assets/img/mehfil/open/gulab-jharokha.webp", "Gulab Jharokha wedding invitation: a Mughal garden at dusk", 584, 1264, "cs-phone--r", true)}
      </div>`;
    case "ai":
      return `<div class="cs-visual cs-visual--ai">${AI_WINDOW}</div>`;
    case "phones":
      return `<div class="cs-visual cs-visual--duo">
        ${p.images.map((im, i) => phone(im[0], im[1], im[2], im[3], i ? "cs-phone--r" : "cs-phone--l", true)).join("\n        ")}
      </div>`;
    case "browser": {
      const im = p.images[0];
      return `<div class="cs-visual cs-visual--browser"><div class="cs-browser"><div class="cs-browser__bar"><i></i><i></i><i></i><span>${esc(p.barLabel || p.links[0][1].replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</span></div><img src="/${im[0]}" alt="${esc(im[1])}" width="${im[2]}" height="${im[3]}"></div></div>`;
    }
    default:
      return `<div class="cs-visual cs-visual--spec"><div class="cs-spec">
          <p class="cs-spec__title">${esc(p.name)} · build sheet</p>
          ${Object.entries(p.stack).map(([k, v]) => `<div class="cs-spec__row"><span>${esc(k)}</span><p>${v.map(esc).join(" · ")}</p></div>`).join("\n          ")}
        </div></div>`;
  }
}

function cardMedia(p) {
  if (p.visual === "mehfil") return `<img src="/assets/img/mehfil/open/thumbs/neelam-mahal.webp" alt="" width="360" height="779" loading="lazy" class="pcard__phone">`;
  if (p.visual === "phones") return `<img src="/${p.images[0][0]}" alt="" width="${p.images[0][2]}" height="${p.images[0][3]}" loading="lazy" class="pcard__phone">`;
  if (p.visual === "browser") return `<img src="/${p.images[0][0]}" alt="" width="${p.images[0][2]}" height="${p.images[0][3]}" loading="lazy" class="pcard__shot">`;
  if (p.visual === "ai") return `<span class="pcard__word">RAG<small>cited answers</small></span>`;
  return `<span class="pcard__word">${esc(p.name)}<small>${esc(flatStack(p).slice(0, 3).join(" · "))}</small></span>`;
}

function projectCard(p, headingTag = "h3") {
  return `<a class="pcard reveal" href="/work/${p.slug}/" style="${themeStyle(p.theme)}">
          <div class="pcard__media">${cardMedia(p)}</div>
          <div class="pcard__body">
            <p class="pcard__kicker">${esc(p.kicker)}</p>
            <${headingTag}>${esc(p.name)}</${headingTag}>
            <p>${esc(p.description)}</p>
            <ul class="tags">${flatStack(p).slice(0, 6).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            <span class="pcard__more">Read the case study <span aria-hidden="true">→</span></span>
          </div>
        </a>`;
}

function breadcrumbs(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: url })),
  };
}

const personRef = { "@type": "Person", "@id": PERSON_ID, name: "Fahad Javed", url: SITE + "/", sameAs: [LINKEDIN, GITHUB, UPWORK] };

/* ---------------- project page ---------------- */

function projectPage(p) {
  const url = `${SITE}/work/${p.slug}/`;
  const land = (p.images || []).find((im) => im[2] > im[3]);
  const image = land ? abs(land[0]) : SITE + "/assets/img/og-image.png";
  const allImages = [...(p.images || []), ...(p.gallery || []), ...(p.extra || [])].map((im) => abs(im[0]));
  const jsonld = [
    {
      "@type": "WebPage",
      "@id": url + "#webpage",
      url,
      name: p.title,
      description: p.description,
      isPartOf: { "@id": SITE + "/#website" },
      breadcrumb: { "@id": url + "#breadcrumb" },
      primaryImageOfPage: image,
      inLanguage: "en",
      dateModified: TODAY,
    },
    Object.assign(breadcrumbs([["Home", SITE + "/"], ["Work", SITE + "/work/"], [p.name, url]]), { "@id": url + "#breadcrumb" }),
    {
      "@type": "CreativeWork",
      "@id": url + "#project",
      name: p.name,
      headline: p.h1,
      description: p.lead,
      url,
      mainEntityOfPage: url + "#webpage",
      image: allImages.length ? allImages : [image],
      author: personRef,
      creator: personRef,
      keywords: flatStack(p).join(", "),
      genre: p.kicker,
      ...(p.links.filter((l) => ext(l[1])).length ? { sameAs: p.links.filter((l) => ext(l[1])).map((l) => l[1]) } : {}),
    },
  ];

  const gallery = p.gallery || p.extra;
  const galleryHtml = gallery
    ? `
    <section class="container section cs-gallery">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>Screens</p>
        <h2>${esc(p.galleryTitle || (p.galleryPhones ? "What guests see on their phone" : "From the live product"))}</h2>
      </div>
      <div class="cs-shots${p.galleryPhones ? " cs-shots--phones" : ""}">
        ${gallery.map((im) => `<figure class="reveal"><img src="/${im[0]}" alt="${esc(im[1])}" loading="lazy"${im[2] ? ` width="${im[2]}" height="${im[3]}"` : p.galleryPhones ? ' width="600" height="1298"' : ' width="1200" height="622"'}><figcaption>${esc(im[1])}</figcaption></figure>`).join("\n        ")}
      </div>
    </section>`
    : "";

  const related = (p.related || []).map((s) => bySlug[s]).filter(Boolean);

  const html = `${head({ title: p.title, description: p.description, url, image, imageAlt: p.name + " by Fahad Javed", type: "article", jsonld })}
<body class="page-sub">
${header()}

  <main id="main">
    <section class="cs-hero" style="${themeStyle(p.theme)}">
      <div class="container container--wide cs-hero__grid">
        <div class="cs-hero__copy">
          <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/work/">Work</a></li><li aria-current="page">${esc(p.name)}</li></ol></nav>
          <p class="cs-kicker">${esc(p.kicker)}</p>
          <h1>${esc(p.h1)}</h1>
          <p class="cs-lead">${esc(p.lead)}</p>
          <div class="cs-cta">
            ${p.links.map((l, i) => `<a class="btn ${i ? "btn--outline-light" : "btn--light"}" href="${l[1]}"${linkAttrs(l[1])}>${esc(l[0])}${ext(l[1]) ? " ↗" : ""}</a>`).join("\n            ")}
          </div>
        </div>
        ${heroVisual(p)}
      </div>
      <div class="container container--wide">
        <dl class="cs-facts">
          ${p.facts.map((f) => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join("\n          ")}
        </dl>
      </div>
    </section>

    <section class="container cs-main">
      <div class="cs-grid">
        <article class="cs-article">
          <h2>The challenge</h2>
          <p>${esc(p.challenge)}</p>
          <h2>What I built</h2>
          <p>${esc(p.built)}</p>
          <h2>Key features</h2>
          <ul class="checks checks--two">
            ${p.features.map((f) => `<li>${esc(f)}</li>`).join("\n            ")}
          </ul>
          <h2>The result</h2>
          <p>${esc(p.outcome)}</p>
        </article>
        <aside class="cs-aside">
          <div class="cs-card">
            <h2 class="cs-card__title">Tech stack</h2>
            ${Object.entries(p.stack).map(([k, v]) => `<div class="cs-card__group"><h3>${esc(k)}</h3><ul class="tags">${v.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>`).join("\n            ")}
          </div>
          <div class="cs-card cs-card--dark">
            <p class="cs-card__title">Need something like ${esc(p.name)}?</p>
            <p>Tell me what you want to build. I reply within a day with questions and a plan.</p>
            <a class="btn btn--light btn--icon" href="/#contact-${contactKey(p.cats)}"><span class="btn__circle btn__circle--dark" aria-hidden="true"><svg class="bi bi--rocket" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg></span>Start a project</a>
          </div>
        </aside>
      </div>
    </section>
${galleryHtml}
    <section class="container section">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>More work</p>
        <h2>Related projects</h2>
      </div>
      <div class="pgrid">
        ${related.map((r) => projectCard(r)).join("\n        ")}
      </div>
      <p class="pgrid__all"><a class="btn btn--dark btn--icon" href="/work/"><span class="btn__circle" aria-hidden="true"><svg class="bi bi--grid" viewBox="0 0 24 24" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg></span>All case studies</a></p>
    </section>

${ctaBand(`Have a project like ${esc(p.name)}?`, "Web, mobile or AI: send me a short description and get a written plan, timeline and estimate.")}
  </main>

${footer()}`;
  return html;
}

/* ---------------- service page ---------------- */

// Service text in site-data.js may use [label](/path) for links.
// Contact links that arrive with the matching expertise chip chosen (see main.js)
const SERVICE_CONTACT = { "ai-rag-development": "ai", "web-app-development": "web", "mobile-app-development": "mobile", "payments-integrations": "payments" };
const contactKey = (cats = []) => (cats.includes("ai") ? "ai" : cats[0] || "web");
const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const rich = (t) => esc(t).replace(LINK_RE, (_, label, u) => `<a href="${u}"${linkAttrs(u)}>${label}</a>`);
const plain = (t) => String(t).replace(LINK_RE, "$1");
// "AI & RAG development" -> "AI & RAG development", "Web apps & SaaS" -> "web apps & SaaS" (keeps acronyms)
const lowerName = (n) => n.split(" ").map((w) => (/[A-Z].*[A-Z]/.test(w) ? w : w.toLowerCase())).join(" ");
const ABROAD_FAQ = ["I am outside Pakistan. Can we still work together?", "Yes. I am based in Lahore, Pakistan and work remotely with clients in Canada, the United States, the United Kingdom and the Gulf. I share progress in writing, set up calls at times that suit your time zone, and you can hire me directly or through Upwork."];
const GLANCE = [["Based in", "Lahore, Pakistan"], ["Works with", "Clients worldwide, remotely"], ["Experience", "6+ years, 35+ apps shipped"], ["Hire", "Directly or on Upwork"], ["Reply", "Within 24 hours"]];
const ROCKET = `<svg class="bi bi--rocket" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>`;
const SERVICE_ICONS = {
  "ai-rag-development": `<svg class="bi bi--sparkles" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/></svg>`,
  "web-app-development": `<svg class="bi bi--monitor" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/></svg>`,
  "mobile-app-development": `<svg class="bi bi--phone" viewBox="0 0 24 24" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/></svg>`,
  "payments-integrations": `<svg class="bi bi--card" viewBox="0 0 24 24" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/></svg>`,
};

function servicePage(s) {
  const url = `${SITE}/services/${s.slug}/`;
  const image = SITE + "/assets/img/og-image.png";
  const faqs = [...s.faqs, ABROAD_FAQ];
  const others = services.filter((o) => o.slug !== s.slug);
  const jsonld = [
    { "@type": "WebPage", "@id": url + "#webpage", url, name: s.title, description: s.description, isPartOf: { "@id": SITE + "/#website" }, inLanguage: "en", dateModified: TODAY },
    breadcrumbs([["Home", SITE + "/"], [s.name, url]]),
    {
      "@type": "Service",
      "@id": url + "#service",
      name: s.h1,
      serviceType: s.name,
      description: s.lead,
      url,
      provider: personRef,
      areaServed: [{ "@type": "City", name: "Lahore" }, { "@type": "Country", name: "Pakistan" }, "Worldwide"],
      availableChannel: { "@type": "ServiceChannel", serviceUrl: SITE + "/#contact" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: s.name,
        itemListElement: s.offers.map((o) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: o[0], description: o[1] } })),
      },
    },
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: plain(f[0]), acceptedAnswer: { "@type": "Answer", text: plain(f[1]) } })),
    },
  ];
  const work = s.projects.map((slug) => bySlug[slug]).filter(Boolean);

  return `${head({ title: s.title, description: s.description, url, image, imageAlt: s.name + " by Fahad Javed", jsonld })}
<body class="page-sub">
${header()}

  <main id="main">
    <section class="cs-hero cs-hero--service" style="${themeStyle(s.theme)}">
      <div class="container container--wide cs-hero__grid">
        <div class="cs-hero__copy">
          <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/#services">Services</a></li><li aria-current="page">${esc(s.name)}</li></ol></nav>
          <p class="cs-kicker">Service · Lahore, Pakistan · Remote worldwide</p>
          <h1>${esc(s.h1)}</h1>
          <p class="cs-lead">${esc(s.lead)}</p>
          <div class="cs-cta">
            <a class="btn btn--light btn--icon" href="/#contact-${SERVICE_CONTACT[s.slug]}"><span class="btn__circle btn__circle--dark" aria-hidden="true"><svg class="bi bi--rocket" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg></span>Start a project</a>
            <a class="btn btn--outline-light" href="${UPWORK}" target="_blank" rel="noopener">Hire me on Upwork ↗</a>
          </div>
        </div>
        <div class="cs-visual cs-visual--stack">
          <div class="cs-stackcloud">
            <p class="cs-spec__title">What I use</p>
            <ul>${s.stack.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="container cs-main">
      <div class="cs-grid">
        <article class="cs-article svc-article">
          ${s.intro.map(([h, paras, list]) => `<h2>${esc(h)}</h2>
          ${paras.map((p) => `<p>${rich(p)}</p>`).join("\n          ")}${list ? `
          <ul class="checks">
            ${list.map((li) => `<li>${rich(li)}</li>`).join("\n            ")}
          </ul>` : ""}`).join("\n          ")}
        </article>
        <aside class="cs-aside">
          <div class="cs-card">
            <h2 class="cs-card__title">At a glance</h2>
            <dl class="glance">
              ${GLANCE.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("\n              ")}
            </dl>
          </div>
          <div class="cs-card cs-card--dark">
            <p class="cs-card__title">Tell me about your project</p>
            <p>Send a short description. I reply within a day with questions and a written plan.</p>
            <a class="btn btn--light btn--icon" href="/#contact-${SERVICE_CONTACT[s.slug]}"><span class="btn__circle btn__circle--dark" aria-hidden="true">${ROCKET}</span>Start a project</a>
          </div>
        </aside>
      </div>
    </section>

    <section class="container section">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>What you get</p>
        <h2>${esc(s.name)}: what I can build for you</h2>
      </div>
      <div class="offers">
        ${s.offers.map((o, i) => `<article class="offer reveal"><span class="offer__num">0${i + 1}</span><h3>${esc(o[0])}</h3><p>${esc(o[1])}</p></article>`).join("\n        ")}
      </div>
    </section>

    <section class="container section">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>How it works</p>
        <h2>How a project runs, step by step</h2>
      </div>
      <ol class="steps">
        ${s.process.map(([h, p], i) => `<li class="step reveal"><span class="step__n">0${i + 1}</span><h3>${esc(h)}</h3><p>${rich(p)}</p></li>`).join("\n        ")}
      </ol>
    </section>

    <section class="container section">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>Proof</p>
        <h2>Projects I have shipped</h2>
      </div>
      <div class="pgrid pgrid--two">
        ${work.map((p) => projectCard(p)).join("\n        ")}
      </div>
    </section>

    <section class="container section">
      <div class="section__head reveal">
        <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>More services</p>
        <h2>Other ways I can help</h2>
      </div>
      <div class="svc-links">
        ${others.map((o) => `<a class="svc-link reveal" href="/services/${o.slug}/"><span class="svc-link__icon">${SERVICE_ICONS[o.slug] || ""}</span><span class="svc-link__name">${esc(o.name)}</span><span class="svc-link__text">${esc(o.lead)}</span><span class="svc-link__more">See ${esc(lowerName(o.name))}</span></a>`).join("\n        ")}
      </div>
    </section>

    <section class="section container" id="faq">
      <div class="faq">
        <div class="faq__head reveal">
          <p class="chip-label"><span class="dot dot--dark" aria-hidden="true"></span>FAQ</p>
          <h2>Questions about ${esc(lowerName(s.name))}</h2>
        </div>
        <div class="faq__list reveal">
          ${faqs.map((f) => `<details><summary>${esc(f[0])}</summary><p>${rich(f[1])}</p></details>`).join("\n          ")}
        </div>
      </div>
    </section>

${ctaBand("Let's build it together.", "Share your idea, your deadline and your budget range. I reply with questions and a written plan.")}
  </main>

${footer()}`;
}

/* ---------------- work index ---------------- */

function workIndex() {
  const url = SITE + "/work/";
  const title = "Case Studies: Web, Mobile & AI Projects | Fahad Javed";
  const description = "Case studies by Fahad Javed: AI and RAG platforms, Next.js and Node.js SaaS, React Native apps and Shopify apps for clients in Canada, the US and the Gulf.";
  const jsonld = [
    { "@type": "CollectionPage", "@id": url + "#webpage", url, name: title, description, isPartOf: { "@id": SITE + "/#website" }, inLanguage: "en", dateModified: TODAY, mainEntity: { "@id": url + "#list" } },
    breadcrumbs([["Home", SITE + "/"], ["Work", url]]),
    {
      "@type": "ItemList",
      "@id": url + "#list",
      itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/work/${p.slug}/`, name: p.name })),
    },
  ];
  return `${head({ title, description, url, image: SITE + "/assets/img/og-image.png", imageAlt: "Case studies by Fahad Javed", jsonld })}
<body class="page-sub">
${header()}

  <main id="main">
    <section class="cs-hero cs-hero--index" style="--base:#111111;--glow:#3a3a3a;--glow2:#6d4aff">
      <div class="container container--wide">
        <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Work</li></ol></nav>
        <p class="cs-kicker">${projects.length} case studies</p>
        <h1>Web, mobile and AI products I have built</h1>
        <p class="cs-lead">From AI platforms and SaaS products to apps on the App Store and Google Play: what each product does, what I built, and the stack behind it.</p>
      </div>
    </section>

    <section class="container cs-main">
      <div class="pgrid">
        ${projects.map((p) => projectCard(p, "h2")).join("\n        ")}
      </div>
    </section>

${ctaBand("Your product could be next.", "Tell me what you want to build and I will reply with a plan, a timeline and an estimate.")}
  </main>

${footer()}`;
}

/* ---------------- sitemap, llms.txt, home footer ---------------- */

function sitemap() {
  const entry = (loc, images = [], priority = "0.8") => `  <url>
    <loc>${loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <priority>${priority}</priority>${images.map((i) => `
    <image:image><image:loc>${i}</image:loc></image:image>`).join("")}
  </url>`;
  const homeImages = ["assets/img/og-image.png", "assets/img/mehfil/open/neelam-mahal.webp", "assets/img/apps/nimble-home.webp", "assets/img/work/homematchx-dashboard.webp"].map(abs);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entry(SITE + "/", homeImages, "1.0")}
${entry(SITE + "/work/", [], "0.9")}
${services.map((s) => entry(`${SITE}/services/${s.slug}/`, [], "0.9")).join("\n")}
${projects.map((p) => entry(`${SITE}/work/${p.slug}/`, [...(p.images || []), ...(p.gallery || []), ...(p.extra || [])].map((im) => abs(im[0])))).join("\n")}
</urlset>
`;
}

function llms() {
  return `# Fahad Javed

> Senior full-stack and AI developer in Lahore, Pakistan (remote, worldwide). 6+ years, 35+ apps shipped for clients in Canada, the US, the UK and the Gulf. React, Next.js, Node.js, Express.js, React Native, AWS, and RAG / LLM apps with OpenAI, Anthropic Claude and AWS Bedrock.

- Website: ${SITE}/
- Email: fahadjaved1994@gmail.com
- Hire: ${UPWORK}
- LinkedIn: ${LINKEDIN}
- GitHub: ${GITHUB}

## Services
${services.map((s) => `- [${s.name}](${SITE}/services/${s.slug}/): ${s.description}`).join("\n")}

## Case studies
${projects.map((p) => `- [${p.name}](${SITE}/work/${p.slug}/): ${p.description}`).join("\n")}
`;
}

function refreshHomeFooter() {
  const file = path.join(ROOT, "index.html");
  const html = fs.readFileSync(file, "utf8");
  const start = html.indexOf('<footer class="footer">');
  const end = html.indexOf("</footer>", start);
  if (start < 0 || end < 0) throw new Error("footer not found in index.html");
  const next = html.slice(0, start) + '<footer class="footer">' + footerInner() + html.slice(end);
  fs.writeFileSync(file, next);
}

/* ---------------- write ---------------- */

function write(rel, content) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

for (const p of projects) write(`work/${p.slug}/index.html`, projectPage(p));
for (const s of services) write(`services/${s.slug}/index.html`, servicePage(s));
write("work/index.html", workIndex());
write("sitemap.xml", sitemap());
write("llms.txt", llms());
refreshHomeFooter();
console.log(`Built ${projects.length} case studies, ${services.length} service pages, work index, sitemap (${2 + services.length + projects.length} URLs), llms.txt.`);
