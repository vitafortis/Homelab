# content/apps/<slug>.json

One file per app; scripts/build.mjs turns each into apps/<slug>.html. Plain text everywhere except
fields marked (html), which may use <code>, <b> and <a href> only.

{
  "slug": "lanthorn",                       // file and URL name
  "name": "Lanthorn",
  "hue": 292,                               // the app's OKLCH hue
  "logo": "lanthorn.svg",                   // in assets/logos/
  "repo": "https://github.com/vitafortis/lanthorn",
  "docs": "https://…" | null,
  "when": "October 2026",
  "tagline": "A database console for the homelab.",
  "problem": "(html) 1–3 sentences, first person, the annoyance that started it",
  "fix": "(html) 1–3 sentences, what it does about it",
  "need": "(html) one sentence, what I needed that I couldn’t find off the shelf (shown on the case study)",
  "summary": "(html) one paragraph, 3–5 sentences, what it is and who it's for",
  "features": [ { "title": "Read-only by default", "text": "(html) 1–2 sentences" } ],   // 6–10
  "shots": [                                // 4–8, best first; first is the hero
    { "file": "overview", "alt": "what the image shows", "caption": "short caption", "phone": false }
  ],
  "connects": [ { "to": "Arcane API", "why": "find databases in compose projects" } ],  // what it talks to
  "security": [ "(html) one control per item" ],                                         // 3–6
  "run": { "port": 3030, "image": "ghcr.io/vitafortis/lanthorn", "notes": "(html) one or two sentences" },
  "limits": [ "(html) honest gaps or dependencies" ]                                    // 2–5
}

Screenshots: assets/shots/<slug>/<file>.webp (2400px wide, or the source width if smaller; quality 86)
and assets/shots/<slug>/<file>-1200.webp (1200px wide). Phone shots ("phone": true): the source width (780px for a 390px phone at 2x) and 600px wide (-600).
Sources must be 2x renders. Nothing in an image may show an IP address, a real domain or hostname,
an email address, a real person's name, a token or key, or anything from the owner's real lab.
