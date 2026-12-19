# Folio – PDF Reader, Q&A and Video

Folio is a simple PDF reader. It can turn any PDF into **Q&A** (a quiz, flashcards or a downloadable file) or a short **video summary**. It works on phones and laptops, and you can install it like an app on both.

It's built with **React + Vite** and **pdf.js**. Sound effects use the Web Audio API and videos use Canvas + MediaRecorder. There's no database, no login and no paid service. The only optional extra is AI-written questions.

---

## Features

| Area | What you get |
|---|---|
| 📖 Reader | Sharp on high-resolution screens, page-flip animation, swipe on phones, arrow keys on laptops, zoom / fit width, Day · Sepia · Night modes, page thumbnails, search, bookmarks, read-aloud, fullscreen, remembers your last page |
| 📚 Library | Drag and drop PDFs, cover thumbnails, reading progress. PDFs stay **on the device** and work offline |
| 🧠 PDF → Q&A | A free built-in question generator (fill-in-the-blank, true/false, definitions). It switches to AI questions on its own if you add an API key. Choose 5, 10 or 20 questions. Play it as a quiz (timer, lives, combos, 50/50), use flashcards, or export to Markdown |
| 🎬 PDF → Video | Animated summary of the key ideas with page images, typing text, 4 colour styles, 16:9 or 9:16 (Reels/TikTok) format, generated background music, voice narration in preview, and MP4/WebM download and share |
| 🎨 Look & feel | 4 themes (Aurora, Sunset, Deep Ocean, Matcha Light), animated background, splash screen, confetti, smooth page transitions |
| 🔊 Sound options | Sounds on/off, volume slider, 3 sound packs (Soft, Arcade, Calm) and a "Test sounds" button. A mute button sits in the top bar |
| 🌀 Animation options | Full or Reduced motion. Reduced turns off page flips, the floating background and confetti |
| 📲 Installable | Phone (Android, iPhone/iPad) and laptop (Windows, Mac, Linux). Works offline and opens in its own window |

---

## 1. Run it on your computer

Install [Node.js 18+](https://nodejs.org), then in this folder run:

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173) and click **Try a sample PDF**.

## 2. Push to GitHub

First create an empty repository called `folio` on github.com. Then run:

```bash
git init
git add .
git commit -m "Folio PDF reader"
git branch -M main
git remote add origin https://github.com/<your-username>/folio.git
git push -u origin main
```

## 3. Deploy on Vercel

1. Go to **vercel.com/new**, then **Import** your `folio` repo.
2. Vercel detects **Vite** on its own. Keep the defaults: build `npm run build`, output `dist`.
3. Click **Deploy**. You get a link like `https://folio-abc.vercel.app`.

Every `git push` redeploys automatically.

### Optional: AI-written questions
In Vercel, go to **Settings → Environment Variables**. Add **one** of these, then redeploy:

- `ANTHROPIC_API_KEY` (optional `ANTHROPIC_MODEL`, default `claude-haiku-4-5`)
- `OPENAI_API_KEY` (optional `OPENAI_MODEL`, default `gpt-4o-mini`)

The Q&A screen then shows **"✨ AI generated"**. With no key, the free built-in generator is used. Keys stay on the server and never reach the browser.

## 4. Install the app

Open your Vercel link, then:

- **Android (Chrome):** tap **Install** in the app's banner, or ⋮ → *Install app*.
- **iPhone / iPad (Safari):** Share → *Add to Home Screen*.
- **Windows / Mac / Linux (Chrome or Edge):** click the install icon in the address bar, or menu → *Install Folio*.
- **Mac (Safari 17+):** File → *Add to Dock*.

Installing needs **https**, which Vercel gives you automatically.

---

## Project structure

```
api/qa.js                 optional AI Q&A (Vercel serverless function)
public/                   manifest, service worker (offline), icons, sample.pdf
src/main.jsx              app entry + service-worker registration
src/App.jsx               screens & navigation (phone back button works)
src/styles.css            design system, themes and animations
src/lib/pdf.js            pdf.js helpers (render, text, thumbnails)
src/lib/db.js             IndexedDB storage for your PDFs
src/lib/qa.js             Q&A engine + key-idea extraction
src/lib/video.js          canvas video renderer + generated music
src/lib/sound.js          sound effects with volume & sound packs
src/lib/settings.jsx      theme / sound / animation settings + toasts
src/components/           Library, Reader, Quiz, VideoStudio, Settings, Nav, Fx, Install, Icon
```

## Good to know

- **Scanned PDFs** (photos of pages) have no selectable text, so they can't become Q&A or video. You could add OCR, for example Tesseract.js.
- **Voice in videos:** browsers can't record their built-in voices, so narration plays in the preview only. Exported videos contain music. A text-to-speech API would fix this.
- **Video export** works best in Chrome/Edge (WebM) and Safari 17+ (MP4). Keep the tab open while it records.
- **Data is per device.** PDFs and settings are saved in the browser and don't sync between devices.
