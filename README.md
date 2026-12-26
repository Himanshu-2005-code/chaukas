# Unbait

![Unbait](docs/banner.png)

**Is it bait?** Scams don't only come by text any more. They come as fake toll texts, spoofed e-mails, look-alike links, QR stickers on parking meters and missed calls from numbers that charge you to call back. Unbait checks all of them in one place. It tells you, in plain words, whether something looks like a scam, **which words gave it away**, and **exactly who to call where you live**. The message is checked on your device and never uploaded.

**Live app:** https://unbait-app.vercel.app · Built for **ForgeHacks December 2026**, track **AI + Cybersecurity**.

| Home | Link with live lookup | Spoofed e-mail | QR code |
|---|---|---|---|
| ![](docs/screenshots/01-home.png) | ![](docs/screenshots/04-link-live-lookup.png) | ![](docs/screenshots/05-email.png) | ![](docs/screenshots/06-qr.png) |

## What it checks

| Check | What Unbait looks at |
|---|---|
| **Message** (SMS, WhatsApp, DM, or a screenshot) | 29 explainable red-flag rules (codes and PINs, “safe account”, gift cards, tolls, tax refunds, “Hi Mum”, fake police, delivery fees, task jobs, remote-access apps…). Each risky phrase is highlighted in the message itself and explained. Strongest signals are also read in Spanish, French, German, Portuguese and Arabic; English, Hindi and Hinglish are covered in full. Screenshots are read with on-device OCR. |
| **E-mail** | Paste the visible e-mail or the full source (“Show original”). Finds a display name that doesn't match the real address, look-alike sender domains, company mail from free webmail, Reply-To redirection, **SPF/DKIM/DMARC failures**, links whose text shows one site but open another, risky attachments (HTML, SVG, ISO, scripts, password-locked archives) and QR-code phishing. |
| **Link** | Look-alikes (`paypa1.com`), decoys (`usps.com-trackwrd.top`), fake government sites for your region, short links, bare IPs, punycode, risky endings, app downloads. Then an optional **live lookup**: how old the domain is (RDAP), where the link really ends up after redirects, and whether the final page is a **sign-in page pretending to be a brand**. Only the link is sent, never the message. |
| **QR code** | From a photo, screenshot or the camera, decoded on the device. Explains what scanning does: opens a website, makes a **UPI / PayNow / bank payment** (“it sends money; it can never receive it”), pays a crypto wallet, joins Wi-Fi, texts a premium number. Where you found it (a sticker on a meter, or sent by a “buyer”) changes the risk. |
| **Phone number** | Country, kind of number (mobile, VoIP, premium-rate, personal forwarding), validity, “one-ring” callback countries, and what the caller claimed to be. Reminds that caller ID can be faked. |
| **Live call** | The **call coach** listens on speakerphone (the browser's speech recognition) or lets you tick what the caller says, and tells you in real time when to hang up: a request for a code, “don't hang up”, “digital arrest” and police threats, remote-access apps, “safe accounts”, gift cards, a relative in trouble. Each warning comes with one line to say or do. |
| **Password** | Strength estimated like an attacker guesses (common passwords, words, years, keyboard runs), plus a **breach check** with Have I Been Pwned's k-anonymity API: only 5 characters of the SHA-1 hash leave the device, with padding. Makes random 5-word passphrases. Passwords are never stored. |

## Warn others: the community feed

From any scam result you can add it to a shared feed so other people recognise it. You see the exact text first; names, phone, account and card numbers, codes, e-mail addresses and link paths are removed on your device, and removed again on the server. The server keeps it only if its own check sees real scam signs, and counts repeats of the same scam. It stores no account and no IP address (Vercel Blob, private store). The feed shows what's going around in your region first.

## Browser extension

`extension/` holds a Manifest V3 extension for Chrome, Edge, Brave and Opera, built from the same engine (`npm run build:ext` writes `public/unbait-extension.zip`, which the site offers at `/#/extension`):

- **Fake-link warning:** clicking a link that pretends to be a bank, brand or government site opens a warning first.
- **Right-click → Check with Unbait** for any selected text or link.
- **Toolbar popup** to paste and check a message on the spot.
- Everything runs inside the browser; the extension sends nothing. `npm run test:ext` loads it in Chromium and checks the warning and popup.

## Five interface languages

English, Hindi (हिन्दी), Spanish, French and Arabic (right-to-left). The main screens, verdicts, red-flag titles and the call coach are translated; deeper help pages fall back to English.

## Eight regions

India, United States, United Kingdom, European Union, Canada, Australia, Singapore, UAE. For each region Unbait knows:

- the **real government domains** (`.gov.in`, `.gov`, `.gov.uk`, `canada.ca`/`.gc.ca`, `.gov.au`, `.gov.sg`, `.gov.ae`, `gouv.fr`, `bund.de`, …) and the brands scammers copy there, with their real domains;
- **how real senders text you**: India's `-P/-S/-T/-G` headers, Singapore's “Likely-SCAM” label, Australia's “Unverified” label (since 1 July 2026), short codes, and scam texts sent from e-mail addresses;
- **who to call**: 1930 and Chakshu (India), ReportFraud.ftc.gov, IC3 and 7726 (US), Report Fraud 0300 123 2040, 159 and 7726 (UK), 17Cyber, 33700, INCIBE 017 and more (EU), Report Cybercrime and Fraud and 1-888-495-8501 (Canada), Scamwatch, ReportCyber and IDCARE (Australia), ScamShield 1799 (Singapore), eCrime and Aman 800 2626 (UAE).

The region is guessed from the device's time zone and can be changed in one tap. Messages from anywhere still get every check.

## After a scam: the evidence report

Police and banks move faster with the facts in one place. One tap makes a **PDF evidence report**: what happened (date, channel, who they claimed to be, money lost, payment method, reference), the message with a SHA-256 fingerprint, the e-mail headers, phone or QR details, every red flag, the live lookup, your screenshot, and the region's reporting steps. It can also be copied as text to paste into an online police form. Nothing leaves the device until you send it.

## Made for everyone

- English and a full Hindi interface; read-aloud with adjustable speed and the local accent.
- Normal, large and extra-large text; five looks (Ink, Night, Print for highest contrast, Festival, Neon), each passing automated WCAG AA checks.
- Full, calm or no motion; the 3D scene and the opening animation can be turned off.
- A “Protect a parent” link opens Unbait with big text, in their language and region.
- Share a red-flag picture to the family group, or a ready-made warning.
- A scam library (19 scam types, sorted by what's common in your region) and a “Spot the scam” quiz.
- Installable, works offline, shows up in Android's Share menu.

## How detection works

1. **Rules** (instant, on the device): each rule is a set of patterns with a weight and a plain-language reason. Red flags combine with a noisy-OR, so several weak signs add up but one strong sign is enough. Signs of genuine messages (“do not share this code”, masked card numbers, “Reply STOP”) lower the risk.
2. **Link, sender, e-mail, QR and phone checks** add their own flags, using the region's data.
3. **On-device AI**: a small sentence-embedding model (all-MiniLM-L6-v2 via Transformers.js, about 23 MB, downloaded once) compares the meaning of the message with a library of known scams and genuine messages. It catches new wording no rule covers, and can lower the risk of ordinary messages, but never erases a strong red flag.
4. **Live lookup** (optional, server): a Vercel Function resolves the host with DNS-over-HTTPS (refusing private addresses), follows redirects by hand, reads only the start of the final page for its title and a password box, and queries RDAP for the registration date. Google Safe Browsing is used if a key is configured. Nothing is stored.

## Accuracy (measured, not claimed)

A held-out set of **77 labelled messages** (45 scams, 32 genuine) from all 8 regions and 4 languages, written separately from the examples the AI learns from. With rules alone:

| | Result |
|---|---|
| Scams caught | 44 of 45 (97.8%) |
| False alarms on genuine messages | 0 of 32 |
| Overall | 76 of 77 (98.7%) |

The one miss is a Hinglish OTP request with no keyword, which is the AI's job. The app's **Accuracy** page re-runs this live in your browser, with and without the AI. These are our own test messages, so real-world accuracy will be lower; it's a regression guard, not a benchmark.

## Privacy

Messages, e-mails, QR images and phone numbers are checked in the browser. Only two features use the internet, and only when you ask: the live link lookup sends the link alone, the password breach check sends 5 characters of a hash, and the community feed receives a scam only when you press Share, after personal details are removed. The call coach uses your browser's speech recognition, which in some browsers runs on the browser maker's servers. No account, no analytics, no ads.

## Tests

- **47 unit tests** (Vitest): rules in several languages, link look-alikes and decoys in every region, sender labels, e-mail parsing and spoofing, QR payloads (UPI, EMV, crypto), phone numbers, password strength, region data, the held-out set (≥95%, zero false alarms).
- **31 browser tests** (Playwright): every check type end to end, the call coach, sharing to the community feed, Spanish/French/Arabic, region switching, the evidence PDF and text, share card, settings, Hindi, family link, phone layout without sideways scrolling, and **axe accessibility checks on 14 screens in all 5 looks**.

## Run it

```bash
npm install
npm run dev          # app on http://localhost:5173 (the live lookup needs `vercel dev`)
npm test             # unit tests
npm run build && PW_CHROME=$(which google-chrome) npx playwright test
```

The community feed needs a Vercel Blob store (`BLOB_READ_WRITE_TOKEN`); without it the feed says it is off. `npm run build:api` rebuilds `api/_lib/engine.js`, the engine bundle the feed function uses.

Optional: set `GOOGLE_SAFE_BROWSING_KEY` in Vercel to add Safe Browsing to the live lookup.

## Tech

React 19, TypeScript, Vite 8, three.js with React Three Fiber (the 3D hero, lazy-loaded), Transformers.js (on-device AI in a Web Worker), Tesseract.js (OCR), jsQR and the BarcodeDetector API, libphonenumber-js, tldts, jsPDF, Vercel Functions, Vitest, Playwright and axe-core, oxlint.

## Project layout

```
src/engine/     rules, links, sender, e-mail, QR, phone, password, live-lookup flags, regions
src/data/       scam library, examples per region, held-out test set
src/lib/        AI worker client, OCR, QR decoding, breach check, PDF report, share card, speech
src/three/      3D hero scene
src/pages/      check, result, report, library, quiz, help, settings, why, family, accuracy
api/lookup.ts   live link lookup (Vercel Function)
e2e/            Playwright tests
```

## Sources for the facts in the app

- India: I4C / National Cyber Crime Reporting Portal (1930, cybercrime.gov.in); DoT Sanchar Saathi (Chakshu); TRAI sender header suffixes.
- US: FTC Data Spotlight, Top text scams of 2024 (Apr 2025) and ReportFraud.ftc.gov; FBI IC3; 7726.
- UK: City of London Police, Report Fraud replaced Action Fraud on 4 Dec 2025 (reportfraud.police.uk, 0300 123 2040); 7726; report@phishing.gov.uk; 159.
- EU: EU Agency for Fundamental Rights, online fraud survey (2026); service-public.fr and ARCEP (33700, 17Cyber).
- Canada: RCMP, Report Cybercrime and Fraud (Nov 2025); Canadian Anti-Fraud Centre (1-888-495-8501, 2025 losses); CRA “recognize a scam”.
- Australia: ACMA, SMS Sender ID Register and “Unverified” label from 1 July 2026; Scamwatch; ReportCyber; IDCARE 1800 595 160.
- Singapore: IMDA SMS Sender ID Registry (“Likely-SCAM”); ScamShield helpline 1799; Singapore Police e-services.
- UAE: u.ae report cybercrimes online; Dubai Police eCrime; Abu Dhabi Police Aman 800 2626.
- Have I Been Pwned, Pwned Passwords k-anonymity API with padding.

## Limits

- Guidance, not a guarantee. A clean result means no known sign was found.
- The interface is in English and Hindi; other languages are covered by the strongest red-flag patterns and by the AI only in English.
- The EU has no single reporting service, so Unbait lists the main national ones.
- The live lookup can't see pages that hide from automated visitors.

## Credits and third-party components

Built solo by Himanshu during ForgeHacks (first commit 23 Dec 2026, after the 19 Dec kickoff). Used as-is under their own licences:

- **Models and services:** all-MiniLM-L6-v2 sentence-embedding model (Hugging Face, via Transformers.js); Tesseract.js and its English data; Have I Been Pwned Pwned Passwords API; RDAP (rdap.org), Cloudflare DNS-over-HTTPS; optional Google Safe Browsing; Vercel Blob (community feed storage); the browser's Web Speech API (call coach).
- **Libraries:** React, Vite, TypeScript, three.js and React Three Fiber, tldts, libphonenumber-js, jsQR, jsPDF, Phosphor Icons, Fontsource fonts (Bricolage Grotesque, Baloo 2, Hind, Martel), vite-plugin-pwa, @vercel/blob, esbuild (extension build), Vitest, Playwright, axe-core, oxlint.

## Author

Himanshu, IIIT Delhi. MIT licence.
