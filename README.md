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

## Shared editing (Google Sheet + Apps Script)

The board ships with a **Cloud** connector: one Google Sheet becomes the source of truth and
everyone with the link sees the same cards. Viewing needs no account; editing is unlocked with
an edit code (or an allow-listed Google account).

Follow **[SETUP.md](SETUP.md)** — about 5 minutes, one Google account. The board's **Cloud**
dialog also contains the backend code and a one-click **Copy Code.gs**.

Until you connect it, edits autosave to the visitor's own browser via `localStorage`.
**Export JSON** is always available as a portable backup.

## Team

Kampe Rushoka · Jiaxiao Mu · Fernando Rocha Rosario

Partner: CalCompute Consortium. Course: Policy Innovation Lab, Heinz College, Carnegie Mellon University.

## License

Code released under the [MIT License](LICENSE). Project content and research data belong to the authors.
