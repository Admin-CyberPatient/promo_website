# OnCall promotional website

The public website for **OnCall by CyberPatient**, a virtual hospital where medical students see lifelike patients from 12 rotations, with their professor beside them, and get feedback after every visit. It promotes the free beta (21 Dec 2026 to 20 Jan 2027).

Four pages:

- `/` the homepage: hero with patients you can tap, why OnCall (three statements over photos), a visit from history to debrief, **Try a visit** (talk, examine with the hand tools, order tests, open the patient chart), the six skills of a doctor (radar looping through the rotations, certificate per rotation), the beta and questions.
- `/the-beta/` how the beta works: the timeline, the test version that nothing carries over from, and questions.
- `/about/` the CyberPatient story, team and partners.
- `/research/` publications and the Expert Series.

Motion starts as each section scrolls into view. **Pause motion** in the footer stops it, and `prefers-reduced-motion` shows every end state at once. Phones get their own layouts (menu panel, story-card statements, rotation picker).

## Run it

Needs Node 18 or later.

```
npm install
npm run dev      # http://localhost:5300
npm run build    # type-checks, then writes dist/
npm run preview  # serves dist/ on http://localhost:5300
```

## How it is built

- Vite + TypeScript, no UI or state library. No backend, no AI, nothing collected on this site.
- The design is generated from `genOutcome.js` (homepage sections, shared header and footer) and `genSite.js` (pages) in the design folder. `npm run sync` (`scripts/sync-board.mjs`) pulls the boards (`../round12/Site*.dc.html`) into the site:
  - `src/pages/<page>/template.html` and `component.js`: each page's markup and behaviour.
  - `index.html`, `the-beta/`, `about/`, `research/`: each page's styles and first frame prerendered, with its title, description and share tags.
  - The canvas's image links are swapped for the files in `public/img` through `scripts/blob-map.json`. A new image on the canvas stops the sync with its id: add the file under `public/img` and its id to the map.
- Interactive parts are plain TypeScript in `src/`: `visitDemo.ts` (Try a visit), `skillsDemo.ts` (six skills), `loopVisits.ts` (hero), `phoneMenu.ts`, `scrollbar.ts`.
- `src/runtime.ts` hosts each page: `setState` re-renders the template and patches the live DOM in place, so elements keep their identity (transitions run). Elements marked `data-own` are left to their own script.
- Don't edit the generated files by hand; change the design, then sync.

## Links out

- **Join the beta** goes to the beta app's registration, https://v2-dev.cyberpatient.ca/register.
- **Sign in** goes to https://v2-dev.cyberpatient.ca/oncall.
- The footer links CyberPatient's privacy policy, https://cyberpatient.ca/privacy-policy.

## Share previews

`public/og-image.jpg` (the hero, 1200 × 628) is the picture shown when a page's link is pasted into a chat or social post. Its full address is filled in at build time from Vercel's production domain; set `SITE_URL` (for example `https://oncall.cyberpatient.ca`) to use another domain.

## Images in `public/img`

`faces/` and `figures/`: CyberPatient patient portraits and cut-outs. `patient/`: talking sprites and the ward's faces sheet. `exam/`: exam views and the hand tools. `scene/`: the why statements' photos and rooms. `people/`: nurse and professor. `rotations/`: rotation art. `research/` and `about/`: the Research and About us pages. `partners/`: logos of institutions CyberPatient has worked with. `brand/`: the OnCall lockup.
