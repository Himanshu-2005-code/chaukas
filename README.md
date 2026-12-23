# Chaukas · चौकस

![Chaukas](docs/logo-banner.png)

**Scam hai ya sach?** India lost over ₹19,800 crore to cyber fraud in 2025 (I4C, NCRP data), and it usually starts with one message. Chaukas (Hindi for *alert*) checks a suspicious SMS, WhatsApp message or UPI request and tells you, in plain English or Hindi, whether it looks like a scam, **why**, and **exactly what to do next**. It runs on your phone: the message is never uploaded.

**Live app:** https://chaukas-scam-checker.vercel.app  ·  Built for **ForgeHacks December 2026**, track **AI + Cybersecurity**.

---

### Five looks

Pick a look from the palette button. Each changes colour, type, corner shape and texture, not just the accent:

| Stamp | Raat | Akhbaar | Rangoli | Neon |
|---|---|---|---|---|
| ![](docs/screenshots/17-theme-stamp.png) | ![](docs/screenshots/17-theme-raat.png) | ![](docs/screenshots/17-theme-akhbaar.png) | ![](docs/screenshots/17-theme-rangoli.png) | ![](docs/screenshots/17-theme-neon.png) |
| Inked office stamps (default) | The same stamps at night | Newspaper: Martel serif, sharp rules, highest contrast for older eyes | Festival colours, Baloo 2, rounded | Mumbai at midnight, glowing signs |

Every theme passes automated accessibility (contrast) checks on every screen.

## Why Chaukas, when scam checkers already exist?

Truecaller's Scam Checker (launched in India in September 2026), Norton Genie and Bitdefender Scamio check messages against their cloud databases and AI. They're useful, especially for looking up a known number. Chaukas is built for a different job:

| | Chaukas | Typical cloud scam checkers |
|---|---|---|
| Your message (often with your OTP, account number, name) | **Stays on your phone**: the AI runs in the browser | Sent to the company's servers |
| Answer | **Fake words highlighted and explained**, so you learn to spot it | Mostly a score, label or short verdict |
| Language | **English, Hindi and Hinglish**, full Hindi interface | Mostly English |
| Next step | **1930 / cybercrime.gov.in if money is lost, Chakshu if not** | General tips |
| For elders | **Read-aloud, big text, a one-tap "Protect your parents" link** | — |
| Sharing | **Red-flag picture card** for the family WhatsApp group | Text or nothing |
| Needs | Nothing: no account, works offline after first visit | Internet, sometimes an app or account |

Chaukas complements number-lookup tools: use them for the caller, use Chaukas for the message.

## The problem

In India most digital fraud starts with one message: a fake "KYC update" link, "your electricity will be cut tonight", a "digital arrest" call from fake police, a part-time "like YouTube videos" job, or a UPI "collect request" that takes money instead of sending it. The people most at risk (parents, grandparents, first-time UPI users) are the least sure what to check, and the official help numbers aren't well known.

Generic spam filters say "spam" or "not spam". They don't explain anything, they don't speak Hindi, and they don't tell you that **1930** is the number to call if money is gone.

## What Chaukas does

| | |
|---|---|
| **Paste, share or screenshot** | Paste the text, share it from any app (installed PWA appears in Android's Share menu), or upload a screenshot that is read with on-device OCR. |
| **Clear verdict** | *Likely a scam* / *Be careful* / *No red flags found*, with a 0–100 risk gauge and the scam type (KYC, UPI, digital arrest, job, investment, prize, courier, electricity, loan, fake customer care, OTP, blackmail). |
| **Explainable red flags** | Every risky phrase is **highlighted in the message itself**, and each flag explains in one sentence why it's dangerous, in English and Hindi. |
| **Link checker** | Finds links with or without `https://`, and flags look-alike bank/government domains (`sbi-kyc-update.in`), one-letter typosquats, short links, bare IP addresses, punycode, risky endings like `.top`/`.xyz`, and `.apk` app downloads. Official domains (`.gov.in`, `.bank.in`, `onlinesbi.sbi`, …) are recognised. |
| **Sender checker** | Reads India's SMS header codes (since May 2025 business senders end in `-P` promotional, `-S` service, `-T` transactional, `-G` government). A "bank" warning from a 10-digit mobile or a foreign number is flagged. |
| **On-device AI** | A small sentence-embedding model (all-MiniLM-L6-v2 via Transformers.js) compares the message's meaning with a library of known scam patterns and genuine messages, catching new wording that no rule covers. |
| **What to do now** | One question: *did you lose money or share a code?* Yes → call **1930**, call your bank, file at **cybercrime.gov.in**. No → report the number on **Chakshu (Sanchar Saathi)** and block it. |
| **Warn my family** | One tap shares a bilingual warning to WhatsApp. |
| **Read aloud** | One tap reads the verdict and the red flags aloud in Hindi or English, using the phone's own voices. |
| **Share as picture** | Makes a "SCAM ALERT" image card with the message and red flags, sized for WhatsApp, to forward to the family group. |
| **Protect your parents** | Send a link that opens Chaukas in Hindi with big text and a welcome note, so a parent can check messages alone. |
| **Learn** | A scam library (how each scam works, signs, what to do, tap-to-check examples) and a *Spot the scam* quiz. |
| **Accessible** | Hindi interface, large-text mode, dark mode, phone-first layout, keyboard and screen-reader friendly (axe checks in CI). |

## Screenshots

| Scam explained | What to do | AI catches new wording |
|---|---|---|
| ![](docs/screenshots/02-result-phone.png) | ![](docs/screenshots/03-what-to-do-phone.png) | ![](docs/screenshots/07-ai-catches-hinglish-desktop.png) |
| **Hindi + dark mode** | **Scam library** | **Measured accuracy** |
| ![](docs/screenshots/12-hindi-dark-desktop.png) | ![](docs/screenshots/09-library-desktop.png) | ![](docs/screenshots/11-accuracy-desktop.png) |

## How the detection works

```
message + sender
   │
   ├─ 20 red-flag rules (English, Hinglish, Hindi)  ─┐   each flag has a weight,
   ├─ link checker (look-alikes, shorteners, .apk) ──┤   a text span and an
   ├─ sender checker (TRAI header codes)  ───────────┤   explanation
   │                                                 ▼
   │                                    noisy-OR → rule risk (0–100)
   │                                                 │
   └─ on-device AI: MiniLM embedding → 5-nearest     │
      neighbours in the pattern library  ────────────┴─► fused risk → verdict
```

* **Rules first, instantly.** Each red flag is a weighted, explainable signal; they combine with a noisy-OR, so independent warning signs add up. Genuine-message signals ("do not share your OTP", masked account numbers) lower the score.
* **AI second.** The model turns the message into a 384-number meaning vector in a Web Worker. A distance-weighted k-NN vote over ~60 scam and genuine examples says how scam-like it is and which scam it resembles. The AI can raise the risk of new wording, and lower it a little for ordinary messages, but it **never erases a strong red flag** (OTP request, PIN-to-receive, digital-arrest threat, dangerous link).
* **Works without AI.** If the model can't load (offline, old phone), the rules still give a full, explained answer.

## Accuracy (measured, not claimed)

The **Accuracy** page in the app runs both checkers live over a held-out set of 40 labelled messages (20 scams, 20 genuine) that are kept separate from the AI's pattern library.

| | Accuracy | Scams caught | False alarms |
|---|---|---|---|
| Red-flag rules | **97.5%** | 19 / 20 | 0 / 20 |
| Rules + on-device AI | **95%** | **20 / 20** | 2 / 20 |

The AI catches the one scam the rules miss (a Hinglish "OTP aaya hoga, bata dijiye" message with no keywords in English), at the cost of two "be careful" warnings on harmless messages. We show both numbers rather than hide the trade-off.

**Honest note:** the test messages are written by us to match scams described in public advisories (Sanchar Saathi, I4C, RBI, police alerts). They are not real people's messages, and real-world accuracy will be lower. Chaukas gives guidance, not a guarantee.

## Privacy

No server, no account, no analytics. Messages are checked in the browser. The only network download is the AI model from Hugging Face the first time AI runs (about 23 MB, then cached). OCR runs on-device too (engine served from this site). History is optional and stays in your browser.

## Tech

React 19 + TypeScript + Vite, Transformers.js (ONNX runtime bundled, no CDN), Tesseract.js, vite-plugin-pwa (offline + Share target), Vitest, Playwright + axe-core, oxlint, GitHub Actions, Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (engine, links, sender, AI fusion, accuracy floor)
npm run build && npm run e2e   # browser tests: desktop, phone, accessibility
```

## Project layout

```
src/engine/   rules.ts, links.ts, sender.ts, analyze.ts (fusion, k-NN)
src/data/     scams.ts (scam library + AI patterns), testset.ts (held-out set)
src/lib/      ai.ts + ai.worker.ts (on-device model), ocr.ts, check.ts
src/pages/    Check, Library, Quiz, Help, Accuracy, Settings
e2e/          Playwright tests
```

## Sources for the facts in the app

* 1930 national cyber fraud helpline and cybercrime.gov.in: Ministry of Home Affairs / I4C.
* Chakshu, for reporting suspected fraud calls, SMS and WhatsApp: Department of Telecommunications, sancharsaathi.gov.in.
* SMS header suffixes -P/-S/-T/-G and the 1600-series for bank service calls: TRAI.
* Scam patterns: public advisories from Sanchar Saathi, I4C, RBI and state police.

## What's next

Real, consented message samples to measure real-world accuracy; more Indian languages (Tamil, Bengali, Marathi); a Hindi voice readout for elderly users; an Android share-sheet app.

## Author

Himanshu, IIIT Delhi. MIT licence.
