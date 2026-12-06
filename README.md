# CalCompute · Equity Access — Project Board

An interactive sprint board for the Policy Innovation Lab project **"Building an equitable access framework for CalCompute"** (Carnegie Mellon, Fall 2026).

**Live:** https://durismu.github.io/calcompute-board/

## What's inside

- **58 cards** seeded from six sprint plans, six retros, the Project Overview, MVP Planning, User Research Findings and the 11/18 team meeting notes.
- **Three views**
  - **By week** — one column per sprint (W1–W6), cards grouped by track.
  - **By track** — Research · Product & Prototype · Partner & Stakeholders · Ops & Delivery · Presentation & Handoff.
  - **By status** — Queued · In progress · Blocked · Done.
- **This-week focus** — current sprint progress, open items and owners front and centre.
- **Editing** — click a card to edit, drag it to another week / track / status, add new cards.
- **Filters** — search, filter by owner.
- **Partner view** — one click to hide every editing affordance for clean screenshots.
- **Export / import JSON** — the whole board is portable.

Everything is a single static `index.html`: no build step, no dependencies, no tracking.

## Data model

The seed lives in `index.html`:

```js
{
  id: 'c42',
  title: 'Directory prototype + public demo link',
  lane: 'product',          // research | product | partner | ops | comms
  week: 'w5',               // w1 … w6
  status: 'done',           // todo | doing | blocked | done
  owner: 'jiaxiao',         // all | kampe | jiaxiao | fernando
  evidence: 'Explorer V4 (HTML)',
  url: 'https://docs.google.com/…',
  ac: 'Acceptance criteria',
  notes: 'Context / retro quote'
}
```

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser.

## Deploy

Static site: publish the repository root with GitHub Pages (`main` → `/`).

## Editing & persistence (important)

Edits autosave to **the visitor's own browser** via `localStorage`. That means:

- Your edits are yours only; reloading keeps them, another device does not.
- The partner and professor opening the link see the published board, and any edits they make stay on their device.

For **shared editing**, swap the storage layer:

1. **Google Sheet + Apps Script** (recommended for this team) — the sheet is the source of truth and ordinary Drive sharing controls who can edit.
2. **Firebase / Supabase** — real accounts and roles.

Until then, use **Export JSON** as the source of truth and re-import it before publishing.

## Team

Kampe Rushoka · Jiaxiao Mu · Fernando Rocha Rosario

Partner: CalCompute Consortium. Course: Policy Innovation Lab, Heinz College, Carnegie Mellon University.

## License

Code released under the [MIT License](LICENSE). Project content and research data belong to the authors.
