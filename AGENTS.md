# AGENTS.md

Personal site for Guil Hernandez, served at https://guilhernandez.com by GitHub Pages.

**Pushing to `master` deploys to production right away.** There is no staging, so treat every push as a release. Only commit or push when asked.

## Stack and constraints

- Plain HTML, CSS, and vanilla JS. No build step, no `package.json`, no framework.
- Don't add tooling, dependencies, or new pages without asking.
- Never edit `CNAME` (custom domain) or the Google Analytics id (`G-Z2BVVNG3G6`) in `index.html`.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | All page content. Content lives in HTML for SEO; nothing is rendered by JS. |
| `style.css` | Design system. Tokens live in `:root`. |
| `script.js` | Frosted nav on scroll, the hero and footer drawings' small movements, the "View all courses" toggle, and the Recent videos player. |
| `assets/` | `guil-about.webp` (About photo: Guil in front of a hazy blue room that fades to transparent), `guil-desk.webp` (Podcasts photo: Guil at his desk mic, same treatment), `guil-portrait.webp` (the earlier About headshot; no longer used on the page), `guil.jpg` (headshot photo, used by the JSON-LD), `banner-bg.jpg` (studio photo; no longer used on the page). |
| `og-image.jpg` | 1200×630 link-preview image: the hero heading large, name and title at the left, and the desk, dog, and mic from the hero drawing standing on the bottom edge. No photo, no camera, no floor line. |
| `192.png`, `512.png`, `manifest.webmanifest` | Icons and web manifest. |
| `llms.txt` | Plain-text summary of the site for AI assistants. Must mirror `index.html`. |
| `robots.txt`, `sitemap.xml` | Allow all crawlers, including AI crawlers; point them at the one page. |

`mockups/` and `original-design-backup/` may exist locally. They are gitignored reference copies: never edit them, link to them, or treat them as the live site.

## Run locally

```bash
npx -y serve -l 4599 .
```

Then open http://localhost:4599.

## Content model

Courses, Speaking & writing, and Podcasts are lists of links. Every entry in Speaking & writing and Podcasts uses this exact markup:

```html
<a href="URL" target="_blank" rel="noopener"><span class="t">Title</span><span class="m">Platform or venue</span></a>
```

Courses use the same markup with the platform's logo first:

```html
<a href="URL" target="_blank" rel="noopener"><svg class="logo" aria-hidden="true"><use href="#logo-NAME"/></svg><span class="t">Title</span><span class="m">Platform</span></a>
```

- `NAME` is `mastra`, `github`, `linkedin`, `scrimba`, `coursera`, `freecodecamp`, `treehouse`, or `youtube`. When a course has two platforms, use the first one's logo.
- For a new platform, add a `<symbol>` to `.logos` at the top of `#courses`: the company's real one-color logo, never redrawn, centered in a 46px square and sized by eye to match the others. LinkedIn is only its "in", because the blue square stands in for its own.
- Newest entries go first.
- `#courses` has two lists: the curated `.list` shown by default (keep it at 8 items), and `#courses-extra`, hidden until "View all courses" is clicked.
- `#speaking` flows its list into two balanced columns, so new entries need no layout change. It holds talks, webinars, panels, and short presenter videos such as Token Talk, with articles at the end. `#podcasts` holds podcast interviews and livestreams, in one column of words with the photo beside it: keep it to about eight items, or the text outgrows the photo.
- Escape `&` as `&amp;` in titles and platforms.

### Recent videos (`#videos`)

The list holds about five YouTube videos. Each item is a real link, so it works without JavaScript and agents can read the URL; `script.js` turns clicks into play-in-place:

```html
<li><a href="https://www.youtube.com/watch?v=ID" target="_blank" rel="noopener" class="q" data-id="ID" data-title="Title" data-meta="Platform · Month YYYY" data-rt="H:MM:SS">
  <span class="q-thumb"><img src="https://i.ytimg.com/vi/ID/mqdefault.jpg" alt="" loading="lazy" /><span class="q-rt">H:MM:SS</span></span>
  <span class="q-text"><span class="q-t">Title</span><span class="q-m">Platform · Mon YYYY</span></span>
</a></li>
```

- The first item is the featured video. It carries `aria-current="true"`, and the player block above the list (`data-video`, poster, play link, title, meta, runtime, "Watch on YouTube") must describe the same video.
- The rest follow newest first.
- To start a video partway in, add `data-start="SECONDS"` and `&amp;t=SECONDSs` to its `href`.
- Get runtimes and upload dates from the video page, not from memory.

## Keep in sync

When you change content in `index.html`, check these too:

- `llms.txt`: every list entry (including Videos), the bio, and contact links.
- Stats: the About bio and its caption ("550,000+ learners · 150+ courses · 7+ platforms").
- `<meta name="description">` plus the Open Graph and Twitter tags in `<head>`.
- The JSON-LD block in `<head>`: the Person description and profile links, and the VideoObject, which must match the featured video.
- The date of any content change: `dateModified` in the JSON-LD and `<lastmod>` in `sitemap.xml`.
- `og-image.jpg` bakes in the hero heading, name, title, and drawing. If those change, ask before regenerating it.
- The footer copyright year range.

## Design rules

The site is deliberately editorial and refined. Keep it that way.

- Use only the tokens in `style.css` `:root`: cool paper, charcoal ink, oxblood accent, copper, and the deep blue `--slate`, which is only for the course logo squares. Don't introduce new colors ad hoc.
- Type: Fraunces (display, italic serif kickers) and Hanken Grotesk (body, everywhere). The hero subheading and the bio share one size and setting at every width. Never mix in a second sans. Use curly apostrophes in visible text.
- Corners: the video player uses `--radius` (10px). Everything else stays square or nearly square.
- The hero and footer drawings are inline SVG in `index.html` (`.scene`), the same studio by day and after dark. Keep them simple: thin line, solid ink, one spot color. Everything stands on the floor line: each drawing is clipped at `y=0`, and the solid floor line is drawn last, so nothing shows through or below it. Draw real things from photos (the camera is the actual teleprompter rig in `assets/banner-bg.jpg`), not generic icons. Colors come from the variables on `.scene`, `.scene-night`, and `.scene-night .dog` in `style.css`.
- The About photo is Guil from the waist up, cut out in natural color, in front of the real room he was standing in. The room is blurred, tinted blue, and fades into the paper on every side, with no hard edge anywhere. Guil carries the same cool blue grade: deep navy in the hair and clothes, slightly cooler skin. Never relight or retouch the face, and don't tint him further. No box, frame, or drop shadow. He stands at the left on the section's bottom edge, which crops him just below his rolled cuffs, to balance the hero drawing on the right. The haze may run off the left of the screen but must end before the bio. The size is settled (835px wide file on desktop): 767px was a little small and 920px too big. Don't put drawings on or around it. The "About" heading is visually hidden.
- The Podcasts photo mirrors About: words left, Guil right, standing on the section's bottom edge, on the `--paper-2` band. It is a still from the Mastra course with the same blue grade as About. The hexagon wall lights keep a little of their original pink, and nothing else in the photo does. The closet door was removed on purpose. The mic arm runs off the right of the page, and the haze must end before the list. If you replace either photo, compare the two side by side: they should look like one shoot.
- No more photos of Guil. About, Podcasts, and the video thumbnails are the limit; more felt self-absorbed. Speaking & writing is words only.
- Speaking & writing and Podcasts fill the full page width. A list packed to the left with an empty right third was rejected.
- Every line must separate two things. No top border on a list (its heading already starts it), and no border where the background color already changes. The only section divider is between two sections that share a background.
- Selected courses is two columns with every logo in the same small deep blue square (`--slate`, logo in `--paper`, dark red on hover). The top of the square is level with the top of the title on every row and at every width. The titles lead and the logos sit back: 36px on desktop, because 46px took too much attention. Rejected: bare logos (their different shapes looked sloppy), black squares (too dark), light gray squares (too light), mid-gray squares (dull), row lines, grouping by platform, and illustrated layouts.
- Align to shared edges: row text, thumbnails, and headings start on the same left edge, and right-hand labels end on the same right edge.
- The hero's floor line is full width and dark ink: flat under the studio, with a slight, playful wave to the left and past the mic stand. Keep the wave subtle. Rejected: a dip, cutting it short, moving the portrait on scroll, a tinted floor instead of a line, fading ends, a loop, a cable attached to the camera, and props on the line. The only link is the dog: she looks down toward Guil while the page is scrolled to About.
- The hero is framed as one scene: on desktop it fits a laptop window (about 780px tall) with the floor line and the dog showing, and the camera stands over the first line of the bio.
- The hero drawing moves a little: the mic sways, the camera tilts, the dog looks up, wags, and blinks. Movements are brief, answer an arrival or a pointer, and are switched off for reduced motion. Don't add constant or looping motion beyond the rare blink and ear flick and her occasional, randomly timed wag.
- The footer lamp follows the mouse up and down while it is over the words (it glides, never jerks), then returns to the desk. Its light (`.lamplight`) is a separate layer: flat with crisp edges, like the drawing, and fading out only at its far end. A soft, glowing beam was tried and rejected as out of style. The sleeping dog wakes for about five seconds when the light comes back to her. Neither happens on touch screens or with reduced motion on.
- No em dashes in copy.
- No monospace, code, or terminal motifs. No pulsing or decorative dots. No background grids or line patterns. No generic "AI startup" look (terracotta on cream, mono uppercase eyebrows, cursor glows).
- No stats that reveal age, such as years of experience.
- Respect `prefers-reduced-motion`.
- Keep the accessibility patterns: `aria-label` on icon-only links, `aria-expanded`/`aria-controls` on the toggle, visible focus styles, meaningful `alt` text.
- Layout must work down to ~375px wide with no horizontal scroll.

## Before you finish

1. Serve locally and load the page. The console should show no errors.
2. Check a ~375px mobile width.
3. If you touched the courses lists or `script.js`, click "View all courses" and back.
4. If you touched videos, click a list item and confirm it plays in place. Test on `localhost`: YouTube refuses embeds on pages opened from disk (`file://`).
5. Confirm `llms.txt` still matches the page, and that the JSON-LD still parses.

## Git

Short, lowercase commit messages that match the history, such as `add new course`, `update bio`, or `update links`.
