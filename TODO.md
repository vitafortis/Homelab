# TODO

Parked on 6 December 2026 to get back to Vigil. Nothing here is served: `design/` and this file aren't copied into the image.

## Narrative (next)

The case study still leans too hard on AI and reads defensively. Target audience: **security peers**.

New direction (6 Dec): a discussion of AI-assisted engineering and build vs. buy (when SaaS is right, the tradeoffs). The working draft is in `design/narrative.md`.

- [ ] Write the "why" in my own words (what pushed me to self-host this way). Everything below hangs off it.
- [ ] Rewrite `templates/case-study.html` and the homepage hero to this outline:
  1. Hero: the why. Self-hosting usually trades convenience for exposure; I wanted both.
  2. Threat model: what's protected, from whom, and the four rules.
  3. Ten gaps: each problem, and the control the app adds or the exposure it removes (`need` in `content/apps/*.json`).
  4. Architecture and controls: the lab diagram and the security summary.
  5. How it's built: one section. Claude Code is part of the toolchain, under the same controls. Numbers become a side note.
  6. Known gaps: a short ranked backlog with fixes, replacing "What went wrong".
- [ ] Re-check every `need` line; name alternatives I actually evaluated where I can.

## Logos

New Saga and Atrium logos in the family style (32×32 dark hue tile, ring r10, white glyph). Options are in `design/logo-options/` (`sheet-1.png`, `sheet-2.png`).

- [ ] Saga: pick one. Wanted something more fitting the name. Leaning D (scroll); E (longship) is the alternative. A–C were too generic; F reads as a gravestone.
- [ ] Atrium: pick one. Leaning G (door with tiles); E (portico) is the alternative. D reads as a CPU chip.
- [ ] Copy the pick to `assets/logos/<app>.svg`, rebuild, and decide whether it also goes into the Saga and Atrium repos.

## Pipeline and security pages

- [ ] Is GitGuardian connected to the vitafortis repos? If so, the pipeline card should say "vitafortis and Armistice-Group repos".
- [ ] When Semgrep and Trivy are added to vitafortis, drop the "vitafortis next" chips in `templates/pipeline.html` and update `templates/analysis.html`.

## Elsewhere (need a go-ahead each)

- [ ] Debrief README: the NFS example uses a real-looking IP.
- [ ] Lanthorn `run.mjs`: scrub addresses.
- [ ] Atrium: bundled Lanthorn icon is the old one.
- [ ] Merge the open leak-fix and rename PRs in the app repos.
- [ ] Point nmkoester.com through Pangolin at port 3090, SSO off.
