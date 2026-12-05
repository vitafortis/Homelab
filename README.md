# Homelab

The site for my homelab: how it grew, the problem each app solves, the network layout, and the gaps that are left.

It's plain static files (`index.html` and `assets/`) with no build step, served by an unprivileged nginx in a small image.

## Run it

```sh
curl -fsSLO https://raw.githubusercontent.com/vitafortis/Homelab/main/compose.yaml
docker compose up -d    # http://<host>:3090
```

The image is `ghcr.io/vitafortis/homelab` (amd64 and arm64), published on every push to `main`. Point your reverse proxy (or a Pangolin resource) at port 3090. The container runs read-only as a non-root user and sends basic security headers.

To preview without Docker: `python3 -m http.server 8000`.

## Updating

The pages are generated, and the output is committed:

- `content/apps/<slug>.json`: each app's story, features, screenshots and gaps (see `content/SCHEMA.md`).
- `content/stats.json`: the case study's numbers (commits, pull requests, first commits per repo). Refresh it from GitHub before a rebuild if you want current figures.
- `templates/`: one file per page (home, case study, journey, architecture, pipeline, security analysis) plus the shared diagrams (`lab.html`, `network.html`, `sdlc.html`).
- `node scripts/build.mjs` writes the top-level pages and `apps/<slug>.html`. No dependencies.

Screenshots are 2x renders of demo data, kept at 2400px and 1200px wide (`srcset` picks one). Nothing in them may show an IP address, a real domain, an email address or anything from the real lab. Logos come from each app's `docs/logo.svg`; Pangolin's and Arcane's are their projects' own.
