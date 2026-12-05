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

Screenshots come from each app's `docs/screenshots`, converted to WebP at 1600px or less; logos from each app's `docs/logo.svg`. Edit `index.html`, push, and pull the new image.
