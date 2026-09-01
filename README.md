# DevKit

A client-side developer toolbox with 80+ utilities running entirely in your browser. No servers, no accounts, no network calls.

## Features

- **Formats & Data** — JSON formatter/diff, YAML/XML/SQL converters, markdown, semver, gitignore generator
- **Text** — case converter, word counter, regex tester, slug generator, lorem ipsum, SEO tools
- **CSS & Frontend** — CSS beautifier, colour picker, unit converter, gradient/box-shadow generators, SVG optimizer
- **Crypto & Security** — hash generator, HMAC, JWT decoder, TOTP, password strength, chmod calculator
- **Generators** — password, UUID/NanoID/ULID, QR/barcode, fake data, commit message builder
- **Network & Web** — CIDR calculator, URL parser, DNS lookup, HTTP request builder, cURL converter
- **Time & Math** — Unix timestamp, cron parser, world clock, stopwatch/timer, pomodoro, base converter
- **Images & Media** — image compressor/cropper/merger, colour palette extraction, EXIF viewer, base64 image

## Getting Started

Open `index.html` in any modern browser. That's it — no build step, no dependencies.

```bash
# Optional: serve locally
python3 -m http.server 8000
# then open http://localhost:8000
```

## Usage

- Press `/` to open the command palette for quick tool search
- Click the star icon on any tool to add it to favourites
- Toggle light/dark theme from the header

## Tech

Vanilla JavaScript, HTML, CSS. Zero dependencies. All algorithms (MD5, SHA, QR, barcodes) implemented from scratch.

## License

MIT
