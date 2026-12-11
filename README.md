# OnCall promotional website

The public homepage for **OnCall by CyberPatient**, a virtual hospital where medical students practise on real CyberPatient patients and get feedback from their professor after every visit. This repository holds the beta homepage ("Version: Outcome-led").

It is a single responsive page: the nav with the looping logo, the hero, Why OnCall, the journey (ward message, conversation, exam, debrief), Try a moment, the six skills radar, the path to a certificate, the beta and the join form, questions and the footer. Motion arrives as each section scrolls into view; the Pause button in the nav stops it, and `prefers-reduced-motion` shows every end state at once.

## Run it

Needs Node 18 or later.

```
npm install
npm run dev      # http://localhost:5300
npm run build    # type-checks, then writes dist/
npm run preview  # serves dist/ on http://localhost:5300
```

## How it is built

- Vite + TypeScript, no UI or state library.
- The design is made on the OnCall design canvas, from `genOutcome.js` in the design folder. `npm run sync` (`scripts/sync-board.mjs`) pulls the latest board (`../round12/Outcome.dc.html`) into the site:
  - `src/board/template.html`: the page's markup with `{{holes}}` and `<sc-for>` loops.
  - `src/board/component.js`: the page's behaviour (state, scroll reveals, Try a moment, the join form, Pause).
  - `index.html`: the board's styles in the head and the first frame prerendered, so the page shows before any script runs.
  - The canvas's image links are swapped for the files in `public/img` through `scripts/blob-map.json`. A new image on the canvas stops the sync with its id: add the file under `public/img` and its id to the map.
- `src/runtime.ts` hosts the board: the page's `setState` re-renders the template and patches the live DOM in place, so elements keep their identity (transitions run) and what a visitor types stays typed.
- Don't edit the files in `src/board/` or `index.html` by hand; change the design, then sync.

## Not built yet (front end only)

- **Join the beta** checks the email address and shows the joined state and the beta pass. Nothing is sent or stored: the form needs an endpoint (a sign-up list or CRM) before launch.
- **Sign in** points at `#signin`; it needs the OnCall app's sign-in address.
- Partner logos and patient portraits are real; the student quote and other placeholder copy are marked on the page.

## Assets still needed

The page shows a striped "Asset needed · A#" box where each one goes.

| # | Asset | Format | On the page |
|---|---|---|---|
| A1 | Photo: a medical student studying late, lit by a laptop | JPG · 2880 × 1600 · dark and calm, the person on the right, room for words on the left | Why OnCall, behind the lines |
| A2 | 12 rotation illustrations, one set in one style | SVG · one per rotation · drawn on a 160 × 120 frame, line or flat, in the rotation's colour | What you'll learn |
| A3 | Portrait and details of a CyberPatient clinician (4 of them) | JPG · 1200 × 1500 · plain background · with name, role and school | Parked: the doctors section is not on the beta page |
| A4 | Video: a medical student talks about their first patients on OnCall | MP4 · 1920 × 1080 · 30–60 s · captions burned in · a poster frame of their face | The student story |

## Images in `public/img`

`faces/` and `figures/`: CyberPatient patient portraits and cut-outs. `patient/`: talking sprites and the ward's faces sheet. `exam/`: exam close-ups. `scene/`: room, X-ray and professor's office photos. `people/`: nurse and professor avatars. `rotations/`: rotation icons. `partners/`: logos of institutions CyberPatient has worked with. `brand/`: the OnCall lockup.
