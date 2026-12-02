# a little more us

A small website for Ananya. It's an apology and a love letter, built from our own photos.

The whole thing is built around one idea, a clock. A loading clock winds forward to 01:20. The menu is a dial you turn. The photos sit around a huge clock face that turns as she scrolls. The four "better" intentions are the four quarters of a clock. The dream runs through one ordinary day, morning to night. At the end, the two hands meet at twelve.

## Run it on your laptop

```bash
cd a-little-more-us
npm install        # first time only
npm run dev        # then open http://localhost:5173
```

To open it on your phone, use the "Network" address that `npm run dev` prints, e.g. `http://192.168.x.x:5173`. Your phone and laptop must be on the same Wi-Fi.

## Change the words

Every line she reads is in **`src/content.ts`**, section by section. Edit the text and save, and the page updates right away. Put `*stars*` around a word to make it italic burgundy.

## Change the photos

- The originals live one folder up (`../`). `scripts/prepare-photos.sh` turns them into small WebP files in `public/photos/` and silent clips in `public/clips/`.
- Which photo goes where is set in **`src/data/photos.ts`**:
  - `gallery`: the 16 photos on the wheel, oldest first. Only five have captions, on purpose.
  - `introFan`: the 7 photos fanned out on the first screen.
  - `randomPictures`: the 3 next to "din bhar ki random pictures".
- The dial's photo for each stop is in `src/data/sections.ts`.
- To add a new photo, put the original in the parent folder and add a line for it in `PHOTOS` inside `scripts/prepare-photos.sh`. Then run `npm run photos` (needs `brew install webp ffmpeg`) and use it in `photos.ts`.

## Put it online (GitHub Pages, the way the other months were)

1. On GitHub, create a new empty repo named `a-little-more-us`.
2. In Terminal, inside this folder:
   ```bash
   git init -b main
   git add -A
   git commit -m "a little more us"
   git remote add origin https://github.com/yuguuvermaa/a-little-more-us.git
   git push -u origin main
   ```
3. On GitHub, go to the repo's Settings, then Pages, and set Source to **GitHub Actions**. The included workflow (`.github/workflows/deploy.yml`) builds and publishes it. The first deploy takes about two minutes.
4. Open https://yuguuvermaa.github.io/a-little-more-us/

After any change, run `git add -A && git commit -m "..." && git push`, and it redeploys by itself.

The WhatsApp preview image is `public/og.jpg`, the 31 may 2026 photo. If you use a different repo name, change the two `og:` URLs near the top of `index.html`.

**Netlify instead:** run `npm run build` and drag the `dist` folder onto https://app.netlify.com/drop. That's it.

**Privacy:** the page tells search engines not to index it. On a free GitHub account, though, Pages needs a public repo, so anyone with the link (or who finds the repo) can see the photos. That's the same as months 14 to 18.

## What she'll experience

1. **Loading:** a quiet clock whose hands wind to 01:20 while the first photos load. Tapping speeds it up.
2. **Hello, Ananas:** "Heyyy Ananas." swings into place like clock hands. Seven photos rise as a pile and fan out from one pivot. On a laptop, the fan leans toward the cursor. Any photo opens big.
3. **A little sorry:** the letter, set like a page. Each paragraph brightens as she reaches it, then "— your Yuri" writes itself in.
4. **Our little world:** the photos sit around a giant clock face, oldest at the start (october 2024). Scrolling, dragging, swiping sideways or the arrow buttons turn it. The one at twelve o'clock shows its date, and a handwritten caption if it has one. Tap it to open it full screen, with swipe and arrow keys to move through. The two short clips play silently, like live photos.
5. **The little things:** ten little things, one at a time, while a clock on the side ticks forward. Next to "din bhar ki random pictures" is a small pile of her photos.
6. **Maan jaa laadle:** two buttons and a *bhaav-o-meter*. "Nahi maanungi" always works. It never runs away or gets disabled. Each tap gets a cheeky reply and pushes the needle up. After three it adds "koi jaldi nahi hai. aap apna time lo, mai yahin hu." "Achha theek haiii" drops the needle, swaps the photo, draws a little ananas, and says "hehehe, meri ananasss besttt haiii." There's also a "phir se?" to play again.
7. **Thoda aur better:** one clock, four quarters. On a laptop the hand turns a quarter per intention and draws the circle as it goes, so "Keep growing" closes it. On a phone each intention gets its own small clock.
8. **Ek chhotu sa dream:** the page itself goes through the day. It starts at dawn, warms to morning for the tiffin line, shows the car photo at "office time", turns rose for shaam, then night with a warm lamp glow. A small clock runs through the hours the whole time.
9. **One day at a time:** the night carries on, with a photo of us glowing through it. The clock's two hands come together at twelve. Then "ek chhotuu sa hug? 🫂" → "virtual hug deliveredddd." → "anddd a puchiii toooo 💋", and "made with loveee, your Yuri ❤️".

**The dial (top right):** it shows where she is (e.g. 03 / 08). Tap it and the menu opens as a clock face. The short hand points to where she is and the long hand to where she's looking. Turn it with a scroll, a swipe, the arrow keys or the arrow buttons, then tap a stop to jump there. Number keys 1 to 8 work too, and Esc closes it.

## Notes

- There's no music, nothing autoplays with sound, and every interaction can be skipped.
- If her phone has Reduce Motion on, she gets a calm version: no pinned scrolling, the gallery becomes a simple grid, and the dream becomes a list. All the words are still there.
- Built with React, Vite, TypeScript, Tailwind, GSAP (ScrollTrigger) and Lenis smooth scrolling (laptops only; phones keep their native scroll). There's no 3D.
