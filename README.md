# Wedding Invitation – Alekhya & Sathvik

Static site (HTML, CSS, Bootstrap 5 CSS, vanilla JS, SVG). No build step, no backend.

## Deploy on GitHub Pages
1. github.com → **New repository** → name `wedding-invitation` → **Public** → Create.
2. **Add file → Upload files**: drag in everything inside this folder (`index.html`, `styles.css`, `script.js`, `README.md`, `assets/`) → **Commit changes**.
3. **Settings → Pages** → *Deploy from a branch* → Branch `main`, folder `/ (root)` → **Save**.
4. After about a minute the URL shows at the top: `https://<your-username>.github.io/wedding-invitation/`.

## Set the WhatsApp preview URLs (required)
In `index.html` replace every `https://YOUR-USERNAME.github.io/wedding-invitation/` (canonical, `og:url`, `og:image`) with your real URL, then commit. The image URL must be absolute HTTPS, e.g. `https://<your-username>.github.io/wedding-invitation/assets/whatsapp-preview.jpg`.

## Test the preview
1. Open the image URL in a browser; it must load.
2. Paste the site link into a WhatsApp chat with yourself and wait a few seconds.
3. WhatsApp caches previews. After changing the image, rename the file (e.g. `whatsapp-preview-v2.jpg`) and update `index.html`, or share the link with `?v=2` added. A fresh preview is not guaranteed instantly.

## Music
`assets/bansuri.mp3` is your supplied flute track. The page tries to play it as soon as it opens. Most phone browsers block sound until the visitor touches the screen, so in that case it starts on the first tap, touch-and-hold, or key press. The speaker icon (top right) turns it off and on. To change the track, replace the file (keep the name; under ~3 MB is best) and make sure you have the licence to use it.

## Update wedding details
Edit the text in `index.html`. If names, date or time change, regenerate `assets/whatsapp-preview.jpg` (1200×630).

## Animation timing
`script.js` → `STEPS` (milliseconds): feather 0 → card 5000 → open 7500 → Ganesha 10500 → devotional lines 14500 → finish 18200. Matching durations are in `styles.css`.

## Testing checklist
- [ ] Feather fills most of the opening screen and starts automatically
- [ ] Feather → card → opening → Ganesha drawing → three devotional lines, in order
- [ ] Press and hold pauses everything; release resumes from the same point
- [ ] Skip Introduction and ↻ Replay Introduction both work
- [ ] Music starts on open or on first touch; speaker icon toggles it; it stops when the tab is hidden
- [ ] Ganesha, three lines, both names and parents fit in one screen
- [ ] Date, muhurat, lunch, venue and Maps button sit in one frame; Maps button opens the venue
- [ ] Down arrows appear at the bottom of the invitation and details screens
- [ ] No horizontal scroll at 360, 375, 390, 430 px
- [ ] Open Graph tags use the real URL; preview image reachable; WhatsApp preview appears
