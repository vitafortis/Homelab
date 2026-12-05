# Homelab

The site for my homelab: how it grew, the problem each app solves, the network layout, and the gaps that are left.

It's plain static files (`index.html` and `assets/`), with no build step. Host it anywhere that serves files.

```sh
# preview locally
python3 -m http.server 8000

# or as a container
docker build -t homelab-site . && docker run -d -p 8080:80 homelab-site
```

Screenshots come from each app's own `docs/screenshots`, converted to WebP at 1600px or less. Logos come from each app's `docs/logo.svg`.
