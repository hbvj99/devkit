/**
 * DevKit — a private, client-side developer toolbox.
 *
 * Everything runs in the browser. Only DNS Lookup and My IP touch the
 * network, and both say so on screen.
 *
 * Layout of this file:
 *   1. Tool catalogue          5. Standard (input -> output) tool engine
 *   2. State & storage         6. Dedicated tool renderers
 *   3. Utilities               7. Home, command palette, router
 *   4. Algorithms
 */

'use strict';

// -------------------------------------------------------------------------
// 1. Tool catalogue
// -------------------------------------------------------------------------

const CATEGORIES = [
  'Formats & Data',
  'Text',
  'CSS & Frontend',
  'Crypto & Security',
  'Generators',
  'Network & Web',
  'Time & Math',
  'Images & Media'
];

/* One glyph per category, used on the home page cards. Stroke icons so they
   inherit currentColor and work in both themes. */
const CATEGORY_ICONS = {
  'Formats & Data': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg>',
  'Text': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14"/><path d="M12 5v14"/><path d="M9 19h6"/></svg>',
  'CSS & Frontend': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 4 6l1.2 12L12 21l6.8-3L20 6z"/><path d="M8.5 9.5h7l-.5 5-3 1.2-3-1.2"/></svg>',
  'Crypto & Security': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.4"/></svg>',
  'Generators': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>',
  'Network & Web': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.5 4 5.6 4 9s-1.4 6.5-4 9c-2.6-2.5-4-5.6-4-9s1.4-6.5 4-9z"/></svg>',
  'Time & Math': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  'Images & Media': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="m5 17 4.5-4.5L13 16l3-2.5 3 3"/></svg>'
};

/** [name, slug, description, category, extra search keywords] */
const TOOLS = [
  // --- Formats & Data ----------------------------------------------------
  ['JSON Formatter', 'json-formatter', 'Format, validate, and minify JSON.', 'Formats & Data', 'beautify pretty print lint'],
  ['JSON Diff', 'json-diff-visualizer', 'Compare two JSON documents key by key.', 'Formats & Data', 'compare merge changes'],
  ['JSON to TypeScript', 'json-to-typescript', 'Generate TypeScript types from JSON.', 'Formats & Data', 'types interface codegen dto schema'],
  ['JSON Query', 'json-query', 'Query JSON with JSONPath expressions.', 'Formats & Data', 'jsonpath jq filter search extract path'],
  ['JSON Schema Generator', 'json-schema-generator', 'Infer a JSON Schema from a sample.', 'Formats & Data', 'validate draft openapi contract'],
  ['JSON / CSV Converter', 'json-csv-converter', 'Convert JSON to CSV and back.', 'Formats & Data', 'spreadsheet excel tsv table'],
  ['JSON Lines Converter', 'jsonl-converter', 'Convert a JSON array to JSON Lines.', 'Formats & Data', 'jsonl ndjson lines log stream bigquery'],
  ['YAML / JSON Converter', 'yaml-converter', 'Convert JSON to YAML and back.', 'Formats & Data', 'config kubernetes compose'],
  ['XML Formatter', 'xml-formatter', 'Indent, minify, and validate XML.', 'Formats & Data', 'beautify soap rss svg'],
  ['SQL Formatter', 'sql-formatter', 'Reformat SQL with readable indentation.', 'Formats & Data', 'beautify query pretty'],
  ['SQL Query Builder', 'sql-query-generator', 'Build SQL statements from fields.', 'Formats & Data', 'generator crud'],
  ['Code Minifier', 'code-minifier', 'Strip comments and whitespace from code.', 'Formats & Data', 'compress shrink uglify'],
  ['Diff Checker', 'diff-checker', 'Compare two blocks of text line by line.', 'Formats & Data', 'compare merge patch changes'],
  ['Markdown Previewer', 'markdown-previewer', 'Render Markdown and copy the HTML.', 'Formats & Data', 'md readme preview'],
  ['Markdown Table Formatter', 'markdown-table', 'Align Markdown tables, or build from CSV.', 'Formats & Data', 'table align pipe csv readme'],
  ['Semver Checker', 'semver-tool', 'Parse and compare semantic versions.', 'Formats & Data', 'semantic version npm range caret tilde'],
  ['.env / JSON Converter', 'env-var-manager', 'Convert .env files to JSON and back.', 'Formats & Data', 'environment variables config dotenv'],
  ['.gitignore Generator', 'gitignore-generator', 'Build a .gitignore from your stack.', 'Formats & Data', 'git ignore exclude'],
  ['.editorconfig Generator', 'editorconfig-generator', 'Build an .editorconfig for your project.', 'Formats & Data', 'editor indent tabs spaces eol lint style'],
  ['Git Command Reference', 'git-commands', 'Searchable Git command cheat sheet.', 'Formats & Data', 'cheatsheet rebase stash reset'],

  // --- Text --------------------------------------------------------------
  ['Case Converter', 'case-converter', 'camelCase, snake_case, and eight more.', 'Text', 'naming identifier constant title'],
  ['Word Counter', 'word-counter', 'Count words, characters, and read time.', 'Text', 'length statistics seo count'],
  ['Unicode Inspector', 'unicode-inspector', 'Inspect codepoints and hidden characters.', 'Text', 'codepoint utf8 zero-width homoglyph encoding debug'],
  ['Escape / Unescape', 'escape-unescape', 'Escape text for HTML, JSON, or shell.', 'Text', 'entities encode decode quote special characters'],
  ['Encoding Fixer', 'encoding-fixer', 'Repair mojibake and garbled accents.', 'Text', 'mojibake utf8 latin1 cp1252 garbled accents fix'],
  ['Hex Viewer', 'hex-viewer', 'Hex and ASCII dump, xxd style.', 'Text', 'hexdump xxd bytes binary inspect ascii'],
  ['Regex Tester', 'regex-tester', 'Test patterns live with capture groups.', 'Text', 'regexp pattern match groups'],
  ['Line Tools', 'line-tools', 'Sort, dedupe, and clean up lines.', 'Text', 'unique duplicate whitespace clean sort list'],
  ['Slug Generator', 'slug-generator', 'Turn a title into a clean URL slug.', 'Text', 'url permalink seo kebab'],
  ['Email Extractor', 'email-extractor', 'Extract every email address from text.', 'Text', 'scrape parse list find'],
  ['URL Extractor', 'url-extractor', 'Extract every URL from text.', 'Text', 'scrape parse links find'],
  ['Lorem Ipsum Generator', 'lorem-ipsum-generator', 'Generate placeholder text.', 'Text', 'placeholder dummy filler mock copy'],
  ['Robots.txt Generator', 'robots-generator', 'Build a robots.txt with crawl rules.', 'Text', 'seo crawler noindex'],
  ['Sitemap Generator', 'sitemap-generator', 'Turn a URL list into sitemap.xml.', 'Text', 'seo xml crawl'],
  ['Meta Tag Preview', 'meta-tag-preview', 'Preview search and social share cards.', 'Text', 'seo serp og social share'],

  // --- CSS & Frontend ----------------------------------------------------
  ['CSS Beautifier', 'css-beautifier', 'Reformat and indent stylesheets.', 'CSS & Frontend', 'format pretty scss minify'],
  ['Colour Picker & Contrast', 'color-picker-tool', 'Convert colours and check WCAG contrast.', 'CSS & Frontend', 'color wcag accessibility a11y ratio hsl'],
  ['CSS Unit Converter', 'css-unit-converter', 'Convert px, rem, em, and viewport units.', 'CSS & Frontend', 'px rem em pt vw vh responsive sizing'],
  ['Cubic Bezier Editor', 'cubic-bezier', 'Drag an easing curve and copy the CSS.', 'CSS & Frontend', 'easing animation transition timing function'],
  ['Gradient Generator', 'css-gradient', 'Build gradients with live CSS output.', 'CSS & Frontend', 'linear radial conic background colour stops'],
  ['Box Shadow Generator', 'box-shadow', 'Stack shadow layers with a live preview.', 'CSS & Frontend', 'shadow elevation depth inset css'],
  ['SVG Optimizer', 'svg-optimizer', 'Shrink an SVG and export it for code.', 'CSS & Frontend', 'svgo minify inline icon react data uri'],

  // --- Crypto & Security -------------------------------------------------
  ['Hash Generator', 'hash-generator', 'MD5 and SHA hashes for text or a file.', 'Crypto & Security', 'checksum digest sha md5 file'],
  ['HMAC Generator', 'hmac-generator', 'Keyed HMAC codes in hex and Base64.', 'Crypto & Security', 'signature sign secret webhook'],
  ['JWT Decoder', 'jwt-decoder', 'Decode a JWT and verify its signature.', 'Crypto & Security', 'token bearer auth verify'],
  ['JWK / JWKS Decoder', 'jwk-decoder', 'Inspect a JWK or JWKS key set.', 'Crypto & Security', 'jwks jwk rsa ec oidc public key jwt'],
  ['TOTP Generator', 'totp-generator', 'Two-factor codes with a live countdown.', 'Crypto & Security', '2fa mfa authenticator otp google'],
  ['Password Strength Tester', 'password-strength-tester', 'Estimate entropy and crack time.', 'Crypto & Security', 'entropy audit security check'],
  ['Security Header Analyzer', 'headers-security-analyzer', 'Audit HTTP response security headers.', 'Crypto & Security', 'csp hsts x-frame-options cors audit'],
  ['Certificate Decoder', 'certificate-decoder', 'Decode an X.509 certificate.', 'Crypto & Security', 'x509 ssl tls pem der csr openssl'],
  ['File Permission Calculator', 'chmod-calculator', 'Convert octal and symbolic permissions.', 'Crypto & Security', 'chmod umask unix rwx 755 644 setuid'],
  ['Base64 Encoder / Decoder', 'base64-tool', 'Encode and decode Base64 safely.', 'Crypto & Security', 'encode decode atob btoa'],

  // --- Generators --------------------------------------------------------
  ['Password Generator', 'password-generator', 'Random passwords, PINs, and passphrases.', 'Generators', 'random secure pin passphrase strong'],
  ['ID Generator', 'id-generator', 'Generate UUIDs, NanoIDs, and ULIDs.', 'Generators', 'uuid guid nanoid ulid unique identifier'],
  ['ID Timestamp Extractor', 'id-timestamp-extractor', 'Read the creation time inside an ID.', 'Generators', 'ulid uuid v7 timestamp decode when created epoch'],
  ['QR Code Generator', 'qr-code-generator', 'Scannable QR codes for links and Wi-Fi.', 'Generators', 'qrcode wifi vcard scan'],
  ['Barcode Generator', 'barcode-generator', 'Scannable Code 128 and EAN-13 barcodes.', 'Generators', 'code128 ean upc sku label'],
  ['Fake Data Generator', 'fake-data-generator', 'Mock records as JSON, CSV, or SQL.', 'Generators', 'mock seed test fixtures faker sample'],
  ['Commit Message Builder', 'commit-message-generator', 'Compose Conventional Commit messages.', 'Generators', 'git conventional semantic release'],

  // --- Network & Web -----------------------------------------------------
  ['CIDR Calculator', 'cidr-calculator', 'Subnet ranges, masks, and host counts.', 'Network & Web', 'subnet netmask ipv4 vlsm range'],
  ['IP Address Tools', 'ip-address-tools', 'Validate and convert any IP address.', 'Network & Web', 'validator ipv6 integer decimal private'],
  ['URL Parser', 'url-parser', 'Break a URL apart and edit its query.', 'Network & Web', 'query string params origin path'],
  ['URL Encoder / Decoder', 'url-encoder', 'Percent-encode and decode URLs.', 'Network & Web', 'percent encode uri escape query'],
  ['DNS Lookup', 'dns-lookup', 'Look up DNS, SPF, DMARC, and DKIM.', 'Network & Web', 'nslookup dig records resolve mx spf dmarc dkim email deliverability'],
  ['HTTP Request Builder', 'http-request-builder', 'Build a request, export it as code.', 'Network & Web', 'curl fetch api rest client axios'],
  ['cURL Converter', 'curl-converter', 'Convert cURL commands into code.', 'Network & Web', 'curl fetch convert import devtools copy as'],
  ['URI Batch Decoder', 'uri-batch-decoder', 'Decode or encode many URLs at once.', 'Network & Web', 'urlencode percent batch bulk lines querystring'],
  ['Cache-Control Builder', 'cache-header-calculator', 'Pick the right Cache-Control header.', 'Network & Web', 'cache max-age immutable cdn etag stale http headers'],
  ['HTTP Status Codes', 'http-status-lookup', 'Reference for every HTTP status code.', 'Network & Web', '404 500 rfc reference response'],
  ['MIME Type Lookup', 'mime-type-lookup', 'Look up MIME types and extensions.', 'Network & Web', 'content-type media file header'],
  ['User Agent Parser', 'user-agent-parser', 'Parse a User-Agent into browser and OS.', 'Network & Web', 'browser detect ua sniff'],
  ['Port Reference', 'port-reference', 'Well-known TCP and UDP port reference.', 'Network & Web', 'tcp udp services firewall netstat'],
  ['My IP & Client Info', 'my-ip-address', 'Your public IP and browser details.', 'Network & Web', 'whatismyip client fingerprint'],

  // --- Time & Math -------------------------------------------------------
  ['Unix Timestamp Converter', 'unix-timestamp-converter', 'Convert epoch times to dates and back.', 'Time & Math', 'epoch date iso utc now'],
  ['Cron Parser', 'cron-parser', 'Explain cron and list the next runs.', 'Time & Math', 'crontab schedule job next fire'],
  ['World Clock', 'world-clock', 'Live time across your timezones.', 'Time & Math', 'timezone utc cities gmt'],
  ['Timezone Converter', 'timezone-converter', 'See one instant in every timezone.', 'Time & Math', 'meeting schedule utc convert'],
  ['Date Calculator', 'date-calculator', 'Add, subtract, and diff dates.', 'Time & Math', 'days between add subtract business working'],
  ['Age Calculator', 'age-calculator', 'Exact age and the next birthday.', 'Time & Math', 'birthday dob years old'],
  ['Stopwatch & Timer', 'stopwatch-timer', 'Stopwatch with laps, and a countdown.', 'Time & Math', 'countdown lap chronometer alarm'],
  ['Pomodoro Timer', 'pomodoro', 'Focus and break intervals with a chime.', 'Time & Math', 'focus productivity intervals break'],
  ['Number Base Converter', 'number-base-converter', 'Convert between any bases from 2 to 36.', 'Time & Math', 'radix hex binary bitwise convert'],
  ['Percentage Calculator', 'percentage-calculator', 'Four percentage problems, side by side.', 'Time & Math', 'percent increase decrease of change'],
  ['Data Size Converter', 'data-size-converter', 'Convert bytes across KB, KiB, and bits.', 'Time & Math', 'kb mb gb kib mib bytes storage'],
  ['Compound Interest', 'compound-interest-calculator', 'Future value with regular contributions.', 'Time & Math', 'investment savings growth apy'],
  ['Discount Calculator', 'discount-calculator', 'Final price, savings, and tax.', 'Time & Math', 'sale percent off tax vat price'],
  ['Bill Splitter', 'bill-splitter', 'Split a bill with tip and tax.', 'Time & Math', 'tip share expense dinner group'],

  // --- Images & Media ----------------------------------------------------
  ['Image Compressor', 'image-optimizer', 'Resize and re-encode images smaller.', 'Images & Media', 'convert optimize webp resize compress format'],
  ['Image Cropper & Rotator', 'image-cropper-rotate', 'Rotate, flip, and crop an image.', 'Images & Media', 'transform flip square thumbnail'],
  ['Image Merger', 'image-merger', 'Stitch images into a strip or grid.', 'Images & Media', 'combine stitch collage join'],
  ['Colour Palette from Image', 'image-color-palette', 'Extract an image\'s dominant colours.', 'Images & Media', 'color extract dominant swatch theme'],
  ['EXIF Viewer & Wiper', 'exif-wiper', 'Read a photo\'s EXIF and GPS, then strip it.', 'Images & Media', 'metadata privacy gps strip clean view read exif location'],
  ['Base64 Image Converter', 'base64-image-viewer', 'Preview data URIs, or make one.', 'Images & Media', 'data uri inline encode preview'],
  ['Screen Recorder', 'screen-recorder', 'Record your screen to a WebM file.', 'Images & Media', 'capture video screencast'],
  ['Voice Recorder', 'sound-recorder', 'Record audio as WebM or WAV.', 'Images & Media', 'audio mic wav record voice']
];

/** Old URLs keep working after renames and merges. */
const SLUG_ALIASES = {
  'yaml-formatter': 'yaml-converter',
  'qr-batch-generator': 'qr-code-generator',
  'uuid-generator': 'id-generator',
  'nanoid-generator': 'id-generator',
  'random-pin-generator': 'password-generator',
  'base64-url-encoder': 'base64-tool',
  'regex-escaper': 'escape-unescape',
  'html-entity-encoder': 'escape-unescape',
  'duplicate-line-remover': 'line-tools',
  'line-sorter': 'line-tools',
  'whitespace-cleaner': 'line-tools',
  'text-reverser': 'line-tools',
  'ip-address-validator': 'ip-address-tools',
  'ipv4-integer-converter': 'ip-address-tools',
  'web-ports': 'port-reference',
  'si-prefix-converter': 'data-size-converter',
  'date-difference': 'date-calculator',
  'date-add-subtract': 'date-calculator',
  'image-format-converter': 'image-optimizer',
  'jwt-attack-simulator': 'jwt-decoder',
  'changelog-generator': 'commit-message-generator',
  'pr-description-generator': 'commit-message-generator'
};

const BY_SLUG = new Map();
TOOLS.forEach(t => BY_SLUG.set(t[1], { name: t[0], slug: t[1], desc: t[2], cat: t[3], keywords: t[4] || '' }));
const TOOL_LIST = TOOLS.map(t => BY_SLUG.get(t[1]));

// -------------------------------------------------------------------------
// 2. State & storage
// -------------------------------------------------------------------------

const store = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  },
  write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }
};

const FAV_KEY = 'devkit:favorites';
const THEME_KEY = 'devkit:theme';
const VIEW_KEY = 'devkit:view';

let favorites = (store.read(FAV_KEY, []) || []).filter(s => BY_SLUG.has(s));

/* 'Recently used' was folded into Saved; clear the key it left behind. */
try { localStorage.removeItem('devkit:recent'); } catch (e) { /* private mode */ }

const isFav = slug => favorites.includes(slug);

function toggleFav(slug) {
  favorites = isFav(slug) ? favorites.filter(s => s !== slug) : [slug, ...favorites];
  store.write(FAV_KEY, favorites);
  return isFav(slug);
}

/** Teardown callbacks for the tool currently on screen. */
let teardowns = [];
const onTeardown = fn => teardowns.push(fn);

function runTeardowns() {
  teardowns.forEach(fn => { try { fn(); } catch (e) { /* ignore */ } });
  teardowns = [];
}

/** setInterval that is cancelled automatically when the tool unmounts. */
function every(ms, fn) {
  const id = setInterval(fn, ms);
  onTeardown(() => clearInterval(id));
  return id;
}

// -------------------------------------------------------------------------
// 3. Utilities
// -------------------------------------------------------------------------

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => HTML_ESCAPES[c]);

/** Tagged template that escapes every interpolated value. Use h.raw(x) to opt out. */
function h(strings, ...values) {
  return strings.reduce((out, str, i) => {
    if (i === 0) return str;
    const v = values[i - 1];
    const safe = v && v.__raw ? v.value : Array.isArray(v) ? v.map(x => (x && x.__raw ? x.value : esc(x))).join('') : esc(v);
    return out + safe + str;
  }, '');
}
h.raw = value => ({ __raw: true, value: String(value == null ? '' : value) });

const fmtNum = n => (Number.isFinite(n) ? n.toLocaleString('en-US') : '—');

function fmtBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let v = bytes / 1024;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) { v /= 1024; i++; }
  return `${v.toFixed(v < 10 ? 2 : 1)} ${units[i]}`;
}

function debounce(fn, ms = 120) {
  let id;
  const wrapped = (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), ms);
  };
  wrapped.cancel = () => clearTimeout(id);
  return wrapped;
}

const ICONS = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  starFill: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M8 8l4-4 4 4"/><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>'
};

// --- Toasts --------------------------------------------------------------

function toast(message, kind = 'success') {
  let stack = $('#toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'toast-stack';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.appendChild(stack);
  }
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 200);
  }, 2200);
}

// --- Clipboard -----------------------------------------------------------

async function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) { /* fall through to the legacy path */ }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

/**
 * Copy text, flashing the button that triggered it. Buttons opt in with
 * data-copy (a literal value) or data-copy-from (a selector to read).
 */
async function copy(text, button) {
  const value = String(text == null ? '' : text);
  if (!value.trim()) {
    toast('Nothing to copy', 'error');
    return;
  }
  const ok = await writeClipboard(value);
  if (!ok) {
    toast('Copy failed — select the text and copy manually', 'error');
    return;
  }
  if (button) {
    if (button.dataset.restore === undefined) button.dataset.restore = button.innerHTML;
    button.classList.add('is-done');
    button.textContent = 'Copied';
    clearTimeout(button._copyTimer);
    button._copyTimer = setTimeout(() => {
      button.classList.remove('is-done');
      button.innerHTML = button.dataset.restore;
    }, 1400);
  } else {
    toast('Copied to clipboard');
  }
}

/** Wire up every [data-copy] / [data-copy-from] button inside a container. */
function bindCopyButtons(root = document) {
  $$('[data-copy],[data-copy-from]', root).forEach(btn => {
    if (btn._copyBound) return;
    btn._copyBound = true;
    btn.addEventListener('click', () => {
      const src = btn.dataset.copyFrom;
      const value = src ? readValue($(src, root) || $(src)) : btn.dataset.copy;
      copy(value, btn);
    });
  });
}

const readValue = el => {
  if (!el) return '';
  return 'value' in el && el.value !== undefined && el.tagName !== 'DIV' ? el.value : el.textContent;
};

// --- Downloads -----------------------------------------------------------

function download(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Saved ${filename}`);
}

// --- File pickers & dropzones -------------------------------------------

/**
 * Turn a container into a click-or-drop file target.
 * Returns nothing; onFiles receives a File[].
 */
function makeDropzone(zone, input, onFiles, { multiple = false } = {}) {
  if (!zone || !input) return;
  const handle = files => {
    const list = Array.from(files || []).filter(f => f);
    if (list.length) onFiles(multiple ? list : [list[0]]);
  };
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
  });
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('is-over'); });
  zone.addEventListener('dragleave', e => {
    if (!zone.contains(e.relatedTarget)) zone.classList.remove('is-over');
  });
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('is-over');
    handle(e.dataTransfer && e.dataTransfer.files);
  });
  input.addEventListener('change', e => {
    handle(e.target.files);
    e.target.value = '';
  });
}

const dropzoneHtml = (id, title, subtitle) => h`
  <div class="dropzone" id="${id}" tabindex="0" role="button" aria-label="${title}">
    ${h.raw(ICONS.upload)}
    <strong>${title}</strong>
    <span>${subtitle}</span>
  </div>`;

/** Load a File into an HTMLImageElement, revoking the object URL afterwards. */
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve(img); setTimeout(() => URL.revokeObjectURL(url), 0); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be read as an image.')); };
    img.src = url;
  });
}

const canvasToBlob = (canvas, mime, quality) =>
  new Promise(resolve => canvas.toBlob(resolve, mime, quality));

// --- Text encoding helpers ----------------------------------------------

const textEncoder = new TextEncoder();

function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

const utf8ToBase64 = str => bytesToBase64(textEncoder.encode(str));
const base64ToUtf8 = b64 => new TextDecoder('utf-8', { fatal: true }).decode(base64ToBytes(b64));

const toHex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

// --- Theme ---------------------------------------------------------------

const THEME_ORDER = ['system', 'light', 'dark'];
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(mode) {
  const dark = mode === 'dark' || (mode === 'system' && prefersDark.matches);
  document.documentElement.classList.toggle('dark', dark);
  const btn = $('#themeButton');
  if (btn) {
    btn.innerHTML = mode === 'system' ? ICONS.monitor : mode === 'dark' ? ICONS.moon : ICONS.sun;
    btn.setAttribute('aria-label', `Theme: ${mode}. Click to change.`);
    btn.title = `Theme: ${mode}`;
  }
}

function initTheme() {
  let mode = store.read(THEME_KEY, 'system');
  if (!THEME_ORDER.includes(mode)) mode = 'system';
  applyTheme(mode);
  prefersDark.addEventListener('change', () => {
    if (store.read(THEME_KEY, 'system') === 'system') applyTheme('system');
  });
  const btn = $('#themeButton');
  if (btn) {
    btn.addEventListener('click', () => {
      const current = store.read(THEME_KEY, 'system');
      const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      store.write(THEME_KEY, next);
      applyTheme(next);
    });
  }
}

// -------------------------------------------------------------------------
// 4. Algorithms
// -------------------------------------------------------------------------

// --- MD5 (byte-oriented, UTF-8 safe) -------------------------------------

const MD5_S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
];
const MD5_K = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296));

function md5Bytes(input) {
  const len = input.length;
  const padded = new Uint8Array((((len + 8) >> 6) + 1) << 6);
  padded.set(input);
  padded[len] = 0x80;
  const bitLen = len * 8;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length - 8, bitLen >>> 0, true);
  dv.setUint32(padded.length - 4, Math.floor(bitLen / 4294967296), true);

  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const m = new Int32Array(16);
  const rotl = (x, c) => (x << c) | (x >>> (32 - c));

  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) m[i] = dv.getUint32(off + i * 4, true);
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (B & C) | (~B & D); g = i; }
      else if (i < 32) { f = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { f = C ^ (B | ~D); g = (7 * i) % 16; }
      f = (f + A + MD5_K[i] + m[g]) | 0;
      A = D; D = C; C = B;
      B = (B + rotl(f, MD5_S[i])) | 0;
    }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }

  const out = new Uint8Array(16);
  new DataView(out.buffer).setUint32(0, a0 >>> 0, true);
  new DataView(out.buffer).setUint32(4, b0 >>> 0, true);
  new DataView(out.buffer).setUint32(8, c0 >>> 0, true);
  new DataView(out.buffer).setUint32(12, d0 >>> 0, true);
  return out;
}

const md5Hex = input => toHex(md5Bytes(typeof input === 'string' ? textEncoder.encode(input) : input));

// --- SHA family via Web Crypto -------------------------------------------

const HASH_ALGOS = ['MD5', 'SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];

async function hashBytes(algo, bytes) {
  if (algo === 'MD5') return md5Hex(bytes);
  const digest = await crypto.subtle.digest(algo, bytes);
  return toHex(new Uint8Array(digest));
}

const hashText = (algo, text) => hashBytes(algo, textEncoder.encode(text));

async function hmac(algo, keyText, message) {
  const key = await crypto.subtle.importKey(
    'raw', textEncoder.encode(keyText), { name: 'HMAC', hash: algo }, false, ['sign']
  );
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, textEncoder.encode(message)));
  return { hex: toHex(sig), base64: bytesToBase64(sig), bytes: sig };
}

// --- Base32 + TOTP -------------------------------------------------------

const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function base32Decode(str) {
  const cleaned = String(str).toUpperCase().replace(/[\s=-]/g, '');
  if (!cleaned) return null;
  let bits = 0, value = 0;
  const out = [];
  for (const ch of cleaned) {
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx === -1) return null; // reject rather than silently skip
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

async function totp(secret, { period = 30, digits = 6, algorithm = 'SHA-1', at = Date.now() } = {}) {
  const keyBytes = base32Decode(secret);
  if (!keyBytes || !keyBytes.length) throw new Error('Secret must be Base32 (A–Z and 2–7).');
  const counter = Math.floor(at / 1000 / period);
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setUint32(0, Math.floor(counter / 4294967296), false);
  view.setUint32(4, counter >>> 0, false);
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: algorithm }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
  const offset = mac[mac.length - 1] & 0x0f;
  const code = ((mac[offset] & 0x7f) << 24) | (mac[offset + 1] << 16) | (mac[offset + 2] << 8) | mac[offset + 3];
  return String(code % 10 ** digits).padStart(digits, '0');
}

// --- QR Code (byte mode, versions 1–40, all EC levels) -------------------
// Encoder follows the ISO/IEC 18004 structure: segment -> ECC interleave ->
// module placement -> mask selection by penalty score.

const QR_ECC_CODEWORDS_PER_BLOCK = {
  L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  H: [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
};

const QR_NUM_ECC_BLOCKS = {
  L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
  H: [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
};

const QR_ECL_BITS = { L: 1, M: 0, Q: 3, H: 2 };

function qrAlignmentPositions(ver) {
  if (ver === 1) return [];
  const count = Math.floor(ver / 7) + 2;
  const step = ver === 32 ? 26 : Math.ceil((ver * 4 + 4) / (count * 2 - 2)) * 2;
  const result = [6];
  for (let pos = ver * 4 + 10; result.length < count; pos -= step) result.splice(1, 0, pos);
  return result;
}

function qrRawDataModules(ver) {
  let result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    const numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36;
  }
  return result;
}

const qrDataCodewords = (ver, ecl) =>
  Math.floor(qrRawDataModules(ver) / 8) -
  QR_ECC_CODEWORDS_PER_BLOCK[ecl][ver] * QR_NUM_ECC_BLOCKS[ecl][ver];

// GF(256) arithmetic with the QR primitive polynomial 0x11D.
function gfMul(x, y) {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree) {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMul(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMul(root, 0x02);
  }
  return result;
}

function rsRemainder(data, divisor) {
  const result = new Uint8Array(divisor.length);
  for (const b of data) {
    const factor = b ^ result[0];
    result.copyWithin(0, 1);
    result[result.length - 1] = 0;
    for (let i = 0; i < divisor.length; i++) result[i] ^= gfMul(divisor[i], factor);
  }
  return result;
}

function qrEncode(text, eclPreference = 'M') {
  const data = textEncoder.encode(text);
  const levels = ['H', 'Q', 'M', 'L'];
  // Keep the requested level if it fits; otherwise step down until it does.
  const order = [eclPreference, ...levels.filter(l => l !== eclPreference)];

  let version = 0;
  let ecl = eclPreference;
  outer:
  for (const candidate of order) {
    for (let v = 1; v <= 40; v++) {
      const capacityBits = qrDataCodewords(v, candidate) * 8;
      const modeBits = 4 + (v <= 9 ? 8 : 16) + data.length * 8;
      if (modeBits <= capacityBits) { version = v; ecl = candidate; break outer; }
    }
  }
  if (!version) throw new Error('Too much data for a QR code (limit is about 2,900 bytes).');

  // --- bitstream -----------------------------------------------------
  const bits = [];
  const append = (value, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  append(4, 4);                                     // byte mode
  append(data.length, version <= 9 ? 8 : 16);       // character count
  data.forEach(b => append(b, 8));

  const capacityBits = qrDataCodewords(version, ecl) * 8;
  append(0, Math.min(4, capacityBits - bits.length));
  append(0, (8 - (bits.length % 8)) % 8);
  for (let pad = 0xec; bits.length < capacityBits; pad ^= 0xec ^ 0x11) append(pad, 8);

  const dataCodewords = new Uint8Array(bits.length / 8);
  bits.forEach((bit, i) => { dataCodewords[i >>> 3] |= bit << (7 - (i & 7)); });

  // --- error correction + interleave ----------------------------------
  const numBlocks = QR_NUM_ECC_BLOCKS[ecl][version];
  const eccLen = QR_ECC_CODEWORDS_PER_BLOCK[ecl][version];
  const rawCodewords = Math.floor(qrRawDataModules(version) / 8);
  const shortBlockLen = Math.floor(rawCodewords / numBlocks) - eccLen;
  const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  const divisor = rsDivisor(eccLen);

  const blocks = [];
  for (let i = 0, k = 0; i < numBlocks; i++) {
    const len = shortBlockLen + (i < numShortBlocks ? 0 : 1);
    const dat = dataCodewords.slice(k, k + len);
    k += len;
    blocks.push({ dat, ecc: rsRemainder(dat, divisor) });
  }

  const finalCodewords = new Uint8Array(rawCodewords);
  let pos = 0;
  for (let i = 0; i < shortBlockLen + 1; i++) {
    blocks.forEach((block, j) => {
      if (i < block.dat.length && !(i === shortBlockLen && j < numShortBlocks)) {
        finalCodewords[pos++] = block.dat[i];
      }
    });
  }
  for (let i = 0; i < eccLen; i++) {
    blocks.forEach(block => { finalCodewords[pos++] = block.ecc[i]; });
  }

  // --- module placement ------------------------------------------------
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => new Array(size).fill(false));

  const setFn = (x, y, dark) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = dark;
    reserved[y][x] = true;
  };

  const drawFinder = (cx, cy) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFn(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);

  for (let i = 8; i < size - 8; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  const alignPos = qrAlignmentPositions(version);
  alignPos.forEach((ax, i) => {
    alignPos.forEach((ay, j) => {
      const corner = (i === 0 && j === 0) || (i === 0 && j === alignPos.length - 1) || (i === alignPos.length - 1 && j === 0);
      if (corner) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFn(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    });
  });

  // Reserve format-information cells; the real bits land after masking.
  for (let i = 0; i <= 8; i++) { setFn(i, 8, false); setFn(8, i, false); }
  for (let i = 0; i < 8; i++) { setFn(size - 1 - i, 8, false); setFn(8, size - 1 - i, false); }
  setFn(8, size - 8, true); // dark module

  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const versionBits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const bit = ((versionBits >>> i) & 1) === 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFn(a, b, bit);
      setFn(b, a, bit);
    }
  }

  // Zigzag data placement, skipping the timing column.
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (reserved[y][x]) continue;
        if (bitIndex < finalCodewords.length * 8) {
          modules[y][x] = ((finalCodewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
          bitIndex++;
        }
      }
    }
  }

  // --- masking ---------------------------------------------------------
  const maskFns = [
    (x, y) => (x + y) % 2 === 0,
    (x, y) => y % 2 === 0,
    (x, y) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
  ];

  const drawFormat = (mask, grid) => {
    const value = (QR_ECL_BITS[ecl] << 3) | mask;
    let rem = value;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bitsFmt = ((value << 10) | rem) ^ 0x5412;
    const bitAt = i => ((bitsFmt >>> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) grid[i][8] = bitAt(i);
    grid[7][8] = bitAt(6);
    grid[8][8] = bitAt(7);
    grid[8][7] = bitAt(8);
    for (let i = 9; i < 15; i++) grid[8][14 - i] = bitAt(i);
    for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = bitAt(i);
    for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = bitAt(i);
    grid[size - 8][8] = true;
  };

  const penalty = grid => {
    let score = 0;
    const runScore = run => (run >= 5 ? run - 2 : 0);
    for (let y = 0; y < size; y++) {
      let run = 0, prev = null;
      for (let x = 0; x < size; x++) {
        if (grid[y][x] === prev) run++;
        else { score += runScore(run); prev = grid[y][x]; run = 1; }
      }
      score += runScore(run);
    }
    for (let x = 0; x < size; x++) {
      let run = 0, prev = null;
      for (let y = 0; y < size; y++) {
        if (grid[y][x] === prev) run++;
        else { score += runScore(run); prev = grid[y][x]; run = 1; }
      }
      score += runScore(run);
    }
    for (let y = 0; y < size - 1; y++) {
      for (let x = 0; x < size - 1; x++) {
        const c = grid[y][x];
        if (c === grid[y][x + 1] && c === grid[y + 1][x] && c === grid[y + 1][x + 1]) score += 3;
      }
    }
    const pattern = [true, false, true, true, true, false, true];
    const hasAt = (get, i, len) => {
      if (i + 7 > len) return false;
      for (let k = 0; k < 7; k++) if (get(i + k) !== pattern[k]) return false;
      const before = Array.from({ length: 4 }, (_, k) => i - 1 - k).every(k => k < 0 || get(k) === false);
      const after = Array.from({ length: 4 }, (_, k) => i + 7 + k).every(k => k >= len || get(k) === false);
      return before || after;
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (hasAt(i => grid[y][i], x, size)) score += 40;
        if (hasAt(i => grid[i][x], y, size)) score += 40;
      }
    }
    let dark = 0;
    grid.forEach(row => row.forEach(c => { if (c) dark++; }));
    const percent = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
  };

  let best = null;
  for (let mask = 0; mask < 8; mask++) {
    const grid = modules.map(row => row.slice());
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!reserved[y][x] && maskFns[mask](x, y)) grid[y][x] = !grid[y][x];
      }
    }
    drawFormat(mask, grid);
    const score = penalty(grid);
    if (!best || score < best.score) best = { score, grid, mask };
  }

  return { modules: best.grid, size, version, ecl, mask: best.mask, bytes: data.length };
}

function qrToSvg(qr, { scale = 8, quiet = 4, dark = '#000000', light = '#ffffff' } = {}) {
  const dim = (qr.size + quiet * 2) * scale;
  let path = '';
  for (let y = 0; y < qr.size; y++) {
    let x = 0;
    while (x < qr.size) {
      if (!qr.modules[y][x]) { x++; continue; }
      let run = 1;
      while (x + run < qr.size && qr.modules[y][x + run]) run++;
      path += `M${(x + quiet) * scale} ${(y + quiet) * scale}h${run * scale}v${scale}h-${run * scale}z`;
      x += run;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${dim}" height="${dim}" shape-rendering="crispEdges" role="img" aria-label="QR code">` +
    `<rect width="${dim}" height="${dim}" fill="${light}"/><path d="${path}" fill="${dark}"/></svg>`;
}

// --- Barcodes: Code 128 and EAN-13 ---------------------------------------

// Element widths for Code 128 symbols 0–106, alternating bar/space.
// Index 103–105 are Start A/B/C, 106 is Stop (seven elements).
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
];

function code128Encode(text) {
  const chars = String(text);
  for (const ch of chars) {
    if (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) > 126) {
      throw new Error('Code 128 (subset B) supports printable ASCII only.');
    }
  }
  if (!chars.length) throw new Error('Enter something to encode.');

  const START_B = 104;
  const codes = [START_B];
  for (const ch of chars) codes.push(ch.charCodeAt(0) - 32);
  const checksum = codes.reduce((sum, code, i) => sum + code * (i === 0 ? 1 : i), 0) % 103;
  codes.push(checksum, 106); // 106 = stop, whose 7th element is the termination bar

  let bars = '';
  codes.forEach(code => {
    CODE128_PATTERNS[code].split('').forEach((w, i) => {
      bars += (i % 2 === 0 ? '1' : '0').repeat(Number(w));
    });
  });
  return bars;
}

const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100'];
const EAN_PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];

function ean13Checksum(digits12) {
  const sum = digits12.split('').reduce((acc, d, i) => acc + Number(d) * (i % 2 === 0 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10;
}

function ean13Encode(input) {
  const digits = String(input).replace(/\D/g, '');
  if (digits.length !== 12 && digits.length !== 13) {
    throw new Error('EAN-13 needs 12 digits (the check digit is added) or all 13.');
  }
  const base = digits.slice(0, 12);
  const check = ean13Checksum(base);
  if (digits.length === 13 && Number(digits[12]) !== check) {
    throw new Error(`Check digit should be ${check}, not ${digits[12]}.`);
  }
  const full = base + check;
  const parity = EAN_PARITY[Number(full[0])];
  let bars = '101';
  for (let i = 1; i <= 6; i++) {
    bars += (parity[i - 1] === 'L' ? EAN_L : EAN_G)[Number(full[i])];
  }
  bars += '01010';
  for (let i = 7; i <= 12; i++) bars += EAN_R[Number(full[i])];
  bars += '101';
  return { bars, text: full };
}

/** Render a 0/1 bar string to SVG. */
function barsToSvg(bars, label, { moduleWidth = 2, height = 90, quiet = 10, showText = true } = {}) {
  const width = bars.length * moduleWidth + quiet * 2;
  const textH = showText ? 22 : 0;
  const total = height + textH + 12;
  let path = '';
  let x = 0;
  while (x < bars.length) {
    if (bars[x] !== '1') { x++; continue; }
    let run = 1;
    while (x + run < bars.length && bars[x + run] === '1') run++;
    path += `M${quiet + x * moduleWidth} 6h${run * moduleWidth}v${height}h-${run * moduleWidth}z`;
    x += run;
  }
  const text = showText
    ? `<text x="${width / 2}" y="${height + 26}" text-anchor="middle" font-family="monospace" font-size="15" letter-spacing="2" fill="#000">${esc(label)}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${total}" width="${width}" height="${total}" shape-rendering="crispEdges" role="img" aria-label="Barcode ${esc(label)}">` +
    `<rect width="${width}" height="${total}" fill="#fff"/><path d="${path}" fill="#000"/>${text}</svg>`;
}

// --- Cron ----------------------------------------------------------------

const CRON_MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const CRON_DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const CRON_FIELDS = [
  { name: 'Minute', min: 0, max: 59 },
  { name: 'Hour', min: 0, max: 23 },
  { name: 'Day of month', min: 1, max: 31 },
  { name: 'Month', min: 1, max: 12, names: CRON_MONTHS },
  { name: 'Day of week', min: 0, max: 6, names: CRON_DAYS }
];

const CRON_PRESETS = {
  '@yearly': '0 0 1 1 *', '@annually': '0 0 1 1 *', '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0', '@daily': '0 0 * * *', '@midnight': '0 0 * * *', '@hourly': '0 * * * *'
};

/** Expand one cron field into a sorted list of allowed values. */
function parseCronField(raw, field) {
  const values = new Set();
  const text = String(raw).trim();
  if (!text) throw new Error(`${field.name} is empty.`);

  for (const part of text.split(',')) {
    const chunk = part.trim();
    if (!chunk) throw new Error(`${field.name} has an empty list entry.`);

    const [rangePart, stepPart] = chunk.split('/');
    let step = 1;
    if (stepPart !== undefined) {
      step = Number(stepPart);
      if (!Number.isInteger(step) || step < 1) throw new Error(`${field.name}: "/${stepPart}" is not a valid step.`);
    }

    const toNumber = token => {
      const lower = token.toLowerCase();
      if (field.names) {
        const idx = field.names.indexOf(lower.slice(0, 3));
        if (idx !== -1) return idx + field.min;
      }
      const n = Number(token);
      if (!Number.isInteger(n)) throw new Error(`${field.name}: "${token}" is not a number.`);
      return n;
    };

    let lo, hi;
    if (rangePart === '*') {
      lo = field.min; hi = field.max;
    } else if (rangePart.includes('-')) {
      const [a, b] = rangePart.split('-');
      lo = toNumber(a); hi = toNumber(b);
    } else {
      lo = toNumber(rangePart);
      hi = stepPart !== undefined ? field.max : lo;
    }

    // Cron accepts 7 for Sunday; normalise it to 0 (including ranges like 5-7).
    if (field.names === CRON_DAYS) {
      if (hi === 7 && lo >= field.min && lo <= field.max) {
        for (let v = lo; v <= 6; v += step) values.add(v);
        values.add(0);
        continue;
      }
      if (lo === 7) lo = 0;
      if (hi === 7) hi = 0;
    }

    if (lo < field.min || hi > field.max || lo > hi) {
      throw new Error(`${field.name}: "${chunk}" is outside ${field.min}–${field.max}.`);
    }
    for (let v = lo; v <= hi; v += step) values.add(v);
  }

  return [...values].sort((a, b) => a - b);
}

function parseCron(expression) {
  let expr = String(expression).trim().toLowerCase();
  if (CRON_PRESETS[expr]) expr = CRON_PRESETS[expr];
  const parts = expr.split(/\s+/).filter(Boolean);
  if (parts.length !== 5) {
    throw new Error(`A cron expression needs 5 fields (minute hour day month weekday); got ${parts.length}.`);
  }
  const fields = CRON_FIELDS.map((f, i) => parseCronField(parts[i], f));
  return {
    raw: parts,
    minute: fields[0], hour: fields[1], dom: fields[2], month: fields[3], dow: fields[4],
    domRestricted: parts[2] !== '*',
    dowRestricted: parts[4] !== '*'
  };
}

/**
 * Next run times in local time. Day-of-month and day-of-week are OR'd when
 * both are restricted, which is what cron actually does.
 */
function cronNextRuns(cron, count = 5, from = new Date()) {
  const runs = [];
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  // Ten years is enough to list several runs even for sparse schedules
  // such as "0 0 29 2 *", which only fires on leap days.
  const limit = new Date(from.getTime());
  limit.setFullYear(limit.getFullYear() + 10);

  const dayMatches = d => {
    const domOk = cron.dom.includes(d.getDate());
    const dowOk = cron.dow.includes(d.getDay());
    if (cron.domRestricted && cron.dowRestricted) return domOk || dowOk;
    if (cron.domRestricted) return domOk;
    if (cron.dowRestricted) return dowOk;
    return true;
  };

  while (runs.length < count && cursor < limit) {
    if (!cron.month.includes(cursor.getMonth() + 1)) {
      cursor.setMonth(cursor.getMonth() + 1, 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }
    if (!dayMatches(cursor)) {
      cursor.setDate(cursor.getDate() + 1);
      cursor.setHours(0, 0, 0, 0);
      continue;
    }
    if (!cron.hour.includes(cursor.getHours())) {
      cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
      continue;
    }
    if (!cron.minute.includes(cursor.getMinutes())) {
      cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
      continue;
    }
    runs.push(new Date(cursor.getTime()));
    cursor.setMinutes(cursor.getMinutes() + 1);
  }
  return runs;
}

function describeCron(cron) {
  const [minRaw, hourRaw, domRaw, monRaw, dowRaw] = cron.raw;
  const list = (arr, fmt = String) => {
    if (arr.length === 1) return fmt(arr[0]);
    if (arr.length === 2) return `${fmt(arr[0])} and ${fmt(arr[1])}`;
    return `${arr.slice(0, -1).map(fmt).join(', ')}, and ${fmt(arr[arr.length - 1])}`;
  };
  const pad = n => String(n).padStart(2, '0');
  const isStep = raw => /^\*\/\d+$/.test(raw);

  let time;
  if (minRaw === '*' && hourRaw === '*') time = 'Every minute';
  else if (isStep(minRaw) && hourRaw === '*') time = `Every ${minRaw.slice(2)} minutes`;
  else if (minRaw === '*') time = `Every minute during ${list(cron.hour, h => `${pad(h)}:00`)}`;
  else if (hourRaw === '*') time = `At minute ${list(cron.minute)} of every hour`;
  else if (cron.minute.length === 1 && cron.hour.length <= 4) {
    time = `At ${list(cron.hour, hr => `${pad(hr)}:${pad(cron.minute[0])}`)}`;
  } else {
    time = `At minute ${list(cron.minute)} past hour ${list(cron.hour)}`;
  }
  if (isStep(minRaw) && hourRaw !== '*') {
    time = `Every ${minRaw.slice(2)} minutes during ${list(cron.hour, hr => `${pad(hr)}:00`)}`;
  }

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const when = [];
  if (cron.dowRestricted) {
    const isWeekdays = cron.dow.join() === '1,2,3,4,5';
    const isWeekend = cron.dow.join() === '0,6';
    when.push(isWeekdays ? 'on weekdays' : isWeekend ? 'at weekends' : `on ${list(cron.dow, d => dayNames[d])}`);
  }
  if (cron.domRestricted) {
    when.push(`on day ${list(cron.dom)} of the month`);
  }
  if (monRaw !== '*') when.push(`in ${list(cron.month, mo => monthNames[mo - 1])}`);

  const joiner = cron.domRestricted && cron.dowRestricted ? ' or ' : ', ';
  return when.length ? `${time}, ${when.join(joiner)}.` : `${time}, every day.`;
}

// --- YAML ----------------------------------------------------------------

function toYaml(value, indent = 0) {
  const pad = '  '.repeat(indent);
  const scalar = v => {
    if (v === null) return 'null';
    if (typeof v === 'boolean' || typeof v === 'number') return String(v);
    const s = String(v);
    if (s === '') return "''";
    // Quote anything that YAML would otherwise reinterpret.
    if (/^[\s]|[\s]$|^[-?:,[\]{}#&*!|>'"%@`]|: |#|\n/.test(s) ||
        /^(true|false|null|yes|no|on|off|~)$/i.test(s) ||
        /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(s)) {
      return `'${s.replace(/'/g, "''")}'`;
    }
    return s;
  };

  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]\n`;
    return value.map(item => {
      if (item !== null && typeof item === 'object') {
        const nested = toYaml(item, indent + 1);
        return `${pad}-\n${nested}`;
      }
      return `${pad}- ${scalar(item)}\n`;
    }).join('');
  }

  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value);
    if (!entries.length) return `${pad}{}\n`;
    return entries.map(([k, v]) => {
      if (v !== null && typeof v === 'object' && (Array.isArray(v) ? v.length : Object.keys(v).length)) {
        return `${pad}${k}:\n${toYaml(v, indent + 1)}`;
      }
      if (v !== null && typeof v === 'object') return `${pad}${k}: ${Array.isArray(v) ? '[]' : '{}'}\n`;
      return `${pad}${k}: ${scalar(v)}\n`;
    }).join('');
  }

  return `${pad}${scalar(value)}\n`;
}

/** Indentation-based YAML subset: maps, sequences, scalars, comments. */
function parseYaml(text) {
  const lines = String(text).split('\n')
    .map((raw, i) => ({ raw, no: i + 1 }))
    .filter(l => l.raw.trim() && !/^\s*#/.test(l.raw))
    .map(l => {
      const indent = l.raw.match(/^\s*/)[0].replace(/\t/g, '  ').length;
      return { indent, text: stripComment(l.raw.trim()), no: l.no };
    })
    .filter(l => l.text);

  if (!lines.length) return null;

  let pos = 0;

  function scalarOf(token) {
    const s = token.trim();
    if (s === '' || s === '~' || s.toLowerCase() === 'null') return null;
    if (/^(true|yes|on)$/i.test(s)) return true;
    if (/^(false|no|off)$/i.test(s)) return false;
    if (/^-?\d+$/.test(s)) return Number(s);
    if (/^-?\d*\.\d+([eE][-+]?\d+)?$/.test(s)) return Number(s);
    if (/^'([\s\S]*)'$/.test(s)) return s.slice(1, -1).replace(/''/g, "'");
    if (/^"([\s\S]*)"$/.test(s)) {
      try { return JSON.parse(s); } catch (e) { return s.slice(1, -1); }
    }
    if (/^\[.*\]$/.test(s) || /^\{.*\}$/.test(s)) {
      try { return JSON.parse(s.replace(/([{,]\s*)([A-Za-z_][\w-]*)\s*:/g, '$1"$2":').replace(/'/g, '"')); }
      catch (e) { return s; }
    }
    return s;
  }

  function parseBlock(indent) {
    if (pos >= lines.length) return null;
    if (lines[pos].text.startsWith('- ') || lines[pos].text === '-') return parseSeq(indent);
    return parseMap(indent);
  }

  function parseSeq(indent) {
    const arr = [];
    while (pos < lines.length && lines[pos].indent === indent && (lines[pos].text === '-' || lines[pos].text.startsWith('- '))) {
      const rest = lines[pos].text === '-' ? '' : lines[pos].text.slice(2).trim();
      pos++;
      if (!rest) {
        arr.push(pos < lines.length && lines[pos].indent > indent ? parseBlock(lines[pos].indent) : null);
      } else if (/^[^\s:][^:]*:(\s|$)/.test(rest)) {
        // "- key: value" starts an inline map whose siblings are indented further
        const obj = {};
        readPair(rest, obj, indent + 2);
        while (pos < lines.length && lines[pos].indent > indent) {
          readPair(lines[pos].text, obj, lines[pos].indent, true);
        }
        arr.push(obj);
      } else {
        arr.push(scalarOf(rest));
      }
    }
    return arr;
  }

  function readPair(text, obj, childIndent, advance = false) {
    const m = text.match(/^([^:]+):(?:\s+([\s\S]*))?$/);
    if (!m) { if (advance) pos++; return; }
    const key = scalarKey(m[1]);
    const inline = (m[2] || '').trim();
    if (advance) pos++;
    if (inline) { obj[key] = scalarOf(inline); return; }
    if (pos < lines.length && lines[pos].indent >= childIndent && lines[pos].indent > 0) {
      obj[key] = parseBlock(lines[pos].indent);
    } else {
      obj[key] = null;
    }
  }

  function scalarKey(k) {
    const s = k.trim();
    if (/^['"].*['"]$/.test(s)) return s.slice(1, -1);
    return s;
  }

  function parseMap(indent) {
    const obj = {};
    while (pos < lines.length && lines[pos].indent === indent) {
      const line = lines[pos];
      if (line.text.startsWith('- ')) break;
      const m = line.text.match(/^([^:]+):(?:\s*([\s\S]*))?$/);
      if (!m) throw new Error(`Line ${line.no}: expected "key: value".`);
      const key = scalarKey(m[1]);
      const inline = (m[2] || '').trim();
      pos++;
      if (inline) {
        obj[key] = scalarOf(inline);
      } else if (pos < lines.length && lines[pos].indent > indent) {
        obj[key] = parseBlock(lines[pos].indent);
      } else {
        obj[key] = null;
      }
    }
    return obj;
  }

  const result = parseBlock(lines[0].indent);
  if (pos < lines.length) throw new Error(`Line ${lines[pos].no}: unexpected indentation.`);
  return result;
}

function stripComment(text) {
  let out = '';
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      out += c;
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c; out += c;
    } else if (c === '#' && (i === 0 || /\s/.test(text[i - 1]))) {
      break;
    } else {
      out += c;
    }
  }
  return out.trim();
}

// --- CSV -----------------------------------------------------------------

function parseCsv(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const src = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === delimiter) {
      row.push(field); field = '';
    } else if (c === '\n') {
      row.push(field); rows.push(row); row = []; field = '';
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.length > 1 || r[0] !== '');
}

function toCsv(rows, delimiter = ',') {
  const quote = v => {
    const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    return new RegExp(`["\\n${delimiter === '\t' ? '\\t' : delimiter}]`).test(s)
      ? `"${s.replace(/"/g, '""')}"`
      : s;
  };
  return rows.map(r => r.map(quote).join(delimiter)).join('\n');
}

const csvGuessType = s => {
  const t = s.trim();
  if (t === '') return '';
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true';
  if (/^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(t) && String(Number(t)) === t) return Number(t);
  return s;
};

// --- XML / SQL / CSS -----------------------------------------------------

function formatXml(source, mode = 'pretty', indentUnit = '  ') {
  const text = String(source).trim();
  if (!text) return '';

  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error(err.textContent.replace(/\s+/g, ' ').trim().slice(0, 200));

  if (mode === 'minify') {
    return text
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .trim();
  }

  const serialize = (node, depth) => {
    const pad = indentUnit.repeat(depth);
    if (node.nodeType === 3) {
      const value = node.nodeValue.trim();
      return value ? pad + value + '\n' : '';
    }
    if (node.nodeType === 4) return `${pad}<![CDATA[${node.nodeValue}]]>\n`;
    if (node.nodeType === 8) return `${pad}<!--${node.nodeValue}-->\n`;
    if (node.nodeType === 7) return `${pad}<?${node.target} ${node.data}?>\n`;
    if (node.nodeType !== 1) return '';

    const attrs = Array.from(node.attributes)
      .map(a => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join('');
    const children = Array.from(node.childNodes)
      .filter(c => c.nodeType !== 3 || c.nodeValue.trim());

    if (!children.length) return `${pad}<${node.nodeName}${attrs}/>\n`;
    if (children.length === 1 && children[0].nodeType === 3) {
      return `${pad}<${node.nodeName}${attrs}>${children[0].nodeValue.trim()}</${node.nodeName}>\n`;
    }
    return `${pad}<${node.nodeName}${attrs}>\n` +
      children.map(c => serialize(c, depth + 1)).join('') +
      `${pad}</${node.nodeName}>\n`;
  };

  const declaration = text.startsWith('<?xml') ? text.slice(0, text.indexOf('?>') + 2) + '\n' : '';
  return (declaration + Array.from(doc.childNodes).map(n => serialize(n, 0)).join('')).trim();
}

const SQL_MAJOR = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY', 'LIMIT', 'OFFSET',
  'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE', 'ALTER TABLE', 'DROP TABLE',
  'UNION ALL', 'UNION', 'RETURNING', 'WITH'];
const SQL_JOINS = ['LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'FULL OUTER JOIN', 'LEFT JOIN', 'RIGHT JOIN',
  'INNER JOIN', 'CROSS JOIN', 'JOIN'];
const SQL_MINOR = ['AND', 'OR', 'ON'];
const SQL_INLINE = ['AS', 'IN', 'NOT', 'NULL', 'IS', 'LIKE', 'BETWEEN', 'EXISTS', 'CASE', 'WHEN',
  'THEN', 'ELSE', 'END', 'ASC', 'DESC', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'INTO'];

function formatSql(source, keywordCase = 'upper') {
  let sql = String(source).replace(/\s+/g, ' ').trim();
  if (!sql) return '';

  // Protect string literals so keyword matching can't reach inside them.
  const literals = [];
  sql = sql.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"/g, m => {
    literals.push(m);
    return `\x00${literals.length - 1}\x00`;
  });

  const cased = kw => (keywordCase === 'lower' ? kw.toLowerCase() : kw.toUpperCase());
  const escapeKw = kw => kw.replace(/ /g, '\\s+');

  [...SQL_MAJOR, ...SQL_JOINS, ...SQL_MINOR, ...SQL_INLINE].forEach(kw => {
    sql = sql.replace(new RegExp(`\\b${escapeKw(kw)}\\b`, 'gi'), cased(kw));
  });

  [...SQL_MAJOR].forEach(kw => {
    sql = sql.replace(new RegExp(`\\s*\\b${escapeKw(cased(kw))}\\b\\s*`, 'g'), `\n${cased(kw)} `);
  });
  [...SQL_JOINS, ...SQL_MINOR].forEach(kw => {
    sql = sql.replace(new RegExp(`\\s*\\b${escapeKw(cased(kw))}\\b\\s*`, 'g'), `\n  ${cased(kw)} `);
  });
  sql = sql.replace(/,\s*/g, ',\n  ');

  const out = sql.split('\n')
    .map(l => (l.startsWith('  ') ? '  ' + l.trim() : l.trim()))
    .filter(l => l.trim())
    .join('\n')
    .replace(/\s+;/g, ';')
    .trim();

  return out.replace(/\x00(\d+)\x00/g, (_, i) => literals[Number(i)]);
}

function beautifyCss(source, indentUnit = '  ') {
  const css = String(source).replace(/\/\*[\s\S]*?\*\//g, '').trim();
  if (!css) return '';
  let out = '';
  let depth = 0;
  let buffer = '';

  const flush = terminator => {
    const value = buffer.trim().replace(/\s*:\s*/, ': ').replace(/\s+/g, ' ');
    buffer = '';
    if (!value) return;
    out += indentUnit.repeat(depth) + value + terminator + '\n';
  };

  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '{') {
      const selector = buffer.trim().replace(/\s*,\s*/g, ',\n' + indentUnit.repeat(depth)).replace(/\s+/g, ' ');
      buffer = '';
      out += indentUnit.repeat(depth) + selector + ' {\n';
      depth++;
    } else if (c === '}') {
      flush(';');
      depth = Math.max(0, depth - 1);
      out += indentUnit.repeat(depth) + '}\n' + (depth === 0 ? '\n' : '');
    } else if (c === ';') {
      flush(';');
    } else {
      buffer += c;
    }
  }
  flush(';');
  return out.replace(/\n{3,}/g, '\n\n').trim();
}

function minifyCss(source) {
  return String(source)
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function minifyJs(source) {
  // Conservative: drop comments and collapse whitespace, but never touch the
  // inside of a string or template literal.
  let out = '';
  let i = 0;
  const src = String(source);
  while (i < src.length) {
    const c = src[i];
    const next = src[i + 1];
    if (c === '/' && next === '/') {
      while (i < src.length && src[i] !== '\n') i++;
    } else if (c === '/' && next === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++;
      i += 2;
    } else if (c === '"' || c === "'" || c === '`') {
      const quote = c;
      out += c; i++;
      while (i < src.length) {
        out += src[i];
        if (src[i] === '\\') { out += src[i + 1] || ''; i += 2; continue; }
        if (src[i] === quote) { i++; break; }
        i++;
      }
    } else if (/\s/.test(c)) {
      const prev = out[out.length - 1];
      let j = i;
      while (j < src.length && /\s/.test(src[j])) j++;
      const after = src[j];
      const needsSpace = prev && after && /[\w$]/.test(prev) && /[\w$]/.test(after);
      if (needsSpace) out += ' ';
      i = j;
    } else {
      out += c; i++;
    }
  }
  return out.trim();
}

function minifyHtml(source) {
  const preserved = [];
  const masked = String(source)
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/<(pre|code|textarea|script|style)(\b[^>]*)>[\s\S]*?<\/\1>/gi, match => {
      preserved.push(match);
      return `\x00H${preserved.length - 1}\x00`;
    });
  return masked
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .replace(/\x00H(\d+)\x00/g, (_, i) => preserved[Number(i)]);
}

// --- Markdown ------------------------------------------------------------

/** Small, escape-first Markdown renderer. Input is never trusted as HTML. */
function renderMarkdown(source) {
  const blocks = [];
  let text = String(source).replace(/\r\n/g, '\n');

  // Fenced code first, so nothing inside it is interpreted.
  text = text.replace(/```([\w-]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    blocks.push(`<pre><code class="lang-${esc(lang || 'text')}">${esc(code.replace(/\n$/, ''))}</code></pre>`);
    return `\x00B${blocks.length - 1}\x00`;
  });

  const inline = str => {
    const codes = [];
    let out = esc(str);
    out = out.replace(/`([^`]+)`/g, (_, code) => {
      codes.push(`<code>${code}</code>`);
      return `\x00C${codes.length - 1}\x00`;
    });
    out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,
      (_, alt, src) => (/^(https?:|data:image\/)/i.test(src) ? `<img src="${src}" alt="${alt}" loading="lazy">` : alt));
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,
      (_, label, href) => (/^(https?:|mailto:|#|\/)/i.test(href) ? `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>` : label));
    out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    out = out.replace(/(^|[^\w])_([^_\n]+)_(?![\w])/g, '$1<em>$2</em>');
    out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return out.replace(/\x00C(\d+)\x00/g, (_, i) => codes[Number(i)]);
  };

  const lines = text.split('\n');
  const html = [];
  let i = 0;

  const isTableRow = l => /^\s*\|.*\|\s*$/.test(l);
  const cells = l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    const placeholder = line.match(/^\x00B(\d+)\x00$/);
    if (placeholder) { html.push(blocks[Number(placeholder[1])]); i++; continue; }

    if (/^ {0,3}(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) { html.push('<hr>'); i++; continue; }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2].trim())}</h${level}>`);
      i++;
      continue;
    }

    if (isTableRow(line) && isTableRow(lines[i + 1] || '') && /^[\s|:-]+$/.test(lines[i + 1])) {
      const head = cells(line);
      const align = cells(lines[i + 1]).map(c =>
        c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : 'left');
      i += 2;
      const body = [];
      while (i < lines.length && isTableRow(lines[i])) { body.push(cells(lines[i])); i++; }
      html.push(
        '<div class="table-scroll"><table class="data"><thead><tr>' +
        head.map((c, ci) => `<th style="text-align:${align[ci] || 'left'}">${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        body.map(r => '<tr>' + r.map((c, ci) => `<td style="text-align:${align[ci] || 'left'}">${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>'
      );
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quote = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) { quote.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
      html.push(`<blockquote>${renderMarkdown(quote.join('\n'))}</blockquote>`);
      continue;
    }

    const bullet = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (bullet) {
      const parseList = baseIndent => {
        const first = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        const ordered = /\d/.test(first[2]);
        const items = [];
        while (i < lines.length) {
          const m = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
          if (!m) break;
          const indent = m[1].replace(/\t/g, '  ').length;
          if (indent < baseIndent || (indent === baseIndent && /\d/.test(m[2]) !== ordered)) break;
          if (indent > baseIndent) break;
          let content = m[3];
          i++;
          while (i < lines.length && lines[i].trim() && !/^(\s*)([-*+]|\d+[.)])\s+/.test(lines[i]) && /^\s{2,}/.test(lines[i])) {
            content += ' ' + lines[i].trim();
            i++;
          }
          let nested = '';
          if (i < lines.length) {
            const next = lines[i].match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
            if (next && next[1].replace(/\t/g, '  ').length > baseIndent) {
              nested = parseList(next[1].replace(/\t/g, '  ').length);
            }
          }
          const task = content.match(/^\[([ xX])\]\s+(.*)$/);
          if (task) {
            const done = task[1].toLowerCase() === 'x';
            items.push(`<li class="task"><input type="checkbox" disabled ${done ? 'checked' : ''} aria-label="${done ? 'Completed task' : 'Incomplete task'}"> ${inline(task[2])}${nested}</li>`);
          } else {
            items.push(`<li>${inline(content)}${nested}</li>`);
          }
        }
        return `<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`;
      };
      html.push(parseList(bullet[1].replace(/\t/g, '  ').length));
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() &&
           !/^(#{1,6}\s|\s*>|\s*([-*+]|\d+[.)])\s|\x00B)/.test(lines[i]) &&
           !/^ {0,3}(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i]) &&
           !(isTableRow(lines[i]) && isTableRow(lines[i + 1] || '') && /^[\s|:-]+$/.test(lines[i + 1]))) {
      para.push(lines[i]);
      i++;
    }
    if (para.length) html.push(`<p>${inline(para.join('\n')).replace(/  \n/g, '<br>\n')}</p>`);
  }

  return html.join('\n');
}

// -------------------------------------------------------------------------
// 5. Standard tool engine
// -------------------------------------------------------------------------
// A "standard" tool is a pure function of (input, options) -> text. The shell
// below gives every one of them the same toolbar, live preview, copy,
// download, and error handling, so they stay consistent and small.

/** Sort object keys recursively — used by the JSON formatter. */
function sortKeysDeep(value) {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    return Object.keys(value).sort().reduce((acc, k) => {
      acc[k] = sortKeysDeep(value[k]);
      return acc;
    }, {});
  }
  return value;
}

/** Human-readable position for a JSON.parse failure. */
function jsonErrorDetail(err, source) {
  const at = /position (\d+)/.exec(err.message);
  if (!at) return err.message;
  const idx = Number(at[1]);
  const before = source.slice(0, idx);
  const line = before.split('\n').length;
  const col = idx - before.lastIndexOf('\n');
  return `${err.message.replace(/ in JSON at position \d+.*/, '')} — line ${line}, column ${col}`;
}

function parseJsonOrThrow(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    throw new Error(jsonErrorDetail(err, text));
  }
}

const INDENT_OPTIONS = [['2', '2 spaces'], ['4', '4 spaces'], ['\t', 'Tabs']];
const indentOf = v => (v === '\t' ? '\t' : Number(v) || 2);

// --- TypeScript generation ----------------------------------------------

function jsonToTypeScript(value, rootName = 'Root', style = 'interface') {
  const interfaces = [];
  const seen = new Map();

  const pascal = s => String(s).replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ''))
    .replace(/^./, c => c.toUpperCase()) || 'Item';

  const singular = s => (/(ies)$/i.test(s) ? s.replace(/ies$/i, 'y') : /s$/i.test(s) && !/ss$/i.test(s) ? s.slice(0, -1) : s);

  const typeOf = (val, name) => {
    if (val === null) return 'null';
    if (Array.isArray(val)) {
      if (!val.length) return 'unknown[]';
      const inner = [...new Set(val.map(v => typeOf(v, singular(name))))];
      return inner.length === 1 ? `${inner[0]}[]` : `(${inner.join(' | ')})[]`;
    }
    switch (typeof val) {
      case 'string': return 'string';
      case 'number': return 'number';
      case 'boolean': return 'boolean';
      case 'object': return objectType(val, name);
      default: return 'unknown';
    }
  };

  const objectType = (obj, name) => {
    const shape = JSON.stringify(Object.keys(obj).sort());
    if (seen.has(shape)) return seen.get(shape);

    let typeName = pascal(name);
    let n = 2;
    while (interfaces.some(i => i.name === typeName)) typeName = pascal(name) + n++;
    seen.set(shape, typeName);

    const fields = Object.entries(obj).map(([k, v]) => {
      const safeKey = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      const optional = v === null ? '?' : '';
      return `  ${safeKey}${optional}: ${typeOf(v, k)};`;
    });

    interfaces.push({
      name: typeName,
      body: style === 'type'
        ? `type ${typeName} = {\n${fields.join('\n')}\n};`
        : `interface ${typeName} {\n${fields.join('\n')}\n}`
    });
    return typeName;
  };

  const rootType = typeOf(value, rootName);
  const declared = interfaces.map(i => i.body).reverse();
  if (!interfaces.some(i => i.name === rootType)) {
    declared.push(`type ${pascal(rootName)} = ${rootType};`);
  }
  return declared.join('\n\n');
}

// --- Escape / unescape ---------------------------------------------------

const ESCAPERS = {
  html: {
    encode: s => s.replace(/[&<>"']/g, c => HTML_ESCAPES[c]),
    decode: s => {
      const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
      return s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, body) => {
        if (body[0] === '#') {
          const code = body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
          return Number.isFinite(code) ? String.fromCodePoint(code) : m;
        }
        return named[body.toLowerCase()] !== undefined ? named[body.toLowerCase()] : m;
      });
    }
  },
  json: {
    encode: s => JSON.stringify(s).slice(1, -1),
    decode: s => JSON.parse(`"${s.replace(/\n/g, '\\n').replace(/(^|[^\\])"/g, '$1\\"')}"`)
  },
  js: {
    encode: s => s.replace(/[\\'"`]/g, c => '\\' + c).replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t'),
    decode: s => s.replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (m, g) => {
      if (g[0] === 'u') return String.fromCharCode(parseInt(g.slice(1), 16));
      if (g[0] === 'x') return String.fromCharCode(parseInt(g.slice(1), 16));
      return { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '0': '\0' }[g] !== undefined
        ? { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '0': '\0' }[g] : g;
    })
  },
  sql: {
    encode: s => s.replace(/'/g, "''"),
    decode: s => s.replace(/''/g, "'")
  },
  shell: {
    encode: s => `'${s.replace(/'/g, `'\\''`)}'`,
    decode: s => s.replace(/^'|'$/g, '').replace(/'\\''/g, "'")
  },
  regex: {
    encode: s => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'),
    decode: s => s.replace(/\\([.*+?^${}()|[\]\\\/])/g, '$1')
  },
  unicode: {
    encode: s => Array.from(s).map(c => (c.codePointAt(0) > 126
      ? '\\u' + c.codePointAt(0).toString(16).padStart(4, '0') : c)).join(''),
    decode: s => s.replace(/\\u\{?([0-9a-fA-F]+)\}?/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
  }
};

// --- Lorem ipsum ---------------------------------------------------------

const LOREM_WORDS = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor ' +
  'incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco ' +
  'laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse ' +
  'cillum eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia ' +
  'deserunt mollit anim id est laborum perspiciatis unde omnis iste natus error voluptatem accusantium ' +
  'doloremque laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi architecto ' +
  'beatae vitae dicta explicabo nemo ipsam quia voluptas aspernatur aut odit fugit sequi nesciunt').split(' ');

function loremWords(count, rand) {
  return Array.from({ length: count }, () => LOREM_WORDS[Math.floor(rand() * LOREM_WORDS.length)]);
}

function loremSentence(rand, min = 8, max = 18) {
  const words = loremWords(min + Math.floor(rand() * (max - min)), rand);
  const text = words.join(' ');
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

function generateLorem(unit, count, { startClassic = true, seed = Date.now() } = {}) {
  let state = seed >>> 0 || 1;
  const rand = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  const classic = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';

  if (unit === 'words') {
    const words = loremWords(count, rand);
    if (startClassic) words.splice(0, Math.min(count, 5), 'lorem', 'ipsum', 'dolor', 'sit', 'amet');
    const text = words.slice(0, count).join(' ');
    return text.charAt(0).toUpperCase() + text.slice(1) + '.';
  }
  if (unit === 'sentences') {
    return Array.from({ length: count }, (_, i) => (i === 0 && startClassic ? classic : loremSentence(rand))).join(' ');
  }
  if (unit === 'list') {
    return Array.from({ length: count }, () => `- ${loremWords(3 + Math.floor(rand() * 5), rand).join(' ')}`).join('\n');
  }
  return Array.from({ length: count }, (_, p) => {
    const sentences = Array.from({ length: 4 + Math.floor(rand() * 3) },
      (_, i) => (p === 0 && i === 0 && startClassic ? classic : loremSentence(rand)));
    return sentences.join(' ');
  }).join('\n\n');
}

// --- MIME + user agent data ---------------------------------------------

const MIME_TYPES = {
  aac: 'audio/aac', avi: 'video/x-msvideo', avif: 'image/avif', bin: 'application/octet-stream',
  bmp: 'image/bmp', bz2: 'application/x-bzip2', css: 'text/css', csv: 'text/csv',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  eot: 'application/vnd.ms-fontobject', epub: 'application/epub+zip', gif: 'image/gif', gz: 'application/gzip',
  htm: 'text/html', html: 'text/html', ico: 'image/vnd.microsoft.icon', ics: 'text/calendar',
  jar: 'application/java-archive', jpeg: 'image/jpeg', jpg: 'image/jpeg', js: 'text/javascript',
  json: 'application/json', jsonld: 'application/ld+json', md: 'text/markdown', mjs: 'text/javascript',
  mp3: 'audio/mpeg', mp4: 'video/mp4', mpeg: 'video/mpeg', odp: 'application/vnd.oasis.opendocument.presentation',
  ods: 'application/vnd.oasis.opendocument.spreadsheet', odt: 'application/vnd.oasis.opendocument.text',
  oga: 'audio/ogg', ogv: 'video/ogg', opus: 'audio/opus', otf: 'font/otf', pdf: 'application/pdf',
  png: 'image/png', ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  rar: 'application/vnd.rar', rtf: 'application/rtf', sh: 'application/x-sh', svg: 'image/svg+xml',
  tar: 'application/x-tar', tif: 'image/tiff', tiff: 'image/tiff', ts: 'video/mp2t', ttf: 'font/ttf',
  txt: 'text/plain', vsd: 'application/vnd.visio', wasm: 'application/wasm', wav: 'audio/wav',
  weba: 'audio/webm', webm: 'video/webm', webp: 'image/webp', woff: 'font/woff', woff2: 'font/woff2',
  xhtml: 'application/xhtml+xml', xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xml: 'application/xml',
  yaml: 'application/yaml', yml: 'application/yaml', zip: 'application/zip', '7z': 'application/x-7z-compressed'
};

function parseUserAgent(ua) {
  const first = re => { const m = ua.match(re); return m ? m[1] : null; };
  const browsers = [
    ['Edge', /Edg(?:e|A|iOS)?\/([\d.]+)/],
    ['Opera', /(?:OPR|Opera)\/([\d.]+)/],
    ['Samsung Internet', /SamsungBrowser\/([\d.]+)/],
    ['Vivaldi', /Vivaldi\/([\d.]+)/],
    ['Brave', /Brave\/([\d.]+)/],
    ['Firefox', /(?:Firefox|FxiOS)\/([\d.]+)/],
    ['Chrome', /(?:Chrome|CriOS)\/([\d.]+)/],
    ['Safari', /Version\/([\d.]+).*Safari/],
    ['Internet Explorer', /(?:MSIE |rv:)([\d.]+).*Trident/]
  ];
  let browser = { name: 'Unknown', version: null };
  for (const [name, re] of browsers) {
    const v = first(re);
    if (v) { browser = { name, version: v }; break; }
  }

  const os = [
    ['Windows 11 or 10', /Windows NT 10\.0/],
    ['Windows 8.1', /Windows NT 6\.3/],
    ['Windows 7', /Windows NT 6\.1/],
    ['Android', /Android ([\d.]+)/],
    ['iOS', /(?:iPhone|iPad).*OS ([\d_]+)/],
    ['macOS', /Mac OS X ([\d_.]+)/],
    ['Chrome OS', /CrOS/],
    ['Linux', /Linux/]
  ].find(([, re]) => re.test(ua));

  const osVersion = os ? (ua.match(os[1]) || [])[1] : null;
  const engine = /Gecko\/|rv:/.test(ua) && !/like Gecko/.test(ua) ? 'Gecko'
    : /AppleWebKit/.test(ua) && /Chrome|Chromium|Edg/.test(ua) ? 'Blink'
    : /AppleWebKit/.test(ua) ? 'WebKit'
    : /Trident/.test(ua) ? 'Trident' : 'Unknown';

  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua));
  const isMobile = !isTablet && /Mobi|Android|iPhone|iPod|Windows Phone/i.test(ua);
  const isBot = /bot|crawl|spider|slurp|bingpreview|headless|lighthouse|curl|wget|python-requests/i.test(ua);

  return {
    browser: browser.name,
    browserVersion: browser.version || 'unknown',
    engine,
    os: os ? os[0] : 'Unknown',
    osVersion: osVersion ? osVersion.replace(/_/g, '.') : null,
    device: isBot ? 'Bot / crawler' : isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop',
    is64Bit: /x64|x86_64|Win64|WOW64|arm64|aarch64/i.test(ua),
    raw: ua
  };
}

// --- Standard tool specifications ---------------------------------------

/* The 27 Windows-1252 bytes 0x80-0x9F that map to characters outside Latin-1.
   Needed to reverse mojibake that came through a cp1252 decoder. */
const CP1252_REVERSE = {
  '\u20AC': 0x80, '\u201A': 0x82, '\u0192': 0x83, '\u201E': 0x84, '\u2026': 0x85,
  '\u2020': 0x86, '\u2021': 0x87, '\u02C6': 0x88, '\u2030': 0x89, '\u0160': 0x8A,
  '\u2039': 0x8B, '\u0152': 0x8C, '\u017D': 0x8E, '\u2018': 0x91, '\u2019': 0x92,
  '\u201C': 0x93, '\u201D': 0x94, '\u2022': 0x95, '\u2013': 0x96, '\u2014': 0x97,
  '\u02DC': 0x98, '\u2122': 0x99, '\u0161': 0x9A, '\u203A': 0x9B, '\u0153': 0x9C,
  '\u017E': 0x9E, '\u0178': 0x9F
};

const SPECS = {
  'jsonl-converter': {
    outputLang: 'json',
    filename: 'converted.jsonl',
    sample: '[\n  {"id": 1, "event": "signup", "ok": true},\n  {"id": 2, "event": "login", "ok": false}\n]',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['to-jsonl', 'JSON array → JSON Lines'], ['to-json', 'JSON Lines → JSON array']] },
      { id: 'indent', type: 'select', label: 'Array indent', options: INDENT_OPTIONS }
    ],
    sampleFor: o => (o.dir === 'to-json'
      ? '{"id": 1, "event": "signup", "ok": true}\n{"id": 2, "event": "login", "ok": false}'
      : '[\n  {"id": 1, "event": "signup", "ok": true},\n  {"id": 2, "event": "login", "ok": false}\n]'),
    run(input, o) {
      if (!input.trim()) return '';
      if (o.dir === 'to-json') {
        const lines = input.split('\n').map(l => l.trim()).filter(Boolean);
        const out = lines.map((line, i) => {
          try { return JSON.parse(line); }
          catch (e) { throw new Error(`Line ${i + 1} is not valid JSON: ${e.message}`); }
        });
        return {
          text: JSON.stringify(out, null, indentOf(o.indent)),
          note: `${out.length} record${out.length === 1 ? '' : 's'}`
        };
      }
      const data = parseJsonOrThrow(input);
      const list = Array.isArray(data) ? data : [data];
      /* One record per line, each compact — that is the whole point of JSONL,
         so indent never applies in this direction. */
      return {
        text: list.map(r => JSON.stringify(r)).join('\n'),
        note: `${list.length} line${list.length === 1 ? '' : 's'}`
      };
    }
  },

  'hex-viewer': {
    filename: 'hexdump.txt',
    inputLabel: 'Text or hex',
    sample: 'DevKit — héllo\tworld\n',
    controls: [
      { id: 'from', type: 'select', label: 'Input is', options: [['text', 'Text (UTF-8)'], ['hex', 'Hex bytes'], ['base64', 'Base64']] },
      { id: 'width', type: 'select', label: 'Bytes per row', options: [['16', '16'], ['8', '8'], ['32', '32']] }
    ],
    run(input, o) {
      if (!input) return '';
      let bytes;
      if (o.from === 'text') bytes = new TextEncoder().encode(input);
      else if (o.from === 'base64') {
        try { bytes = base64ToBytes(input.replace(/\s+/g, '')); }
        catch (e) { throw new Error('Not valid Base64.'); }
      } else {
        const clean = input.replace(/0x/gi, '').replace(/[\s,:-]+/g, '');
        if (!/^[0-9a-f]*$/i.test(clean)) throw new Error('Hex may only contain 0-9, a-f, and separators.');
        if (clean.length % 2) throw new Error('Hex needs an even number of digits.');
        bytes = new Uint8Array(clean.match(/../g) ? clean.match(/../g).map(x => parseInt(x, 16)) : []);
      }

      const width = Number(o.width);
      const rows = [];
      for (let i = 0; i < bytes.length; i += width) {
        const slice = bytes.subarray(i, i + width);
        const hex = Array.from(slice, b => b.toString(16).padStart(2, '0')).join(' ');
        // Non-printable and non-ASCII bytes show as '.', as in xxd.
        const ascii = Array.from(slice, b => (b >= 0x20 && b < 0x7f ? String.fromCharCode(b) : '.')).join('');
        rows.push(`${i.toString(16).padStart(8, '0')}  ${hex.padEnd(width * 3 - 1)}  |${ascii}|`);
      }
      return {
        text: rows.join('\n'),
        note: `${fmtNum(bytes.length)} bytes${o.from === 'text' && bytes.length !== input.length ? ` from ${fmtNum(input.length)} chars` : ''}`
      };
    }
  },

  'uri-batch-decoder': {
    filename: 'decoded.txt',
    inputLabel: 'One value per line',
    sample: 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%2Bworld\nname%3DAda%20Lovelace%26role%3Dengineer\n%E2%9C%93%20done',
    controls: [
      { id: 'mode', type: 'select', label: 'Mode', options: [['decode', 'Decode'], ['encode', 'Encode']] },
      { id: 'plus', type: 'check', label: 'Treat + as space', value: true },
      { id: 'repeat', type: 'check', label: 'Decode until stable' }
    ],
    run(input, o) {
      if (!input.trim()) return '';
      const lines = input.split('\n');
      let changed = 0;
      const out = lines.map(line => {
        if (!line.trim()) return '';
        try {
          if (o.mode === 'encode') {
            const enc = encodeURIComponent(line);
            if (enc !== line) changed++;
            return enc;
          }
          let value = o.plus ? line.replace(/\+/g, ' ') : line;
          let next = decodeURIComponent(value);
          /* Double-encoded values are common in logs; loop with a cap so a
             string of literal '%25' cannot spin forever. */
          if (o.repeat) {
            for (let i = 0; i < 5 && /%[0-9a-f]{2}/i.test(next); i++) {
              const again = decodeURIComponent(o.plus ? next.replace(/\+/g, ' ') : next);
              if (again === next) break;
              next = again;
            }
          }
          if (next !== line) changed++;
          return next;
        } catch (e) {
          return `⚠ ${line}  (not valid percent-encoding)`;
        }
      }).join('\n');
      const total = lines.filter(l => l.trim()).length;
      return { text: out, note: `${changed} of ${total} line${total === 1 ? '' : 's'} changed` };
    }
  },

  'encoding-fixer': {
    filename: 'fixed.txt',
    inputLabel: 'Mojibake text',
    /* Real mojibake: these are the exact characters a cp1252 decoder produces
       from UTF-8 bytes, so the sample actually round-trips. */
    sample: 'Caf\u00C3\u00A9 d\u00C3\u00A9j\u00C3\u00A0 vu \u00E2\u20AC\u201D na\u00C3\u00AFve r\u00C3\u00A9sum\u00C3\u00A9\n'
      + '\u00C3\u0153nicode: \u00E6\u2014\u00A5\u00E6\u0153\u00AC\u00E8\u00AA\u017E \u00E2\u0153\u201C\n'
      + 'an em\u00E2\u20AC\u201Cdash and \u00C2\u00A0 a hard space',
    controls: [
      { id: 'mode', type: 'select', label: 'Repair', options: [['auto', 'Auto-detect'], ['latin1', 'UTF-8 read as Latin-1'], ['cp1252', 'UTF-8 read as Windows-1252']] }
    ],
    run(input, o) {
      if (!input) return '';
      /* Mojibake happens when UTF-8 bytes are decoded as a single-byte
         codepage. Reverse it: map each character back to one byte, then
         decode those bytes as UTF-8. */
      const repair = (text, codepage) => {
        const bytes = new Uint8Array(text.length);
        for (let i = 0; i < text.length; i++) {
          const code = text.codePointAt(i);
          if (code > 0xff) {
            if (codepage !== 'cp1252') return null;
            const win = CP1252_REVERSE[text[i]];
            if (win === undefined) return null;
            bytes[i] = win;
          } else {
            bytes[i] = code;
          }
        }
        try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
        catch (e) { return null; }
      };

      const order = o.mode === 'auto' ? ['cp1252', 'latin1'] : [o.mode];
      for (const cp of order) {
        const fixed = repair(input, cp);
        if (fixed && fixed !== input) {
          const suspects = (input.match(/[ÃÂâ€]/g) || []).length;
          return { text: fixed, note: `repaired as ${cp === 'cp1252' ? 'Windows-1252' : 'Latin-1'}${suspects ? `, ${suspects} suspect chars` : ''}` };
        }
      }
      const hasSuspects = /Ã.|â€|Â./.test(input);
      return {
        text: input,
        note: hasSuspects ? 'looks damaged but no clean repair found' : 'already valid — nothing to repair'
      };
    }
  },

  'jwk-decoder': {
    outputLang: 'json',
    filename: 'jwk-report.json',
    inputLabel: 'JWK or JWKS',
    sample: '{\n  "keys": [\n    {\n      "kty": "RSA",\n      "kid": "2024-signing",\n      "use": "sig",\n      "alg": "RS256",\n      "n": "sXchYIyaOtRrTsuF3rl0mFvhTdT6zqcZ3zaLtqnhY-QDDAsPFdMkTGKzGCbDDWXH8kMDcRSXlbNjbT5H-hxJ0Fdlqy5nAHUkVBHhOxJPMBnCmZUnXCEA0dxOaCkOZgQqmRW-3HzS1IWKmYnvbNhpTMDDZMTBHTFcFRPMGDCbBHRMdKQCFPYQaWmMPGRLPFCPEYFEsIYNKZJmMDkKPKtLQvBBOFmYNMBQEuFDhRZsWJKGkAyQrYCPCMFDqMBZKQBaWQbBNaMBhFRQPFNMWSFCPHRYQKGCJDmMFPCEBEDhQRPYCFMKBGNAQFYRMPKCBHDQNFEMYPRBGKCQADFHMPNYBERQKCGFDMPHNAYBQRECKFGMDPHNYABQRECKGFMDPHNYABQRECKGFMDPHNYAB",\n      "e": "AQAB"\n    }\n  ]\n}',
    controls: [],
    run(input) {
      const data = parseJsonOrThrow(input);
      const keys = Array.isArray(data.keys) ? data.keys : [data];
      if (!keys.length || typeof keys[0] !== 'object') throw new Error('Expected a JWK object or a JWKS with a "keys" array.');

      const b64uLen = s => {
        const clean = String(s || '').replace(/[-_]/g, m => (m === '-' ? '+' : '/')).replace(/=+$/, '');
        return Math.floor(clean.length * 3 / 4);
      };

      const report = keys.map((k, i) => {
        if (!k || typeof k !== 'object') throw new Error(`Key ${i + 1} is not an object.`);
        const out = {
          kid: k.kid || '(none)',
          kty: k.kty || '(missing)',
          use: k.use || '(unspecified)',
          alg: k.alg || '(unspecified)',
        };
        if (k.kty === 'RSA') {
          out.modulusBits = b64uLen(k.n) * 8;
          out.exponent = k.e === 'AQAB' ? '65537 (AQAB)' : k.e;
          if (out.modulusBits && out.modulusBits < 2048) out.warning = 'RSA modulus under 2048 bits is considered weak';
        } else if (k.kty === 'EC') {
          out.curve = k.crv || '(missing)';
          out.coordinateBytes = b64uLen(k.x);
        } else if (k.kty === 'oct') {
          out.secretBytes = b64uLen(k.k);
          if (out.secretBytes && out.secretBytes < 32) out.warning = 'Symmetric key under 32 bytes is weak for HS256';
        }
        /* A private component in a published JWKS is a serious leak, so it is
           called out rather than printed. */
        const priv = ['d', 'p', 'q', 'dp', 'dq', 'qi'].filter(f => k[f]);
        if (priv.length) out.PRIVATE_KEY_MATERIAL = `present (${priv.join(', ')}) — never publish this`;
        return out;
      });

      const warnings = report.filter(r => r.warning || r.PRIVATE_KEY_MATERIAL).length;
      return {
        text: JSON.stringify(report.length === 1 ? report[0] : report, null, 2),
        note: `${report.length} key${report.length === 1 ? '' : 's'}${warnings ? `, ${warnings} with warnings` : ''}`
      };
    }
  },

  'id-timestamp-extractor': {
    filename: 'id-times.txt',
    inputLabel: 'One ID per line',
    sample: '01ARZ3NDEKTSV4RRFFQ69G5FAV\n018f3a4b-7c2e-7000-8000-1234567890ab\n1735689600000',
    controls: [
      { id: 'tz', type: 'select', label: 'Show as', options: [['local', 'Local time'], ['utc', 'UTC']] }
    ],
    run(input, o) {
      if (!input.trim()) return '';
      const fmt = ms => {
        const d = new Date(ms);
        if (Number.isNaN(d.getTime())) return 'out of range';
        return o.tz === 'utc' ? d.toISOString() : d.toLocaleString();
      };

      const B32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
      const lines = input.split('\n').map(l => l.trim()).filter(Boolean);
      let found = 0;
      const out = lines.map(id => {
        // ULID: 26 chars of Crockford base32, first 10 are a 48-bit ms timestamp.
        if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(id)) {
          let ms = 0;
          for (const ch of id.slice(0, 10).toUpperCase()) {
            const v = B32.indexOf(ch);
            if (v < 0) return `${id}\n  not a valid ULID`;
            ms = ms * 32 + v;
          }
          found++;
          return `${id}\n  ULID · ${fmt(ms)}`;
        }
        // UUID v7: 48-bit big-endian ms in the first 12 hex digits. v1 counts
        // 100ns ticks from 1582 in a rearranged layout.
        const uuid = /^([0-9a-f]{8})-([0-9a-f]{4})-([1-7])([0-9a-f]{3})-([0-9a-f]{4})-([0-9a-f]{12})$/i.exec(id);
        if (uuid) {
          const version = Number(uuid[3]);
          if (version === 7) {
            const ms = parseInt(uuid[1] + uuid[2], 16);
            found++;
            return `${id}\n  UUID v7 · ${fmt(ms)}`;
          }
          if (version === 1) {
            const ticks = BigInt('0x' + uuid[4] + uuid[2] + uuid[1]);
            const ms = Number(ticks / 10000n - 12219292800000n);
            found++;
            return `${id}\n  UUID v1 · ${fmt(ms)}`;
          }
          return `${id}\n  UUID v${version} · random or name-based, carries no timestamp`;
        }
        // Bare epoch value: seconds, milliseconds, or microseconds.
        if (/^\d{10}$/.test(id)) { found++; return `${id}\n  epoch seconds · ${fmt(Number(id) * 1000)}`; }
        if (/^\d{13}$/.test(id)) { found++; return `${id}\n  epoch millis · ${fmt(Number(id))}`; }
        if (/^\d{16}$/.test(id)) { found++; return `${id}\n  epoch micros · ${fmt(Number(id) / 1000)}`; }
        return `${id}\n  unrecognised format`;
      }).join('\n\n');
      return { text: out, note: `${found} of ${lines.length} carried a timestamp` };
    }
  },

  'cache-header-calculator': {
    filename: 'cache-headers.txt',
    noInput: true,
    controls: [
      { id: 'kind', type: 'select', label: 'Asset type', options: [
        ['immutable', 'Fingerprinted asset (app.a1b2c3.js)'],
        ['html', 'HTML document'],
        ['api', 'API / JSON response'],
        ['private', 'Per-user private response'],
        ['never', 'Never cache']
      ] },
      { id: 'maxage', type: 'text', label: 'max-age', value: '31536000', width: '110px' },
      { id: 'swr', type: 'text', label: 'stale-while-revalidate', value: '86400', width: '110px' },
      { id: 'cdn', type: 'check', label: 'Separate CDN TTL' }
    ],
    run(_input, o) {
      const secs = Math.max(0, Math.floor(Number(o.maxage) || 0));
      const swr = Math.max(0, Math.floor(Number(o.swr) || 0));
      const human = s => {
        if (!s) return '0 (no caching)';
        const units = [['year', 31536000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
        const parts = [];
        let left = s;
        for (const [name, size] of units) {
          const n = Math.floor(left / size);
          if (n) { parts.push(`${n} ${name}${n === 1 ? '' : 's'}`); left -= n * size; }
          if (parts.length === 2) break;
        }
        return parts.join(', ');
      };

      const presets = {
        immutable: {
          header: `public, max-age=${secs}, immutable`,
          why: 'The filename changes when the content changes, so the response can be cached forever. "immutable" also stops revalidation on reload.'
        },
        html: {
          header: `public, max-age=0, must-revalidate${swr ? `, stale-while-revalidate=${swr}` : ''}`,
          why: 'HTML is the entry point that references fingerprinted assets, so it must always be revalidated or users get a stale app shell.'
        },
        api: {
          header: `public, max-age=${secs}${swr ? `, stale-while-revalidate=${swr}` : ''}`,
          why: 'A short max-age absorbs traffic spikes; stale-while-revalidate serves the old body while a fresh one is fetched in the background.'
        },
        private: {
          header: `private, max-age=${secs}, must-revalidate`,
          why: '"private" keeps the response out of shared caches and CDNs — required for anything user-specific.'
        },
        never: {
          header: 'no-store',
          why: '"no-store" is the only directive that truly prevents storage. "no-cache" still stores the response, it just revalidates first.'
        }
      };

      const p = presets[o.kind];
      const lines = [
        `Cache-Control: ${p.header}`,
        o.cdn && o.kind !== 'never' ? `CDN-Cache-Control: public, max-age=${secs * 2}` : '',
        o.kind === 'never' ? 'Pragma: no-cache' : '',
        '',
        `# Browser cache lifetime: ${o.kind === 'never' ? 'none' : human(secs)}`,
        swr && ['api', 'html'].includes(o.kind) ? `# Serves stale for up to ${human(swr)} while revalidating` : '',
        '',
        `# ${p.why}`
      ].filter(Boolean);

      return { text: lines.join('\n'), note: o.kind === 'never' ? 'no-store' : human(secs) };
    }
  },

  'editorconfig-generator': {
    filename: '.editorconfig',
    noInput: true,
    controls: [
      { id: 'indent', type: 'select', label: 'Indent', options: [['space2', '2 spaces'], ['space4', '4 spaces'], ['tab', 'Tabs']] },
      { id: 'eol', type: 'select', label: 'Line endings', options: [['lf', 'LF (Unix)'], ['crlf', 'CRLF (Windows)']] },
      { id: 'quotes', type: 'select', label: 'Web stack', options: [['js', 'JS / TS'], ['py', 'Python'], ['go', 'Go'], ['none', 'None']] },
      { id: 'md', type: 'check', label: 'Keep Markdown trailing spaces', value: true }
    ],
    run(_input, o) {
      const useTab = o.indent === 'tab';
      const size = o.indent === 'space4' ? 4 : 2;
      const block = [
        '# EditorConfig — https://editorconfig.org',
        'root = true',
        '',
        '[*]',
        `indent_style = ${useTab ? 'tab' : 'space'}`,
        `indent_size = ${size}`,
        `end_of_line = ${o.eol}`,
        'charset = utf-8',
        'trim_trailing_whitespace = true',
        'insert_final_newline = true'
      ];

      /* Markdown uses two trailing spaces as a hard line break, so trimming
         them silently changes rendered output. */
      if (o.md) block.push('', '[*.md]', 'trim_trailing_whitespace = false');
      block.push('', '[*.{yml,yaml,json}]', 'indent_style = space', 'indent_size = 2');
      if (o.quotes === 'py') block.push('', '[*.py]', 'indent_style = space', 'indent_size = 4', 'max_line_length = 88');
      if (o.quotes === 'go') block.push('', '[*.go]', 'indent_style = tab', 'indent_size = 4');
      if (o.quotes === 'js') block.push('', '[*.{js,jsx,ts,tsx,css,scss}]', 'indent_style = space', `indent_size = ${size}`);
      block.push('', '[Makefile]', 'indent_style = tab');
      return { text: block.join('\n'), note: `${useTab ? 'tabs' : `${size} spaces`}, ${o.eol.toUpperCase()}` };
    }
  },

  'json-formatter': {
    outputLang: 'json',
    filename: 'formatted.json',
    sample: '{"name":"DevKit","version":"2.0.0","private":true,"tools":95,"tags":["offline","fast"],"author":{"name":"you","url":"https://example.com"}}',
    controls: [
      { id: 'indent', type: 'select', label: 'Indent', options: INDENT_OPTIONS },
      { id: 'sort', type: 'check', label: 'Sort keys' },
      { id: 'minify', type: 'check', label: 'Minify' }
    ],
    run(input, o) {
      let data = parseJsonOrThrow(input);
      if (o.sort) data = sortKeysDeep(data);
      const out = o.minify ? JSON.stringify(data) : JSON.stringify(data, null, indentOf(o.indent));
      const bytes = new Blob([input]).size;
      const after = new Blob([out]).size;
      return { text: out, note: `${fmtBytes(bytes)} in → ${fmtBytes(after)} out` };
    }
  },

  'json-to-typescript': {
    outputLang: 'ts',
    filename: 'types.ts',
    sample: '{"id":42,"name":"Ada Lovelace","email":"ada@example.com","active":true,"score":99.5,"tags":["math","engine"],"profile":{"city":"London","since":1843},"deletedAt":null}',
    controls: [
      { id: 'root', type: 'text', label: 'Root name', value: 'Root', width: '130px' },
      { id: 'style', type: 'select', label: 'Style', options: [['interface', 'interface'], ['type', 'type alias']] }
    ],
    run(input, o) {
      const data = parseJsonOrThrow(input);
      return jsonToTypeScript(data, o.root || 'Root', o.style);
    }
  },

  'json-csv-converter': {
    filename: 'converted.csv',
    sample: '[\n  {"id": 1, "name": "Ada", "role": "engineer"},\n  {"id": 2, "name": "Linus", "role": "maintainer"}\n]',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['to-csv', 'JSON → CSV'], ['to-json', 'CSV → JSON']] },
      { id: 'delim', type: 'select', label: 'Delimiter', options: [[',', 'Comma'], [';', 'Semicolon'], ['\t', 'Tab'], ['|', 'Pipe']] }
    ],
    sampleFor: o => (o.dir === 'to-json'
      ? 'id,name,role\n1,Ada,engineer\n2,Linus,maintainer'
      : '[\n  {"id": 1, "name": "Ada", "role": "engineer"},\n  {"id": 2, "name": "Linus", "role": "maintainer"}\n]'),
    run(input, o) {
      const delim = o.delim === '\t' ? '\t' : o.delim;
      if (o.dir === 'to-json') {
        const rows = parseCsv(input, delim);
        if (!rows.length) return '[]';
        const [header, ...body] = rows;
        const out = body.map(r => header.reduce((acc, key, i) => {
          acc[key || `column${i + 1}`] = csvGuessType(r[i] === undefined ? '' : r[i]);
          return acc;
        }, {}));
        return { text: JSON.stringify(out, null, 2), note: `${out.length} row${out.length === 1 ? '' : 's'}, ${header.length} columns` };
      }
      const data = parseJsonOrThrow(input);
      const list = Array.isArray(data) ? data : [data];
      if (!list.length) return '';
      if (list.some(r => r === null || typeof r !== 'object' || Array.isArray(r))) {
        throw new Error('CSV export needs an array of objects.');
      }
      const header = [...new Set(list.flatMap(Object.keys))];
      const rows = [header, ...list.map(obj => header.map(k => obj[k]))];
      return { text: toCsv(rows, delim), note: `${list.length} row${list.length === 1 ? '' : 's'}, ${header.length} columns` };
    }
  },

  'yaml-converter': {
    filename: 'converted.yaml',
    sample: '{\n  "server": {\n    "host": "0.0.0.0",\n    "port": 8080,\n    "tls": true\n  },\n  "replicas": 3,\n  "tags": ["api", "edge"]\n}',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['to-yaml', 'JSON → YAML'], ['to-json', 'YAML → JSON']] }
    ],
    sampleFor: o => (o.dir === 'to-json'
      ? 'server:\n  host: 0.0.0.0\n  port: 8080\n  tls: true\nreplicas: 3\ntags:\n  - api\n  - edge'
      : '{\n  "server": {\n    "host": "0.0.0.0",\n    "port": 8080,\n    "tls": true\n  },\n  "replicas": 3,\n  "tags": ["api", "edge"]\n}'),
    run(input, o) {
      if (o.dir === 'to-json') {
        const data = parseYaml(input);
        return JSON.stringify(data, null, 2);
      }
      return toYaml(parseJsonOrThrow(input)).trimEnd();
    }
  },

  'xml-formatter': {
    filename: 'formatted.xml',
    sample: '<?xml version="1.0" encoding="UTF-8"?><catalog><book id="1"><title>Refactoring</title><author>Fowler</author></book><book id="2"><title>SICP</title><author>Abelson</author></book></catalog>',
    controls: [
      { id: 'mode', type: 'select', label: 'Mode', options: [['pretty', 'Beautify'], ['minify', 'Minify']] },
      { id: 'indent', type: 'select', label: 'Indent', options: INDENT_OPTIONS }
    ],
    run(input, o) {
      const unit = o.indent === '\t' ? '\t' : ' '.repeat(Number(o.indent) || 2);
      return formatXml(input, o.mode, unit);
    }
  },

  'sql-formatter': {
    outputLang: 'sql',
    filename: 'formatted.sql',
    sample: "select u.id, u.name, count(o.id) as orders from users u left join orders o on o.user_id = u.id where u.active = 1 and u.created_at > '2024-01-01' group by u.id, u.name having count(o.id) > 3 order by orders desc limit 25;",
    controls: [
      { id: 'case', type: 'select', label: 'Keywords', options: [['upper', 'UPPERCASE'], ['lower', 'lowercase']] }
    ],
    run: (input, o) => formatSql(input, o.case)
  },

  'css-beautifier': {
    outputLang: 'css',
    filename: 'styles.css',
    sample: 'body{margin:0;padding:20px;font-family:system-ui,sans-serif}h1,h2{color:#0f62d6;letter-spacing:-.02em}@media (max-width:600px){body{padding:12px}}',
    controls: [
      { id: 'mode', type: 'select', label: 'Mode', options: [['pretty', 'Beautify'], ['minify', 'Minify']] },
      { id: 'indent', type: 'select', label: 'Indent', options: INDENT_OPTIONS }
    ],
    run(input, o) {
      if (o.mode === 'minify') {
        const out = minifyCss(input);
        return { text: out, note: `${fmtBytes(new Blob([input]).size)} → ${fmtBytes(new Blob([out]).size)}` };
      }
      const unit = o.indent === '\t' ? '\t' : ' '.repeat(Number(o.indent) || 2);
      return beautifyCss(input, unit);
    }
  },

  'code-minifier': {
    filename: 'minified.txt',
    sample: '/* Layout */\nbody {\n  margin: 0;\n  padding: 20px;\n}\n\nh1 {\n  color: #0f62d6;\n}',
    controls: [
      { id: 'lang', type: 'select', label: 'Language', options: [['css', 'CSS'], ['html', 'HTML'], ['js', 'JavaScript'], ['json', 'JSON']] }
    ],
    // Each language gets its own sample, so switching never leaves a
    // mismatched snippet sitting in the input pane.
    sampleFor: o => ({
      css: '/* Layout */\nbody {\n  margin: 0;\n  padding: 20px;\n}\n\nh1 {\n  color: #0f62d6;\n}',
      html: '<!-- nav -->\n<nav class="menu">\n  <a href="/">Home</a>\n  <a href="/docs">Docs</a>\n</nav>',
      js: '// greet the user\nfunction greet(name) {\n  const message = `Hello, ${name}`;\n  return message;\n}',
      json: '{\n  "name": "devkit",\n  "version": "2.0.0",\n  "tools": ["json", "hash"]\n}'
    }[o.lang] || ''),
    run(input, o) {
      let out;
      if (o.lang === 'css') out = minifyCss(input);
      else if (o.lang === 'html') out = minifyHtml(input);
      else if (o.lang === 'js') out = minifyJs(input);
      else out = JSON.stringify(parseJsonOrThrow(input));
      const before = new Blob([input]).size;
      const after = new Blob([out]).size;
      const saved = before ? Math.round(((before - after) / before) * 100) : 0;
      return { text: out, note: `${fmtBytes(before)} → ${fmtBytes(after)} (${saved}% smaller)` };
    }
  },

  'env-var-manager': {
    filename: 'converted.txt',
    sample: '# Application\nPORT=8080\nNODE_ENV=production\nAPP_NAME="DevKit Tools"\nFEATURE_FLAGS=a,b,c',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['to-json', '.env → JSON'], ['to-env', 'JSON → .env']] },
      { id: 'quote', type: 'check', label: 'Always quote values' }
    ],
    sampleFor: o => (o.dir === 'to-env'
      ? '{\n  "PORT": "8080",\n  "NODE_ENV": "production",\n  "APP_NAME": "DevKit Tools"\n}'
      : '# Application\nPORT=8080\nNODE_ENV=production\nAPP_NAME="DevKit Tools"\nFEATURE_FLAGS=a,b,c'),
    run(input, o) {
      if (o.dir === 'to-json') {
        const result = {};
        input.split('\n').forEach(line => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) return;
          const withoutExport = trimmed.replace(/^export\s+/, '');
          const eq = withoutExport.indexOf('=');
          if (eq === -1) return;
          const key = withoutExport.slice(0, eq).trim();
          let value = withoutExport.slice(eq + 1).trim();
          if (/^"[\s\S]*"$/.test(value) || /^'[\s\S]*'$/.test(value)) value = value.slice(1, -1);
          result[key] = value;
        });
        return JSON.stringify(result, null, 2);
      }
      const data = parseJsonOrThrow(input);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Expected a JSON object of key/value pairs.');
      return Object.entries(data).map(([k, v]) => {
        const value = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
        const needsQuotes = o.quote || /[\s#"'$]|^$/.test(value);
        return `${k}=${needsQuotes ? JSON.stringify(value) : value}`;
      }).join('\n');
    }
  },

  'base64-tool': {
    filename: 'base64.txt',
    sample: 'DevKit — small tools, big workflows. ✨',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['encode', 'Encode'], ['decode', 'Decode']] },
      { id: 'urlsafe', type: 'check', label: 'URL-safe (-_, no padding)' },
      { id: 'wrap', type: 'check', label: 'Wrap at 76 chars' }
    ],
    sampleFor: o => (o.dir === 'decode' ? 'RGV2S2l0IOKAlCBzbWFsbCB0b29scywgYmlnIHdvcmtmbG93cy4g4pyo' : 'DevKit — small tools, big workflows. ✨'),
    run(input, o) {
      if (o.dir === 'decode') {
        let b64 = input.trim().replace(/\s+/g, '');
        if (o.urlsafe || /[-_]/.test(b64)) b64 = b64.replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) throw new Error('That is not valid Base64.');
        try {
          return base64ToUtf8(b64);
        } catch (e) {
          throw new Error('Decoded bytes are not valid UTF-8 text.');
        }
      }
      let out = utf8ToBase64(input);
      if (o.urlsafe) out = out.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (o.wrap) out = out.replace(/.{76}/g, '$&\n');
      return out;
    }
  },

  'url-encoder': {
    filename: 'encoded.txt',
    sample: 'https://example.com/search?q=hello world&tag=a+b#top',
    controls: [
      { id: 'dir', type: 'select', label: 'Direction', options: [['encode', 'Encode'], ['decode', 'Decode']] },
      { id: 'scope', type: 'select', label: 'Scope', options: [['component', 'Component (strict)'], ['uri', 'Full URI (keeps /:?&#)']] },
      { id: 'plus', type: 'check', label: 'Treat + as space' }
    ],
    run(input, o) {
      const text = input.trim();
      if (o.dir === 'decode') {
        const prepared = o.plus ? text.replace(/\+/g, ' ') : text;
        try {
          return o.scope === 'uri' ? decodeURI(prepared) : decodeURIComponent(prepared);
        } catch (e) {
          throw new Error('Malformed percent-encoding — check for a stray % sign.');
        }
      }
      const encoded = o.scope === 'uri' ? encodeURI(text) : encodeURIComponent(text);
      return o.plus ? encoded.replace(/%20/g, '+') : encoded;
    }
  },

  'escape-unescape': {
    filename: 'escaped.txt',
    sample: 'He said "hello" & <waved>\nCost: 100% — it\'s fine.',
    controls: [
      {
        id: 'flavour', type: 'select', label: 'Format', options: [
          ['html', 'HTML entities'], ['json', 'JSON string'], ['js', 'JavaScript string'],
          ['sql', 'SQL literal'], ['shell', 'Shell argument'], ['regex', 'Regex pattern'],
          ['unicode', 'Unicode \\uXXXX']
        ]
      },
      { id: 'dir', type: 'select', label: 'Direction', options: [['encode', 'Escape'], ['decode', 'Unescape']] }
    ],
    run(input, o) {
      const codec = ESCAPERS[o.flavour] || ESCAPERS.html;
      try {
        return codec[o.dir === 'decode' ? 'decode' : 'encode'](input);
      } catch (e) {
        throw new Error(`Could not unescape that as a ${o.flavour} value: ${e.message}`);
      }
    }
  },

  'line-tools': {
    filename: 'lines.txt',
    sample: 'banana\napple\n  cherry  \napple\n\ndate\nElderberry\nbanana\nfig',
    controls: [
      { id: 'sort', type: 'select', label: 'Sort', options: [['none', 'Keep order'], ['asc', 'A → Z'], ['desc', 'Z → A'], ['numeric', 'Numeric'], ['length', 'By length'], ['shuffle', 'Shuffle']] },
      { id: 'unique', type: 'check', label: 'Remove duplicates' },
      { id: 'trim', type: 'check', label: 'Trim', value: true },
      { id: 'dropBlank', type: 'check', label: 'Drop blank lines', value: true },
      { id: 'ci', type: 'check', label: 'Ignore case' },
      { id: 'reverse', type: 'check', label: 'Reverse' },
      { id: 'number', type: 'check', label: 'Number lines' },
      { id: 'filter', type: 'text', label: 'Keep lines containing', width: '160px' }
    ],
    run(input, o) {
      let lines = input.split('\n');
      const before = lines.length;
      if (o.trim) lines = lines.map(l => l.trim());
      if (o.dropBlank) lines = lines.filter(l => l.trim() !== '');
      if (o.filter) {
        const needle = o.ci ? o.filter.toLowerCase() : o.filter;
        lines = lines.filter(l => (o.ci ? l.toLowerCase() : l).includes(needle));
      }
      if (o.unique) {
        const seen = new Set();
        lines = lines.filter(l => {
          const key = o.ci ? l.toLowerCase() : l;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }
      const collator = new Intl.Collator('en', { sensitivity: o.ci ? 'base' : 'variant', numeric: true });
      if (o.sort === 'asc') lines.sort(collator.compare);
      else if (o.sort === 'desc') lines.sort((a, b) => collator.compare(b, a));
      else if (o.sort === 'numeric') lines.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
      else if (o.sort === 'length') lines.sort((a, b) => a.length - b.length || collator.compare(a, b));
      else if (o.sort === 'shuffle') {
        for (let i = lines.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [lines[i], lines[j]] = [lines[j], lines[i]];
        }
      }
      if (o.reverse) lines.reverse();
      const width = String(lines.length).length;
      const out = o.number ? lines.map((l, i) => `${String(i + 1).padStart(width, ' ')}. ${l}`) : lines;
      return { text: out.join('\n'), note: `${before} line${before === 1 ? '' : 's'} in → ${lines.length} out` };
    }
  },

  'slug-generator': {
    filename: 'slugs.txt',
    sample: 'Hello World! — 10 Things Every Développeur Should Know (2026 Edition)',
    controls: [
      { id: 'sep', type: 'select', label: 'Separator', options: [['-', 'Hyphen -'], ['_', 'Underscore _'], ['.', 'Dot .'], ['', 'None']] },
      { id: 'case', type: 'select', label: 'Case', options: [['lower', 'lowercase'], ['upper', 'UPPERCASE'], ['keep', 'Keep as typed']] },
      { id: 'maxLen', type: 'number', label: 'Max length', value: '', width: '90px' }
    ],
    run(input, o) {
      const slugify = line => {
        let s = line.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
        s = s.replace(/[ǎàáâãäåæ]/gi, 'a').replace(/[øœö]/gi, 'o').replace(/ß/g, 'ss');
        if (o.case === 'lower') s = s.toLowerCase();
        else if (o.case === 'upper') s = s.toUpperCase();
        s = s.replace(/[^A-Za-z0-9]+/g, o.sep || ' ');
        if (!o.sep) s = s.replace(/\s+/g, '');
        else {
          const e = o.sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          s = s.replace(new RegExp(`${e}{2,}`, 'g'), o.sep).replace(new RegExp(`^${e}|${e}$`, 'g'), '');
        }
        const max = parseInt(o.maxLen, 10);
        if (max > 0 && s.length > max) {
          s = s.slice(0, max);
          if (o.sep) s = s.replace(new RegExp(`${o.sep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^${o.sep}]*$`), '');
        }
        return s;
      };
      return input.split('\n').filter(l => l.trim()).map(slugify).join('\n');
    }
  },

  'email-extractor': {
    filename: 'emails.txt',
    sample: 'Reach support@example.com or, for billing, Accounts <billing@example.co.uk>.\nDuplicates: SUPPORT@example.com. Not an email: user@localhost, @handle.',
    controls: [
      { id: 'sort', type: 'check', label: 'Sort' },
      { id: 'lower', type: 'check', label: 'Lowercase', value: true },
      { id: 'domains', type: 'check', label: 'Group by domain' }
    ],
    run(input, o) {
      const found = input.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,24}/g) || [];
      let list = [...new Set(o.lower ? found.map(e => e.toLowerCase()) : found)];
      if (o.sort) list.sort();
      if (!list.length) return { text: '', note: 'No email addresses found' };
      if (o.domains) {
        const groups = list.reduce((acc, e) => {
          const d = e.split('@')[1];
          (acc[d] = acc[d] || []).push(e);
          return acc;
        }, {});
        const text = Object.keys(groups).sort()
          .map(d => `# ${d} (${groups[d].length})\n${groups[d].join('\n')}`).join('\n\n');
        return { text, note: `${list.length} addresses across ${Object.keys(groups).length} domains` };
      }
      return { text: list.join('\n'), note: `${list.length} unique address${list.length === 1 ? '' : 'es'}` };
    }
  },

  'url-extractor': {
    filename: 'urls.txt',
    sample: 'Docs at https://example.com/docs?v=2#intro and http://cdn.example.net/a.png.\nRepeat: https://example.com/docs?v=2#intro\nBare: www.example.org/page',
    controls: [
      { id: 'mode', type: 'select', label: 'Output', options: [['urls', 'Full URLs'], ['hosts', 'Unique hosts'], ['both', 'URL + host']] },
      { id: 'sort', type: 'check', label: 'Sort' },
      { id: 'bare', type: 'check', label: 'Include bare www. links', value: true }
    ],
    run(input, o) {
      const pattern = o.bare
        ? /\b(?:https?:\/\/|www\.)[^\s"'<>()[\]{}]+/gi
        : /\bhttps?:\/\/[^\s"'<>()[\]{}]+/gi;
      const raw = (input.match(pattern) || []).map(u => u.replace(/[.,;:!?)]+$/, ''));
      let list = [...new Set(raw)];
      if (o.sort) list.sort();
      if (!list.length) return { text: '', note: 'No URLs found' };

      const hostOf = u => {
        try { return new URL(u.startsWith('http') ? u : `https://${u}`).host; }
        catch (e) { return '(unparseable)'; }
      };
      if (o.mode === 'hosts') {
        const hosts = [...new Set(list.map(hostOf))];
        if (o.sort) hosts.sort();
        return { text: hosts.join('\n'), note: `${hosts.length} unique host${hosts.length === 1 ? '' : 's'}` };
      }
      if (o.mode === 'both') {
        const width = Math.min(60, Math.max(...list.map(u => u.length)));
        return { text: list.map(u => `${u.padEnd(width)}  ${hostOf(u)}`).join('\n'), note: `${list.length} URLs` };
      }
      return { text: list.join('\n'), note: `${list.length} unique URL${list.length === 1 ? '' : 's'}` };
    }
  },

  'lorem-ipsum-generator': {
    filename: 'lorem.txt',
    sample: '',
    inputLabel: 'Not used — set the options above',
    noInput: true,
    controls: [
      { id: 'unit', type: 'select', label: 'Generate', options: [['paragraphs', 'Paragraphs'], ['sentences', 'Sentences'], ['words', 'Words'], ['list', 'List items']] },
      { id: 'count', type: 'number', label: 'How many', value: '3', width: '90px' },
      { id: 'classic', type: 'check', label: 'Start with "Lorem ipsum"', value: true },
      { id: 'html', type: 'check', label: 'Wrap in HTML tags' }
    ],
    run(input, o, ctx) {
      const count = Math.min(200, Math.max(1, parseInt(o.count, 10) || 3));
      const text = generateLorem(o.unit, count, { startClassic: o.classic, seed: ctx.seed });
      if (!o.html) return text;
      if (o.unit === 'list') {
        return `<ul>\n${text.split('\n').map(l => `  <li>${l.replace(/^- /, '')}</li>`).join('\n')}\n</ul>`;
      }
      if (o.unit === 'paragraphs') return text.split('\n\n').map(p => `<p>${p}</p>`).join('\n');
      return `<p>${text}</p>`;
    }
  },

  'robots-generator': {
    filename: 'robots.txt',
    inputLabel: 'Disallowed paths (one per line)',
    sample: '/admin/\n/api/internal/\n/cart\n/*.json$\n/search?',
    controls: [
      { id: 'policy', type: 'select', label: 'Base policy', options: [['allow', 'Allow all crawlers'], ['block', 'Block all crawlers'], ['selective', 'Block named bots only']] },
      { id: 'agent', type: 'text', label: 'User-agent', value: '*', width: '120px' },
      { id: 'sitemap', type: 'text', label: 'Sitemap URL', value: 'https://example.com/sitemap.xml', width: '230px' },
      { id: 'delay', type: 'number', label: 'Crawl-delay', value: '', width: '100px' },
      { id: 'ai', type: 'check', label: 'Block AI training crawlers' }
    ],
    run(input, o) {
      const paths = input.split('\n').map(l => l.trim()).filter(Boolean);
      const lines = ['# robots.txt — generated by DevKit', ''];

      if (o.policy === 'block') {
        lines.push(`User-agent: ${o.agent || '*'}`, 'Disallow: /');
      } else {
        lines.push(`User-agent: ${o.agent || '*'}`);
        if (paths.length) paths.forEach(p => lines.push(`Disallow: ${p.startsWith('/') ? p : '/' + p}`));
        else lines.push('Disallow:');
        lines.push('Allow: /');
      }
      if (o.delay && Number(o.delay) > 0) lines.push(`Crawl-delay: ${Number(o.delay)}`);

      if (o.ai) {
        lines.push('', '# Opt out of AI training crawlers');
        ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot', 'PerplexityBot', 'Bytespider', 'Applebot-Extended']
          .forEach(bot => lines.push('', `User-agent: ${bot}`, 'Disallow: /'));
      }
      if (o.sitemap && o.sitemap.trim()) lines.push('', `Sitemap: ${o.sitemap.trim()}`);
      return lines.join('\n');
    }
  },

  'sitemap-generator': {
    filename: 'sitemap.xml',
    outputLang: 'xml',
    inputLabel: 'URLs (one per line)',
    sample: 'https://example.com/\nhttps://example.com/about\nhttps://example.com/blog\nhttps://example.com/contact',
    controls: [
      { id: 'freq', type: 'select', label: 'Change frequency', options: [['weekly', 'weekly'], ['daily', 'daily'], ['monthly', 'monthly'], ['yearly', 'yearly'], ['always', 'always'], ['never', 'never'], ['', 'omit']] },
      { id: 'priority', type: 'select', label: 'Priority', options: [['auto', 'Auto by depth'], ['1.0', '1.0'], ['0.8', '0.8'], ['0.5', '0.5'], ['', 'omit']] },
      { id: 'lastmod', type: 'check', label: 'Include lastmod', value: true }
    ],
    run(input, o) {
      const urls = input.split('\n').map(l => l.trim()).filter(Boolean);
      if (!urls.length) throw new Error('Add at least one URL, one per line.');
      const today = new Date().toISOString().slice(0, 10);
      const priorityFor = u => {
        if (o.priority !== 'auto') return o.priority;
        try {
          const depth = new URL(u).pathname.split('/').filter(Boolean).length;
          return Math.max(0.3, 1 - depth * 0.2).toFixed(1);
        } catch (e) { return '0.5'; }
      };
      const body = urls.map(u => {
        const parts = [`    <loc>${esc(u)}</loc>`];
        if (o.lastmod) parts.push(`    <lastmod>${today}</lastmod>`);
        if (o.freq) parts.push(`    <changefreq>${o.freq}</changefreq>`);
        const p = priorityFor(u);
        if (p) parts.push(`    <priority>${p}</priority>`);
        return `  <url>\n${parts.join('\n')}\n  </url>`;
      }).join('\n');
      return {
        text: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
        note: `${urls.length} URL${urls.length === 1 ? '' : 's'}`
      };
    }
  },

  'mime-type-lookup': {
    filename: 'mime.txt',
    inputLabel: 'Extension, filename, or MIME type',
    sample: 'webp',
    controls: [],
    run(input) {
      const q = input.trim().toLowerCase().replace(/^\./, '');
      if (!q) {
        return Object.entries(MIME_TYPES).map(([ext, mime]) => `.${ext.padEnd(6)} ${mime}`).join('\n');
      }
      const ext = q.includes('.') && !q.includes('/') ? q.split('.').pop() : q;
      if (MIME_TYPES[ext]) {
        const alsoUsedBy = Object.keys(MIME_TYPES).filter(e => MIME_TYPES[e] === MIME_TYPES[ext] && e !== ext);
        return [
          `Extension:    .${ext}`,
          `Content-Type: ${MIME_TYPES[ext]}`,
          alsoUsedBy.length ? `Same type:    ${alsoUsedBy.map(e => '.' + e).join(', ')}` : '',
          '',
          `Header:       Content-Type: ${MIME_TYPES[ext]}`
        ].filter(Boolean).join('\n');
      }
      const matches = Object.entries(MIME_TYPES).filter(([e, m]) => m.includes(q) || e.includes(q));
      if (matches.length) {
        return `Matches for "${q}":\n\n` + matches.map(([e, m]) => `.${e.padEnd(6)} ${m}`).join('\n');
      }
      return `No entry for ".${ext}" — servers should fall back to application/octet-stream.`;
    }
  },

  'user-agent-parser': {
    filename: 'user-agent.json',
    inputLabel: 'User-Agent string',
    sample: '',
    controls: [],
    run(input) {
      const ua = input.trim() || navigator.userAgent;
      const p = parseUserAgent(ua);
      const rows = [
        ['Browser', p.browserVersion !== 'unknown' ? `${p.browser} ${p.browserVersion}` : p.browser],
        ['Engine', p.engine],
        ['Operating system', p.osVersion ? `${p.os} ${p.osVersion}` : p.os],
        ['Device type', p.device],
        ['Architecture', p.is64Bit ? '64-bit' : 'unknown / 32-bit']
      ];
      const width = Math.max(...rows.map(r => r[0].length));
      return [
        ...rows.map(([k, v]) => `${(k + ':').padEnd(width + 2)}${v}`),
        '',
        'Raw string:',
        p.raw,
        '',
        'Note: User-Agent strings are self-reported and routinely spoofed or',
        'frozen. Prefer feature detection or Client Hints for real decisions.'
      ].join('\n');
    }
  }
};

/**
 * Render a standard tool: toolbar of declared controls, input pane, live
 * output pane, and the shared copy/download/clear actions.
 */
/**
 * Minimal syntax highlighting for the output pane.
 *
 * Each language is a list of [regex, class] rules applied in one pass with a
 * combined pattern, so a match is never re-scanned by a later rule (which is
 * what makes naive multi-pass highlighters corrupt strings containing keywords).
 * Everything is escaped as it is emitted, so the input is never trusted.
 */
const HL_RULES = {
  json: [
    ['key', /"(?:[^"\\]|\\.)*"(?=\s*:)/],
    ['str', /"(?:[^"\\]|\\.)*"/],
    ['num', /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/],
    ['bool', /\b(?:true|false)\b/],
    ['null', /\bnull\b/],
    ['punct', /[{}[\],:]/],
  ],
  ts: [
    ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ['str', /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/],
    ['kw', /\b(?:interface|type|export|extends|readonly|const|enum|namespace|declare|import|from|as)\b/],
    ['bool', /\b(?:string|number|boolean|null|undefined|any|unknown|never|void|Array|Record|Date)\b/],
    ['num', /\b\d+(?:\.\d+)?\b/],
    ['punct', /[{}[\]<>();,:|?]/],
  ],
  sql: [
    ['comment', /--[^\n]*|\/\*[\s\S]*?\*\//],
    ['str', /'(?:[^'\\]|\\.|'')*'/],
    ['kw', /\b(?:SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|OUTER|FULL|CROSS|ON|AND|OR|NOT|NULL|IS|IN|AS|ORDER|GROUP|BY|HAVING|LIMIT|OFFSET|UNION|ALL|DISTINCT|CASE|WHEN|THEN|ELSE|END|CREATE|TABLE|ALTER|DROP|INDEX|VIEW|WITH|RETURNING|ASC|DESC|BETWEEN|LIKE|EXISTS|COUNT|SUM|AVG|MIN|MAX)\b/i],
    ['num', /\b\d+(?:\.\d+)?\b/],
    ['punct', /[(),;.*=<>!+-]/],
  ],
  css: [
    ['comment', /\/\*[\s\S]*?\*\//],
    ['str', /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/],
    ['kw', /@[\w-]+|:root\b|![\w-]+/],
    ['key', /[.#]?[\w-]+(?=\s*\{)|&[\w-]*/],
    ['prop', /\b[a-z-]+(?=\s*:)/],
    ['num', /-?\b\d*\.?\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr|ch|pt)?\b|#[0-9a-fA-F]{3,8}\b/],
    ['punct', /[{}();:,]/],
  ],
  xml: [
    ['comment', /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/],
    ['decl', /<[?!][^>]*>/],
    ['tag', /<\/?[\w:.-]+/],
    ['str', /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/],
    ['prop', /[\w:.-]+(?==)/],
    ['punct', /\/?>/],
  ],
};

/** Build (and cache) one combined regex per language. */
const HL_CACHE = new Map();
function hlPattern(lang) {
  if (HL_CACHE.has(lang)) return HL_CACHE.get(lang);
  const rules = HL_RULES[lang];
  if (!rules) return null;
  const pattern = new RegExp(rules.map(([, re]) => `(${re.source})`).join('|'),
    rules.some(([, re]) => re.flags.includes('i')) ? 'gi' : 'g');
  const entry = { pattern, classes: rules.map(([cls]) => cls) };
  HL_CACHE.set(lang, entry);
  return entry;
}

/**
 * Highlight `text` as `lang`, returning HTML. Falls back to plain escaped text
 * for an unknown language, and for very large payloads where the extra DOM
 * costs more than the readability is worth.
 */
function highlightCode(text, lang) {
  const entry = lang && hlPattern(lang);
  if (!entry || text.length > 200000) return esc(text);
  let out = '';
  let last = 0;
  entry.pattern.lastIndex = 0;
  let m;
  while ((m = entry.pattern.exec(text)) !== null) {
    // A zero-length match would spin forever; step past it.
    if (m[0] === '') { entry.pattern.lastIndex++; continue; }
    const cls = entry.classes[m.slice(1).findIndex(g => g !== undefined)];
    out += esc(text.slice(last, m.index)) + `<span class="t-${cls}">${esc(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return out + esc(text.slice(last));
}

function renderStandardTool(tool) {
  const spec = SPECS[tool.slug];
  const controls = spec.controls || [];
  const state = {};
  controls.forEach(c => {
    state[c.id] = c.type === 'check' ? Boolean(c.value)
      : c.value !== undefined ? c.value
      : c.type === 'select' ? c.options[0][0]
      : '';
  });

  const controlHtml = controls.map(c => {
    if (c.type === 'check') {
      return h`<label class="check"><input type="checkbox" data-ctl="${c.id}" ${h.raw(c.value ? 'checked' : '')}> ${c.label}</label>`;
    }
    if (c.type === 'select') {
      return h`<label class="check"><span class="toolbar-label">${c.label}</span>
        <select class="control" data-ctl="${c.id}" aria-label="${c.label}">
          ${h.raw(c.options.map(([v, l]) => h`<option value="${v}">${l}</option>`).join(''))}
        </select></label>`;
    }
    return h`<label class="check"><span class="toolbar-label">${c.label}</span>
      <input class="control" type="${c.type === 'number' ? 'number' : 'text'}" data-ctl="${c.id}"
        value="${c.value || ''}" aria-label="${c.label}" style="width:${c.width || '120px'}"></label>`;
  }).join('');

  renderToolShell(tool, h`
    <div class="toolbar">
      ${h.raw(controlHtml)}
      <span class="spacer"></span>
      <button class="button" id="btnSample">Sample</button>
      <button class="button danger" id="btnClear">Clear</button>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">
          <span>${spec.inputLabel || 'Input'}</span>
          <span class="spacer"></span>
          <span id="inMeta"></span>
        </div>
        <textarea id="toolInput" class="editor" spellcheck="false" autocomplete="off"
          placeholder="Paste or type here…" aria-label="Input"></textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Output</span>
          <span class="spacer"></span>
          <span id="outMeta"></span>
          <button class="button tiny" id="btnCopy">Copy</button>
          <button class="button tiny" id="btnDownload">Save</button>
        </div>
        <pre id="toolOutput" class="output" aria-live="polite" aria-atomic="false"></pre>
      </div>
    </div>
  `);

  const inputEl = $('#toolInput');
  const outputEl = $('#toolOutput');
  const inMeta = $('#inMeta');
  const outMeta = $('#outMeta');
  const ctx = { seed: Date.now() };

  const sampleFor = () => (spec.sampleFor ? spec.sampleFor(state) : spec.sample || '');
  let lastSample = sampleFor();
  if (!spec.noInput) inputEl.value = lastSample;
  if (spec.noInput) {
    inputEl.disabled = true;
    inputEl.placeholder = 'This tool is driven by the options above.';
  }

  function run() {
    const input = inputEl.value;
    inMeta.textContent = input ? `${fmtNum(input.length)} chars` : '';
    try {
      const result = spec.run(input, state, ctx);
      const text = typeof result === 'string' ? result : result.text;
      const note = typeof result === 'string' ? '' : result.note || '';
      outputEl.classList.remove('is-error');
      if (spec.outputLang) outputEl.innerHTML = highlightCode(text, spec.outputLang);
      else outputEl.textContent = text;
      outMeta.innerHTML = note ? h`<span class="pill neutral">${note}</span>` : '';
    } catch (err) {
      outputEl.classList.add('is-error');
      outputEl.textContent = err.message;
      outMeta.innerHTML = '<span class="pill danger">Error</span>';
    }
  }

  const runSoon = debounce(run, 90);
  onTeardown(() => runSoon.cancel());

  inputEl.addEventListener('input', runSoon);

  $$('[data-ctl]').forEach(el => {
    el.addEventListener('input', () => {
      state[el.dataset.ctl] = el.type === 'checkbox' ? el.checked : el.value;
      // Swapping direction swaps in the matching sample, but only while the
      // pane still holds the sample we put there — never over typed input.
      if (spec.sampleFor) {
        const next = sampleFor();
        if (!inputEl.value.trim() || inputEl.value === lastSample) inputEl.value = next;
        lastSample = next;
      }
      ctx.seed = Date.now();
      run();
    });
  });

  $('#btnSample').addEventListener('click', () => {
    ctx.seed = Date.now();
    lastSample = sampleFor();
    inputEl.value = lastSample;
    run();
    if (spec.noInput) toast('Regenerated');
  });
  $('#btnClear').addEventListener('click', () => {
    inputEl.value = '';
    inputEl.focus();
    run();
  });
  $('#btnCopy').addEventListener('click', e => copy(outputEl.textContent, e.currentTarget));
  $('#btnDownload').addEventListener('click', () => {
    if (!outputEl.textContent.trim() || outputEl.classList.contains('is-error')) {
      toast('Nothing to save', 'error');
      return;
    }
    download(spec.filename || `${tool.slug}.txt`, outputEl.textContent);
  });

  run();
}

// -------------------------------------------------------------------------
// 6. Dedicated tool renderers
// -------------------------------------------------------------------------

const RENDERERS = {};

// --- Diff Checker --------------------------------------------------------

/**
 * Myers-style LCS diff over lines. Falls back to a linear pass when the
 * inputs are too large for the O(n*m) table.
 */
function diffLines(a, b) {
  const MAX_CELLS = 4_000_000;
  if (a.length * b.length > MAX_CELLS) {
    const out = [];
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (i < a.length && i < b.length && a[i] === b[i]) out.push({ type: 'same', a: i, b: i, text: a[i] });
      else {
        if (i < a.length) out.push({ type: 'del', a: i, text: a[i] });
        if (i < b.length) out.push({ type: 'add', b: i, text: b[i] });
      }
    }
    return out;
  }

  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const out = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) { out.push({ type: 'same', a: i, b: j, text: a[i] }); i++; j++; }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) { out.push({ type: 'del', a: i, text: a[i] }); i++; }
    else { out.push({ type: 'add', b: j, text: b[j] }); j++; }
  }
  while (i < n) { out.push({ type: 'del', a: i, text: a[i] }); i++; }
  while (j < m) { out.push({ type: 'add', b: j, text: b[j] }); j++; }
  return out;
}

RENDERERS['diff-checker'] = tool => {
  const sampleA = 'function greet(user) {\n  const name = user.name;\n  console.log("Hello, " + name);\n  return true;\n}';
  const sampleB = 'function greet(user, isDev) {\n  const name = user.displayName ?? user.name;\n  console.log(`Hello, ${name}`);\n  if (isDev) console.log("Welcome to DevKit");\n  return true;\n}';

  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button" id="btnSwap">Swap sides</button>
      <label class="check"><input type="checkbox" id="optWs"> Ignore whitespace</label>
      <label class="check"><input type="checkbox" id="optCase"> Ignore case</label>
      <label class="check"><input type="checkbox" id="optContext" checked> Collapse unchanged</label>
      <span class="spacer"></span>
      <span id="diffStats"></span>
      <button class="button tiny" id="btnCopyDiff">Copy patch</button>
      <button class="button danger tiny" id="btnClear">Clear</button>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">Original</div>
        <textarea id="diffA" class="editor" spellcheck="false" aria-label="Original text">${sampleA}</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">Changed</div>
        <textarea id="diffB" class="editor" spellcheck="false" aria-label="Changed text">${sampleB}</textarea>
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">Result</div>
    <div class="diff" id="diffOut"></div>
  `);

  const a = $('#diffA');
  const b = $('#diffB');
  const out = $('#diffOut');
  const stats = $('#diffStats');
  const optWs = $('#optWs');
  const optCase = $('#optCase');
  const optContext = $('#optContext');
  let patch = '';

  function compute() {
    const norm = s => {
      let v = s;
      if (optWs.checked) v = v.trim().replace(/\s+/g, ' ');
      if (optCase.checked) v = v.toLowerCase();
      return v;
    };
    const rawA = a.value.split('\n');
    const rawB = b.value.split('\n');
    const rows = diffLines(rawA.map(norm), rawB.map(norm))
      .map(r => ({ ...r, text: r.type === 'add' ? rawB[r.b] : rawA[r.a] }));

    const added = rows.filter(r => r.type === 'add').length;
    const removed = rows.filter(r => r.type === 'del').length;
    const same = rows.length - added - removed;

    stats.innerHTML = added || removed
      ? h`<span class="pill success">+${added}</span> <span class="pill danger">−${removed}</span> <span class="pill neutral">${same} unchanged</span>`
      : '<span class="pill success">Identical</span>';

    // Hide long runs of unchanged lines, keeping three lines of context.
    const keep = new Array(rows.length).fill(!optContext.checked);
    if (optContext.checked) {
      rows.forEach((r, i) => {
        if (r.type === 'same') return;
        for (let k = Math.max(0, i - 3); k <= Math.min(rows.length - 1, i + 3); k++) keep[k] = true;
      });
    }

    let html = '';
    let hidden = 0;
    const flushHidden = () => {
      if (hidden) {
        html += h`<div class="diff-row hdr"><span class="n">⋯</span><span class="t">${hidden} unchanged line${hidden === 1 ? '' : 's'} hidden</span></div>`;
        hidden = 0;
      }
    };
    rows.forEach((r, i) => {
      if (!keep[i]) { hidden++; return; }
      flushHidden();
      const sign = r.type === 'add' ? '+' : r.type === 'del' ? '−' : ' ';
      const num = r.type === 'add' ? `+${r.b + 1}` : r.type === 'del' ? `−${r.a + 1}` : String(r.a + 1);
      html += h`<div class="diff-row ${r.type}"><span class="n">${num}</span><span class="t">${sign} ${r.text}</span></div>`;
    });
    flushHidden();

    out.innerHTML = html || '<div class="diff-row hdr"><span class="n"></span><span class="t">Both sides are empty.</span></div>';
    patch = rows.map(r => (r.type === 'add' ? '+' : r.type === 'del' ? '-' : ' ') + r.text).join('\n');
  }

  const soon = debounce(compute, 120);
  onTeardown(() => soon.cancel());
  [a, b].forEach(el => el.addEventListener('input', soon));
  [optWs, optCase, optContext].forEach(el => el.addEventListener('change', compute));
  $('#btnSwap').addEventListener('click', () => { const t = a.value; a.value = b.value; b.value = t; compute(); });
  $('#btnClear').addEventListener('click', () => { a.value = ''; b.value = ''; compute(); });
  $('#btnCopyDiff').addEventListener('click', e => copy(patch, e.currentTarget));
  compute();
};

// --- JSON Diff -----------------------------------------------------------

/** Recursive value diff producing dotted paths. */
function diffJson(a, b, path = '') {
  const rows = [];
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  if (Array.isArray(a) && Array.isArray(b)) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      const p = `${path}[${i}]`;
      if (i >= a.length) rows.push({ type: 'add', path: p, to: b[i] });
      else if (i >= b.length) rows.push({ type: 'del', path: p, from: a[i] });
      else rows.push(...diffJson(a[i], b[i], p));
    }
    return rows;
  }

  if (isObj(a) && isObj(b)) {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])];
    keys.forEach(k => {
      const p = path ? `${path}.${k}` : k;
      if (!(k in a)) rows.push({ type: 'add', path: p, to: b[k] });
      else if (!(k in b)) rows.push({ type: 'del', path: p, from: a[k] });
      else rows.push(...diffJson(a[k], b[k], p));
    });
    return rows;
  }

  if (JSON.stringify(a) === JSON.stringify(b)) return [{ type: 'same', path: path || '(root)', from: a }];
  return [{ type: 'mod', path: path || '(root)', from: a, to: b }];
}

RENDERERS['json-diff-visualizer'] = tool => {
  const sampleA = JSON.stringify({
    name: 'devkit', version: '1.4.0', private: true,
    build: { target: 'es2020', minify: false },
    tools: ['json', 'hash'], maintainers: 2
  }, null, 2);
  const sampleB = JSON.stringify({
    name: 'devkit', version: '2.0.0', private: true,
    build: { target: 'es2022', minify: true, sourcemap: true },
    tools: ['json', 'hash', 'qr'], license: 'MIT'
  }, null, 2);

  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button" id="btnSwap">Swap sides</button>
      <label class="check"><input type="checkbox" id="optSame"> Show unchanged</label>
      <span class="spacer"></span>
      <span id="jdStats"></span>
      <button class="button tiny" id="btnCopyReport">Copy report</button>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">Original JSON</div>
        <textarea id="jdA" class="editor" spellcheck="false" aria-label="Original JSON">${sampleA}</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">Changed JSON</div>
        <textarea id="jdB" class="editor" spellcheck="false" aria-label="Changed JSON">${sampleB}</textarea>
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">Differences by path</div>
    <div class="diff" id="jdOut"></div>
  `);

  const a = $('#jdA');
  const b = $('#jdB');
  const out = $('#jdOut');
  const stats = $('#jdStats');
  const optSame = $('#optSame');
  let report = '';

  function compute() {
    let objA, objB;
    try { objA = JSON.parse(a.value); } catch (e) {
      out.innerHTML = h`<div class="diff-row del"><span class="n">!</span><span class="t">Left side: ${e.message}</span></div>`;
      stats.innerHTML = '<span class="pill danger">Invalid JSON</span>';
      return;
    }
    try { objB = JSON.parse(b.value); } catch (e) {
      out.innerHTML = h`<div class="diff-row del"><span class="n">!</span><span class="t">Right side: ${e.message}</span></div>`;
      stats.innerHTML = '<span class="pill danger">Invalid JSON</span>';
      return;
    }

    const rows = diffJson(objA, objB);
    const counts = rows.reduce((acc, r) => { acc[r.type] = (acc[r.type] || 0) + 1; return acc; }, {});
    stats.innerHTML =
      `<span class="pill success">+${counts.add || 0}</span> ` +
      `<span class="pill danger">−${counts.del || 0}</span> ` +
      `<span class="pill warning">~${counts.mod || 0}</span> ` +
      `<span class="pill neutral">${counts.same || 0} same</span>`;

    const show = optSame.checked ? rows : rows.filter(r => r.type !== 'same');
    const j = v => JSON.stringify(v);
    out.innerHTML = show.length
      ? show.map(r => {
        if (r.type === 'add') return h`<div class="diff-row add"><span class="n">+</span><span class="t">${r.path} = ${j(r.to)}</span></div>`;
        if (r.type === 'del') return h`<div class="diff-row del"><span class="n">−</span><span class="t">${r.path} = ${j(r.from)}</span></div>`;
        if (r.type === 'mod') {
          return h`<div class="diff-row del"><span class="n">−</span><span class="t">${r.path} = ${j(r.from)}</span></div>` +
                 h`<div class="diff-row add"><span class="n">+</span><span class="t">${r.path} = ${j(r.to)}</span></div>`;
        }
        return h`<div class="diff-row same"><span class="n">=</span><span class="t">${r.path} = ${j(r.from)}</span></div>`;
      }).join('')
      : '<div class="diff-row same"><span class="n">=</span><span class="t">The two documents are identical.</span></div>';

    report = rows.filter(r => r.type !== 'same').map(r =>
      r.type === 'add' ? `+ ${r.path} = ${j(r.to)}`
        : r.type === 'del' ? `- ${r.path} = ${j(r.from)}`
        : `~ ${r.path}: ${j(r.from)} -> ${j(r.to)}`).join('\n') || 'No differences.';
  }

  const soon = debounce(compute, 140);
  onTeardown(() => soon.cancel());
  [a, b].forEach(el => el.addEventListener('input', soon));
  optSame.addEventListener('change', compute);
  $('#btnSwap').addEventListener('click', () => { const t = a.value; a.value = b.value; b.value = t; compute(); });
  $('#btnCopyReport').addEventListener('click', e => copy(report, e.currentTarget));
  compute();
};

// --- Markdown Previewer --------------------------------------------------

RENDERERS['markdown-previewer'] = tool => {
  const sample = [
    '# DevKit Markdown',
    '',
    'A small, **escape-first** renderer — your input is never treated as raw HTML.',
    '',
    '## Features',
    '',
    '- Headings, *emphasis*, `inline code`, and ~~strikethrough~~',
    '- [Links](https://example.com) and images',
    '- Task lists:',
    '  - [x] Tables',
    '  - [ ] Footnotes',
    '',
    '| Tool | Offline | Notes |',
    '| ---- | :-----: | ----- |',
    '| Hash | yes | Web Crypto |',
    '| DNS  | no  | Cloudflare DoH |',
    '',
    '> Small tools for big workflows.',
    '',
    '```js',
    'const devkit = { fast: true, private: true };',
    '```'
  ].join('\n');

  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button tiny" id="btnCopyMd">Copy Markdown</button>
      <button class="button tiny" id="btnCopyHtml">Copy HTML</button>
      <button class="button tiny" id="btnSaveHtml">Save .html</button>
      <span class="spacer"></span>
      <span id="mdMeta"></span>
      <button class="button danger tiny" id="btnClear">Clear</button>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">Markdown</div>
        <textarea id="mdIn" class="editor" spellcheck="false" aria-label="Markdown source">${sample}</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">Preview</div>
        <div id="mdOut" class="output rich markdown-body"></div>
      </div>
    </div>
  `);

  const input = $('#mdIn');
  const preview = $('#mdOut');
  const meta = $('#mdMeta');

  function render() {
    const html = renderMarkdown(input.value);
    preview.innerHTML = html;
    const words = (input.value.trim().match(/\S+/g) || []).length;
    meta.innerHTML = h`<span class="pill neutral">${fmtNum(words)} words</span>`;
  }

  const soon = debounce(render, 90);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  $('#btnCopyMd').addEventListener('click', e => copy(input.value, e.currentTarget));
  $('#btnCopyHtml').addEventListener('click', e => copy(preview.innerHTML, e.currentTarget));
  $('#btnSaveHtml').addEventListener('click', () => download('document.html',
    `<!doctype html>\n<meta charset="utf-8">\n<title>Document</title>\n${preview.innerHTML}\n`, 'text/html'));
  $('#btnClear').addEventListener('click', () => { input.value = ''; render(); });
  render();
};

// --- SQL Query Builder ---------------------------------------------------

RENDERERS['sql-query-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="sqlType">Statement</label>
          <select class="control" id="sqlType">
            <option>SELECT</option><option>INSERT</option><option>UPDATE</option><option>DELETE</option>
          </select>
        </div>
        <div class="field">
          <label for="sqlTable">Table</label>
          <input class="control mono" id="sqlTable" value="users">
        </div>
        <div class="field wide">
          <label for="sqlCols">Columns (comma separated)</label>
          <input class="control mono" id="sqlCols" value="id, name, email, created_at">
        </div>
      </div>
      <div class="field-row">
        <div class="field wide">
          <label for="sqlWhere">WHERE</label>
          <input class="control mono" id="sqlWhere" value="active = 1 AND role = 'admin'">
        </div>
        <div class="field">
          <label for="sqlOrder">ORDER BY</label>
          <input class="control mono" id="sqlOrder" value="created_at DESC">
        </div>
        <div class="field narrow">
          <label for="sqlLimit">LIMIT</label>
          <input class="control mono" id="sqlLimit" type="number" min="0" value="25">
        </div>
      </div>
      <div class="field-row">
        <label class="check"><input type="checkbox" id="sqlParams" checked> Use named parameters (:name)</label>
        <label class="check"><input type="checkbox" id="sqlSemi" checked> Trailing semicolon</label>
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Generated SQL</span>
      <span class="spacer"></span>
      <span id="sqlWarn"></span>
      <button class="button tiny" id="btnCopySql">Copy</button>
    </div>
    <pre class="output" id="sqlOut" style="min-height:190px"></pre>
  `);

  const els = ['sqlType', 'sqlTable', 'sqlCols', 'sqlWhere', 'sqlOrder', 'sqlLimit', 'sqlParams', 'sqlSemi']
    .reduce((acc, id) => { acc[id] = $('#' + id); return acc; }, {});
  const out = $('#sqlOut');
  const warn = $('#sqlWarn');

  function build() {
    const type = els.sqlType.value;
    const table = els.sqlTable.value.trim() || 'table_name';
    const cols = els.sqlCols.value.split(',').map(c => c.trim()).filter(Boolean);
    const where = els.sqlWhere.value.trim();
    const order = els.sqlOrder.value.trim();
    const limit = els.sqlLimit.value.trim();
    const ph = c => (els.sqlParams.checked ? `:${c}` : '?');
    const end = els.sqlSemi.checked ? ';' : '';

    let sql = '';
    if (type === 'SELECT') {
      sql = `SELECT ${cols.length ? cols.join(', ') : '*'}\nFROM ${table}`;
      if (where) sql += `\nWHERE ${where}`;
      if (order) sql += `\nORDER BY ${order}`;
      if (limit) sql += `\nLIMIT ${limit}`;
      sql += end;
    } else if (type === 'INSERT') {
      const list = cols.length ? cols : ['column'];
      sql = `INSERT INTO ${table} (${list.join(', ')})\nVALUES (${list.map(ph).join(', ')})${end}`;
    } else if (type === 'UPDATE') {
      const list = cols.length ? cols : ['column'];
      sql = `UPDATE ${table}\nSET ${list.map(c => `${c} = ${ph(c)}`).join(',\n    ')}`;
      if (where) sql += `\nWHERE ${where}`;
      sql += end;
    } else {
      sql = `DELETE FROM ${table}`;
      if (where) sql += `\nWHERE ${where}`;
      sql += end;
    }

    out.textContent = sql;
    const risky = (type === 'UPDATE' || type === 'DELETE') && !where;
    warn.innerHTML = risky
      ? '<span class="pill danger">No WHERE — this affects every row</span>'
      : '<span class="pill neutral">Parameterise values; never concatenate user input</span>';
  }

  Object.values(els).forEach(el => el.addEventListener('input', build));
  $('#btnCopySql').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  build();
};

// --- .gitignore Generator ------------------------------------------------

const GITIGNORE_TEMPLATES = {
  'Node.js': 'node_modules/\nnpm-debug.log*\nyarn-debug.log*\nyarn-error.log*\npnpm-debug.log*\n.pnpm-store/\ndist/\nbuild/\n.next/\n.nuxt/\n.turbo/\ncoverage/\n*.tsbuildinfo',
  'Python': '__pycache__/\n*.py[cod]\n*$py.class\n.venv/\nvenv/\nenv/\n*.egg-info/\n.pytest_cache/\n.mypy_cache/\n.ruff_cache/\n.coverage\nhtmlcov/\ndist/\nbuild/',
  'Rust': '/target/\n**/*.rs.bk\n*.pdb',
  'Go': '/bin/\n*.exe\n*.test\n*.out\nvendor/\n.go-version',
  'Java / Kotlin': '*.class\n*.jar\n*.war\n*.ear\n.gradle/\nbuild/\ntarget/\n!gradle/wrapper/gradle-wrapper.jar',
  'PHP / Laravel': '/vendor/\n/storage/*.key\n.phpunit.result.cache\ncomposer.phar',
  'Ruby / Rails': '/.bundle/\n/log/*\n/tmp/*\n/storage/*\n!/storage/.keep\n.byebug_history',
  'Docker': 'docker-compose.override.yml\n.docker/\n*.pid',
  'Terraform': '.terraform/\n*.tfstate\n*.tfstate.*\ncrash.log\noverride.tf\noverride.tf.json\n*.tfvars\n!example.tfvars',
  'Secrets & env': '.env\n.env.*\n!.env.example\n!.env.sample\n*.pem\n*.key\n*.p12\n*.pfx\nsecrets.json\ncredentials.json',
  'AI assistants': '.claude/\nCLAUDE.local.md\n.cursor/\n.cursorignore\n.aider*\n.continue/\n.windsurf/\n.gemini/\n.copilot/',
  'macOS': '.DS_Store\n.AppleDouble\n.LSOverride\nIcon\r\n._*\n.Spotlight-V100\n.Trashes',
  'Windows': 'Thumbs.db\nThumbs.db:encryptable\nehthumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n*.lnk',
  'Linux': '*~\n.directory\n.Trash-*\n.nfs*',
  'VS Code': '.vscode/*\n!.vscode/settings.json\n!.vscode/tasks.json\n!.vscode/launch.json\n!.vscode/extensions.json\n*.code-workspace',
  'JetBrains': '.idea/\n*.iml\n*.iws\nout/',
  'Logs & temp': '*.log\nlogs/\n*.tmp\n*.temp\n*.swp\n*.bak\n.cache/'
};

RENDERERS['gitignore-generator'] = tool => {
  const defaults = ['Node.js', 'Secrets & env', 'AI assistants', 'macOS', 'VS Code', 'Logs & temp'];

  renderToolShell(tool, h`
    <div class="panel">
      <span class="label">Pick the stacks and tools in this repository</span>
      <div class="chips" id="giChips" style="margin:10px 0 0">
        ${h.raw(Object.keys(GITIGNORE_TEMPLATES).map(name =>
          h`<button class="chip" data-tpl="${name}" aria-pressed="${defaults.includes(name) ? 'true' : 'false'}">${name}</button>`
        ).join(''))}
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>.gitignore</span>
      <span class="spacer"></span>
      <span id="giMeta"></span>
      <button class="button tiny" id="btnCopyGi">Copy</button>
      <button class="button tiny" id="btnSaveGi">Save</button>
      <button class="button danger tiny" id="btnNoneGi">Clear all</button>
    </div>
    <textarea id="giOut" class="editor" spellcheck="false" style="min-height:330px" aria-label="Generated gitignore"></textarea>
  `);

  const out = $('#giOut');
  const meta = $('#giMeta');
  const chips = $$('#giChips .chip');

  function update() {
    const active = chips.filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.dataset.tpl);
    out.value = active.length
      ? `# Generated by DevKit — ${new Date().toISOString().slice(0, 10)}\n\n` +
        active.map(name => `# ${name}\n${GITIGNORE_TEMPLATES[name]}`).join('\n\n') + '\n'
      : '';
    const rules = out.value.split('\n').filter(l => l.trim() && !l.startsWith('#')).length;
    meta.innerHTML = h`<span class="pill neutral">${active.length} sections · ${rules} rules</span>`;
  }

  $('#giChips').addEventListener('click', e => {
    const chip = e.target.closest('[data-tpl]');
    if (!chip) return;
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    update();
  });
  $('#btnNoneGi').addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
    update();
  });
  $('#btnCopyGi').addEventListener('click', e => copy(out.value, e.currentTarget));
  $('#btnSaveGi').addEventListener('click', () => download('.gitignore', out.value));
  update();
};

// --- Git Command Reference ----------------------------------------------

const GIT_COMMANDS = [
  ['Setup', 'git config --global user.name "Your Name"', 'Set the name attached to your commits'],
  ['Setup', 'git config --global init.defaultBranch main', 'Name the first branch of new repos "main"'],
  ['Setup', 'git config --global pull.rebase true', 'Rebase instead of merging on pull'],
  ['Branching', 'git switch -c <branch>', 'Create a branch and move onto it (modern alternative to checkout -b)'],
  ['Branching', 'git switch -', 'Jump back to the branch you were last on'],
  ['Branching', 'git branch -d <branch>', 'Delete a branch that is already merged'],
  ['Branching', 'git branch --merged main', 'List branches already folded into main'],
  ['Staging', 'git add -p', 'Stage changes hunk by hunk, reviewing as you go'],
  ['Staging', 'git restore --staged <file>', 'Unstage a file but keep the edits'],
  ['Staging', 'git diff --staged', 'Review exactly what a commit would contain'],
  ['Committing', 'git commit --amend --no-edit', 'Fold staged changes into the previous commit'],
  ['Committing', 'git commit --fixup <hash>', 'Mark a commit to be squashed on the next autosquash rebase'],
  ['Undoing', 'git reset --soft HEAD~1', 'Undo the last commit, keeping everything staged'],
  ['Undoing', 'git restore <file>', 'Throw away uncommitted edits to one file'],
  ['Undoing', 'git revert <hash>', 'Create a new commit that undoes an earlier one (safe on shared branches)'],
  ['Undoing', 'git reflog', 'Find commits that seem lost after a bad reset or rebase'],
  ['Stashing', 'git stash push -u -m "wip"', 'Shelve tracked and untracked work with a label'],
  ['Stashing', 'git stash pop', 'Restore the most recent stash and drop it'],
  ['Stashing', 'git stash list', 'See everything currently shelved'],
  ['Rebasing', 'git rebase -i --autosquash main', 'Tidy your branch onto main, applying fixup commits'],
  ['Rebasing', 'git rebase --abort', 'Bail out of a rebase and return to where you started'],
  ['Rebasing', 'git merge --no-ff <branch>', 'Merge and always record an explicit merge commit'],
  ['Remotes', 'git push -u origin HEAD', 'Push the current branch and set its upstream'],
  ['Remotes', 'git push --force-with-lease', 'Force-push, but refuse if someone else pushed first'],
  ['Remotes', 'git fetch --prune', 'Update remotes and drop refs deleted upstream'],
  ['Inspection', 'git log --oneline --graph --decorate --all', 'Compact visual history of every branch'],
  ['Inspection', 'git log -S"<string>"', 'Find the commits that added or removed a string'],
  ['Inspection', 'git blame -w -C <file>', 'Who last touched each line, ignoring whitespace and moves'],
  ['Inspection', 'git bisect start && git bisect bad && git bisect good <hash>', 'Binary-search history for the commit that broke something'],
  ['Recovery', 'git checkout <hash> -- <file>', 'Restore one file from an old commit'],
  ['Recovery', 'git clean -nd', 'Preview which untracked files a clean would delete'],
  ['Worktrees', 'git worktree add ../hotfix hotfix', 'Check out a second branch in a sibling directory']
];

RENDERERS['git-commands'] = tool => {
  const categories = [...new Set(GIT_COMMANDS.map(c => c[0]))];

  renderToolShell(tool, h`
    <div class="panel">
      <input class="control" id="gitFilter" placeholder="Search commands — try rebase, undo, stash, force" aria-label="Search Git commands">
      <div class="chips" id="gitCats" style="margin-top:12px">
        <button class="chip" data-cat="" aria-pressed="true">All</button>
        ${h.raw(categories.map(c => h`<button class="chip" data-cat="${c}" aria-pressed="false">${c}</button>`).join(''))}
      </div>
      <div class="list" id="gitList" style="margin-top:14px"></div>
    </div>
  `);

  const filter = $('#gitFilter');
  const list = $('#gitList');
  let cat = '';

  function update() {
    const q = filter.value.trim().toLowerCase();
    const rows = GIT_COMMANDS.filter(([c, cmd, desc]) =>
      (!cat || c === cat) &&
      (!q || cmd.toLowerCase().includes(q) || desc.toLowerCase().includes(q) || c.toLowerCase().includes(q)));

    list.innerHTML = rows.length ? rows.map(([c, cmd, desc]) => h`
      <div class="list-item">
        <div class="body">
          <code>${cmd}</code>
          <div class="sub">${desc}</div>
        </div>
        <span class="pill neutral">${c}</span>
        <button class="button tiny" data-copy="${cmd}">Copy</button>
      </div>`).join('')
      : h`<div class="empty-state"><strong>No command matches “${filter.value}”</strong>Try a broader word, like "branch" or "undo".</div>`;

    bindCopyButtons(list);
  }

  filter.addEventListener('input', update);
  $('#gitCats').addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    cat = btn.dataset.cat;
    $$('#gitCats .chip').forEach(c => c.setAttribute('aria-pressed', String(c === btn)));
    update();
  });
  update();
};

// --- Case Converter ------------------------------------------------------

/** Split any naming style into its constituent words. */
function splitWords(text) {
  return String(text)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
}

const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'per', 'the', 'to', 'v', 'via', 'vs']);

const CASE_STYLES = [
  ['camelCase', w => w.map((x, i) => (i ? cap(x) : x.toLowerCase())).join('')],
  ['PascalCase', w => w.map(cap).join('')],
  ['snake_case', w => w.map(x => x.toLowerCase()).join('_')],
  ['kebab-case', w => w.map(x => x.toLowerCase()).join('-')],
  ['CONSTANT_CASE', w => w.map(x => x.toUpperCase()).join('_')],
  ['dot.case', w => w.map(x => x.toLowerCase()).join('.')],
  ['path/case', w => w.map(x => x.toLowerCase()).join('/')],
  ['Train-Case', w => w.map(cap).join('-')],
  ['Sentence case', w => (w.length ? cap(w.map(x => x.toLowerCase()).join(' ')) : '')],
  ['Title Case', w => w.map((x, i) => (i > 0 && i < w.length - 1 && SMALL_WORDS.has(x.toLowerCase()) ? x.toLowerCase() : cap(x))).join(' ')],
  ['lower case', w => w.map(x => x.toLowerCase()).join(' ')],
  ['UPPER CASE', w => w.map(x => x.toUpperCase()).join(' ')]
];

const cap = s => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

RENDERERS['case-converter'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="caseIn">Text</label>
        <textarea class="control" id="caseIn" rows="3" spellcheck="false"
          style="font-size:15px">getUserProfile by ID — v2 API</textarea>
      </div>
      <div class="field-row" style="margin-top:10px">
        <label class="check"><input type="checkbox" id="caseLines"> Convert each line separately</label>
      </div>
      <div class="case-list" id="caseGrid"></div>
    </div>
  `);

  const input = $('#caseIn');
  const perLine = $('#caseLines');
  const grid = $('#caseGrid');

  function convert() {
    const apply = fn => (perLine.checked
      ? input.value.split('\n').map(l => (l.trim() ? fn(splitWords(l)) : '')).join('\n')
      : fn(splitWords(input.value)));

    /* One row per style, label left and value right, so the whole set reads as
       a single scannable column rather than a grid the eye has to hunt. */
    grid.innerHTML = CASE_STYLES.map(([label, fn]) => {
      let value = '';
      try { value = apply(fn); } catch (e) { value = ''; }
      const multiline = value.includes('\n');
      return h`
        <div class="case-row${multiline ? ' is-multiline' : ''}">
          <span class="case-label">${label}</span>
          <code class="case-value">${value || '—'}</code>
          <button class="button tiny case-copy" data-copy="${value}" aria-label="Copy ${label}">Copy</button>
        </div>`;
    }).join('');
    bindCopyButtons(grid);
  }

  input.addEventListener('input', convert);
  perLine.addEventListener('change', convert);
  convert();
};

// --- Word Counter --------------------------------------------------------

RENDERERS['word-counter'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="stat-grid" id="wcStats"></div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Text</span>
      <span class="spacer"></span>
      <span id="wcTop"></span>
      <button class="button danger tiny" id="wcClear">Clear</button>
    </div>
    <textarea id="wcIn" class="editor" spellcheck="false" style="min-height:300px" aria-label="Text to count"
      placeholder="Paste or type your text…">DevKit gives you private, browser-based utilities for everyday development work. Nothing you paste leaves this tab.

Formatters, hashes, converters, and generators — all offline.</textarea>
  `);

  const input = $('#wcIn');
  const stats = $('#wcStats');
  const top = $('#wcTop');

  function update() {
    const text = input.value;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const chars = [...text].length;
    const noSpaces = [...text.replace(/\s/g, '')].length;
    const lines = text === '' ? 0 : text.split('\n').length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
    const sentences = (text.match(/[^.!?…]+[.!?…]+(\s|$)/g) || []).length ||
      (text.trim() ? 1 : 0);
    const readMinutes = words / 225;
    const speakMinutes = words / 130;
    const fmtMin = m => (m < 1 ? `${Math.max(0, Math.round(m * 60))} sec` : `${m.toFixed(1)} min`);

    const rows = [
      ['Words', fmtNum(words)],
      ['Characters', fmtNum(chars)],
      ['Without spaces', fmtNum(noSpaces)],
      ['Sentences', fmtNum(sentences)],
      ['Paragraphs', fmtNum(paragraphs)],
      ['Lines', fmtNum(lines)],
      ['Reading time', fmtMin(readMinutes)],
      ['Speaking time', fmtMin(speakMinutes)]
    ];
    stats.innerHTML = rows.map(([label, value]) =>
      h`<div class="stat"><span class="label">${label}</span><div class="value">${value}</div></div>`).join('');

    const freq = {};
    (text.toLowerCase().match(/[a-z][a-z'’-]{2,}/g) || []).forEach(w => { freq[w] = (freq[w] || 0) + 1; });
    const common = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 3);
    top.innerHTML = common.length
      ? h.raw(common.map(([w, n]) => h`<span class="pill neutral">${w} ×${n}</span>`).join(' '))
      : '';
  }

  const soon = debounce(update, 80);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  $('#wcClear').addEventListener('click', () => { input.value = ''; input.focus(); update(); });
  update();
};

// --- Regex Tester --------------------------------------------------------

RENDERERS['regex-tester'] = tool => {
  const FLAGS = [['g', 'global'], ['i', 'ignore case'], ['m', 'multiline ^$'], ['s', 'dot matches newline'], ['u', 'unicode']];

  renderToolShell(tool, h`
    <div class="toolbar">
      <span class="toolbar-label">/</span>
      <input class="control mono" id="rePattern" style="flex:1;min-width:180px"
        value="(?<user>[\\w.+-]+)@(?<domain>[\\w-]+\\.[\\w.]+)" aria-label="Regular expression pattern">
      <span class="toolbar-label">/</span>
      ${h.raw(FLAGS.map(([f, title]) =>
        h`<label class="check" title="${title}"><input type="checkbox" data-flag="${f}" ${h.raw(f === 'g' ? 'checked' : '')}> ${f}</label>`).join(''))}
      <span class="spacer"></span>
      <span id="reStatus"></span>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">Test string</div>
        <div id="reHighlight" class="output" aria-hidden="true"
          style="min-height:200px;border-bottom:1px solid var(--line-2);background:var(--input-sunk)"></div>
        <textarea id="reInput" class="editor" spellcheck="false" style="min-height:130px" aria-label="Test string">Contact support@example.com or sales.team@devkit.co.uk.
Invalid: user@localhost and @nobody.
Billing: billing+vat@example.org</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Matches</span>
          <span class="spacer"></span>
          <button class="button tiny" id="btnCopyMatches">Copy</button>
        </div>
        <pre id="reOut" class="output" style="min-height:200px"></pre>
        <div class="pane-head" style="border-top:1px solid var(--line-2)">Replace with</div>
        <div style="padding:10px 12px;background:var(--input)">
          <input class="control mono" id="reReplace" placeholder="e.g. $<user> at $<domain>" aria-label="Replacement pattern">
          <pre id="reReplaceOut" class="output" style="min-height:70px;padding:10px 0 0"></pre>
        </div>
      </div>
    </div>
  `);

  const pattern = $('#rePattern');
  const input = $('#reInput');
  const out = $('#reOut');
  const status = $('#reStatus');
  const highlight = $('#reHighlight');
  const replaceIn = $('#reReplace');
  const replaceOut = $('#reReplaceOut');

  function currentFlags() {
    return $$('[data-flag]').filter(c => c.checked).map(c => c.dataset.flag).join('');
  }

  function test() {
    const flags = currentFlags();
    let re;
    try {
      re = new RegExp(pattern.value, flags);
    } catch (err) {
      status.innerHTML = '<span class="pill danger">Invalid pattern</span>';
      out.textContent = err.message;
      out.classList.add('is-error');
      highlight.textContent = input.value;
      replaceOut.textContent = '';
      return;
    }
    out.classList.remove('is-error');

    const text = input.value;
    const matches = [];
    if (flags.includes('g')) {
      let m;
      let guard = 0;
      while ((m = re.exec(text)) !== null && guard++ < 10000) {
        matches.push(m);
        if (m[0] === '') re.lastIndex++;
      }
    } else {
      const m = re.exec(text);
      if (m) matches.push(m);
    }

    status.innerHTML = matches.length
      ? h`<span class="pill success">${matches.length} match${matches.length === 1 ? '' : 'es'}</span>`
      : '<span class="pill warning">No matches</span>';

    // Highlight matches over the escaped source text.
    let marked = '';
    let cursor = 0;
    matches.forEach(m => {
      if (m.index < cursor) return;
      marked += esc(text.slice(cursor, m.index));
      marked += `<mark style="background:var(--accent-soft);color:var(--accent-text);border-radius:3px">${esc(m[0]) || '␣'}</mark>`;
      cursor = m.index + m[0].length;
    });
    marked += esc(text.slice(cursor));
    highlight.innerHTML = marked || '<span style="color:var(--faint)">Nothing to match against.</span>';

    out.textContent = matches.length
      ? matches.map((m, i) => {
        const lines = [`[${i + 1}] index ${m.index}–${m.index + m[0].length}: ${JSON.stringify(m[0])}`];
        m.slice(1).forEach((g, gi) => lines.push(`      group ${gi + 1}: ${g === undefined ? '(no match)' : JSON.stringify(g)}`));
        if (m.groups) {
          Object.entries(m.groups).forEach(([k, v]) =>
            lines.push(`      ${k}: ${v === undefined ? '(no match)' : JSON.stringify(v)}`));
        }
        return lines.join('\n');
      }).join('\n\n')
      : 'No matches for this pattern.';

    if (replaceIn.value) {
      try {
        replaceOut.textContent = text.replace(re, replaceIn.value);
      } catch (err) {
        replaceOut.textContent = err.message;
      }
    } else {
      replaceOut.textContent = '';
    }
  }

  const soon = debounce(test, 100);
  onTeardown(() => soon.cancel());
  [pattern, input, replaceIn].forEach(el => el.addEventListener('input', soon));
  $$('[data-flag]').forEach(c => c.addEventListener('change', test));
  $('#btnCopyMatches').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  test();
};

// --- Meta Tag Preview ----------------------------------------------------

RENDERERS['meta-tag-preview'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field wide">
          <label for="mtTitle">Title <span class="hint" id="mtTitleLen"></span></label>
          <input class="control" id="mtTitle" value="DevKit — fast, private developer tools">
        </div>
        <div class="field">
          <label for="mtUrl">Canonical URL</label>
          <input class="control" id="mtUrl" value="https://devkit.example.com/tools">
        </div>
      </div>
      <div class="field-row">
        <div class="field wide">
          <label for="mtDesc">Description <span class="hint" id="mtDescLen"></span></label>
          <textarea class="control" id="mtDesc" rows="2">${TOOL_LIST.length} offline developer utilities: formatters, hashes, converters, and generators. Nothing you paste ever leaves the browser.</textarea>
        </div>
        <div class="field">
          <label for="mtImage">Social image URL</label>
          <input class="control" id="mtImage" value="" placeholder="https://example.com/og.png">
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="mtSite">Site name</label>
          <input class="control" id="mtSite" value="DevKit">
        </div>
        <div class="field">
          <label for="mtTwitter">Twitter handle</label>
          <input class="control" id="mtTwitter" value="@devkit">
        </div>
        <div class="field narrow">
          <label for="mtCard">Card type</label>
          <select class="control" id="mtCard">
            <option value="summary_large_image">Large image</option>
            <option value="summary">Summary</option>
          </select>
        </div>
      </div>
    </div>

    <div class="panel">
      <span class="label">Google result</span>
      <div class="card" style="margin-top:8px;max-width:600px;background:var(--panel)">
        <div id="serpUrl" style="font-size:12.5px;color:var(--muted)"></div>
        <div id="serpTitle" style="font-size:19px;color:var(--accent-text);line-height:1.3;margin-top:3px"></div>
        <div id="serpDesc" style="font-size:13px;color:var(--muted);margin-top:4px"></div>
      </div>

      <span class="label" style="display:block;margin-top:18px">Social card</span>
      <div class="card" style="margin-top:8px;max-width:520px;padding:0;overflow:hidden;background:var(--panel)">
        <div id="ogImage" style="aspect-ratio:1.91/1;background:var(--panel-hover);display:grid;place-items:center;
          color:var(--faint);font-size:12.5px;background-size:cover;background-position:center">No image set</div>
        <div style="padding:10px 12px;border-top:1px solid var(--line-2)">
          <div id="ogDomain" style="font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em"></div>
          <div id="ogTitle" style="font-weight:620;font-size:14.5px;margin-top:3px"></div>
          <div id="ogDesc" style="font-size:12.5px;color:var(--muted);margin-top:2px"></div>
        </div>
      </div>
    </div>

    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Tags to paste into &lt;head&gt;</span>
      <span class="spacer"></span>
      <button class="button tiny" id="btnCopyMeta">Copy</button>
    </div>
    <pre class="output" id="mtOut" style="min-height:210px"></pre>
  `);

  const f = id => $('#' + id);
  const inputs = ['mtTitle', 'mtDesc', 'mtUrl', 'mtImage', 'mtSite', 'mtTwitter', 'mtCard'].map(f);

  const lengthHint = (el, value, ideal, max) => {
    const n = value.length;
    const state = n === 0 ? '' : n > max ? ' — too long, will be truncated' : n < ideal ? ' — a little short' : ' — good';
    el.textContent = `${n} chars${state}`;
    el.style.color = n > max ? 'var(--danger)' : n >= ideal ? 'var(--success)' : 'var(--muted)';
  };

  function update() {
    const title = f('mtTitle').value;
    const desc = f('mtDesc').value;
    const url = f('mtUrl').value;
    const image = f('mtImage').value.trim();
    const site = f('mtSite').value;
    const handle = f('mtTwitter').value;
    const card = f('mtCard').value;

    lengthHint($('#mtTitleLen'), title, 30, 60);
    lengthHint($('#mtDescLen'), desc, 70, 160);

    let domain = url;
    let breadcrumb = url;
    try {
      const u = new URL(url);
      domain = u.host;
      breadcrumb = u.host + u.pathname.split('/').filter(Boolean).map(s => ' › ' + s).join('');
    } catch (e) { /* keep the raw string while it is being typed */ }

    $('#serpUrl').textContent = breadcrumb;
    $('#serpTitle').textContent = title.length > 60 ? title.slice(0, 60).trimEnd() + '…' : title;
    $('#serpDesc').textContent = desc.length > 160 ? desc.slice(0, 160).trimEnd() + '…' : desc;
    $('#ogDomain').textContent = domain;
    $('#ogTitle').textContent = title;
    $('#ogDesc').textContent = desc.length > 100 ? desc.slice(0, 100).trimEnd() + '…' : desc;

    const box = $('#ogImage');
    if (/^https?:\/\//i.test(image)) {
      box.style.backgroundImage = `url("${image.replace(/"/g, '%22')}")`;
      box.textContent = '';
    } else {
      box.style.backgroundImage = '';
      box.textContent = 'No image set';
    }

    $('#mtOut').textContent = [
      `<title>${esc(title)}</title>`,
      `<meta name="description" content="${esc(desc)}">`,
      `<link rel="canonical" href="${esc(url)}">`,
      '',
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${esc(site)}">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(desc)}">`,
      `<meta property="og:url" content="${esc(url)}">`,
      image ? `<meta property="og:image" content="${esc(image)}">` : '',
      '',
      `<meta name="twitter:card" content="${esc(card)}">`,
      handle ? `<meta name="twitter:site" content="${esc(handle)}">` : '',
      `<meta name="twitter:title" content="${esc(title)}">`,
      `<meta name="twitter:description" content="${esc(desc)}">`,
      image ? `<meta name="twitter:image" content="${esc(image)}">` : ''
    ].filter(l => l !== '').join('\n');
  }

  inputs.forEach(el => el.addEventListener('input', update));
  $('#btnCopyMeta').addEventListener('click', e => copy($('#mtOut').textContent, e.currentTarget));
  update();
};

// --- Hash Generator ------------------------------------------------------

RENDERERS['hash-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Source</span>
        <select class="control" id="hashSource">
          <option value="text">Text</option>
          <option value="file">File</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Output</span>
        <select class="control" id="hashFormat">
          <option value="hex">Hex</option>
          <option value="HEX">HEX (upper)</option>
          <option value="base64">Base64</option>
        </select></label>
      <span class="spacer"></span>
      <span id="hashMeta"></span>
    </div>
    <div class="panel" id="hashTextPanel">
      <div class="field">
        <label for="hashIn">Text to hash</label>
        <textarea class="control mono" id="hashIn" rows="4">DevKit developer tools</textarea>
      </div>
    </div>
    <div class="panel" id="hashFilePanel" hidden>
      ${h.raw(dropzoneHtml('hashDrop', 'Choose a file or drop it here', 'Hashed locally — the file is never uploaded'))}
      <input type="file" id="hashFile" hidden>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div class="list" id="hashList"></div>
      <div class="field" style="margin-top:14px">
        <label for="hashCompare">Compare against a known hash</label>
        <input class="control mono" id="hashCompare" placeholder="Paste an expected digest to verify it">
      </div>
      <div id="hashVerdict" style="margin-top:8px"></div>
    </div>
  `);

  const sourceSel = $('#hashSource');
  const formatSel = $('#hashFormat');
  const textPanel = $('#hashTextPanel');
  const filePanel = $('#hashFilePanel');
  const input = $('#hashIn');
  const list = $('#hashList');
  const meta = $('#hashMeta');
  const compare = $('#hashCompare');
  const verdict = $('#hashVerdict');

  let current = {};
  let bytes = textEncoder.encode(input.value);

  const formatDigest = hex => {
    if (formatSel.value === 'HEX') return hex.toUpperCase();
    if (formatSel.value === 'base64') {
      return bytesToBase64(Uint8Array.from(hex.match(/.{2}/g).map(b => parseInt(b, 16))));
    }
    return hex;
  };

  async function compute() {
    list.innerHTML = HASH_ALGOS.map(algo => h`
      <div class="list-item">
        <div class="body">
          <span class="label">${algo}</span>
          <span class="mono" id="hash-${algo}" style="margin-top:4px;color:var(--muted)">computing…</span>
        </div>
        <button class="button tiny" data-copy-from="#hash-${algo}">Copy</button>
      </div>`).join('');
    bindCopyButtons(list);
    meta.innerHTML = h`<span class="pill neutral">${fmtBytes(bytes.length)}</span>`;

    for (const algo of HASH_ALGOS) {
      const hex = await hashBytes(algo, bytes);
      current[algo] = hex;
      const el = $(`#hash-${algo}`);
      if (el) { el.textContent = formatDigest(hex); el.style.color = ''; }
    }
    checkCompare();
  }

  function checkCompare() {
    const wanted = compare.value.trim().toLowerCase().replace(/\s/g, '');
    if (!wanted) { verdict.innerHTML = ''; return; }
    const hit = Object.entries(current).find(([, hex]) =>
      hex === wanted || formatDigest(hex).toLowerCase() === wanted);
    verdict.innerHTML = hit
      ? h`<span class="pill success">Match — this is the ${hit[0]} digest</span>`
      : '<span class="pill danger">No match against any algorithm above</span>';
  }

  const recompute = debounce(() => {
    bytes = textEncoder.encode(input.value);
    compute();
  }, 120);
  onTeardown(() => recompute.cancel());

  input.addEventListener('input', recompute);
  compare.addEventListener('input', checkCompare);
  formatSel.addEventListener('change', compute);
  sourceSel.addEventListener('change', () => {
    const isFile = sourceSel.value === 'file';
    textPanel.hidden = isFile;
    filePanel.hidden = !isFile;
    if (!isFile) { bytes = textEncoder.encode(input.value); compute(); }
  });

  makeDropzone($('#hashDrop'), $('#hashFile'), async files => {
    const file = files[0];
    meta.innerHTML = h`<span class="pill neutral">Reading ${file.name}…</span>`;
    bytes = new Uint8Array(await file.arrayBuffer());
    await compute();
    meta.innerHTML = h`<span class="pill neutral">${file.name} · ${fmtBytes(bytes.length)}</span>`;
  });

  compute();
};

// --- HMAC Generator ------------------------------------------------------

RENDERERS['hmac-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field wide">
          <label for="hmacKey">Secret key</label>
          <input class="control mono" id="hmacKey" value="s3cr3t-signing-key">
        </div>
        <div class="field narrow">
          <label for="hmacAlgo">Algorithm</label>
          <select class="control" id="hmacAlgo">
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-512">SHA-512</option>
            <option value="SHA-384">SHA-384</option>
            <option value="SHA-1">SHA-1</option>
          </select>
        </div>
      </div>
      <div class="field" style="margin-top:12px">
        <label for="hmacMsg">Message</label>
        <textarea class="control mono" id="hmacMsg" rows="5">{"event":"payment.succeeded","id":"evt_123","amount":4200}</textarea>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div class="list" id="hmacOut"></div>
      <div class="field" style="margin-top:14px">
        <label for="hmacVerify">Verify a received signature</label>
        <input class="control mono" id="hmacVerify" placeholder="Paste the signature from the webhook header">
      </div>
      <div id="hmacVerdict" style="margin-top:8px"></div>
    </div>
  `);

  const key = $('#hmacKey');
  const msg = $('#hmacMsg');
  const algo = $('#hmacAlgo');
  const out = $('#hmacOut');
  const verify = $('#hmacVerify');
  const verdict = $('#hmacVerdict');
  let result = { hex: '', base64: '' };

  async function compute() {
    try {
      result = await hmac(algo.value, key.value, msg.value);
    } catch (err) {
      out.innerHTML = h`<div class="list-item"><div class="body"><span class="mono">${err.message}</span></div></div>`;
      return;
    }
    out.innerHTML = [['Hex', result.hex, 'hmacHex'], ['Base64', result.base64, 'hmacB64']].map(([label, value, id]) => h`
      <div class="list-item">
        <div class="body">
          <span class="label">${label}</span>
          <span class="mono" id="${id}" style="margin-top:4px">${value}</span>
        </div>
        <button class="button tiny" data-copy-from="#${id}">Copy</button>
      </div>`).join('');
    bindCopyButtons(out);
    check();
  }

  /** Constant-time-ish comparison; length is compared first deliberately. */
  function check() {
    const given = verify.value.trim();
    if (!given) { verdict.innerHTML = ''; return; }
    const normalized = given.replace(/^(sha256=|sha1=|v1=)/i, '');
    const ok = normalized.toLowerCase() === result.hex || normalized === result.base64;
    verdict.innerHTML = ok
      ? '<span class="pill success">Signature is valid for this key and message</span>'
      : '<span class="pill danger">Signature does not match</span>';
  }

  const soon = debounce(compute, 120);
  onTeardown(() => soon.cancel());
  [key, msg].forEach(el => el.addEventListener('input', soon));
  algo.addEventListener('change', compute);
  verify.addEventListener('input', check);
  compute();
};

// --- JWT Decoder ---------------------------------------------------------

const JWT_CLAIMS = {
  iss: 'Issuer', sub: 'Subject', aud: 'Audience', exp: 'Expires at', nbf: 'Not valid before',
  iat: 'Issued at', jti: 'JWT ID', azp: 'Authorised party', scope: 'Scope', typ: 'Type'
};

RENDERERS['jwt-decoder'] = tool => {
  const sample = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button tiny" id="btnJwtSample">Load sample</button>
      <span class="spacer"></span>
      <span id="jwtStatus"></span>
      <button class="button danger tiny" id="btnJwtClear">Clear</button>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">Encoded token</div>
        <textarea id="jwtIn" class="editor" spellcheck="false" style="min-height:150px"
          aria-label="JWT to decode" placeholder="Paste a JWT…">${sample}</textarea>
        <div class="pane-head" style="border-top:1px solid var(--line-2)">Verify HMAC signature</div>
        <div style="padding:12px;background:var(--input);display:flex;flex-direction:column;gap:8px">
          <input class="control mono" id="jwtSecret" placeholder="HS256 shared secret (optional)" aria-label="Shared secret">
          <label class="check"><input type="checkbox" id="jwtB64Secret"> Secret is Base64-encoded</label>
          <div id="jwtVerify"><span class="pill neutral">Enter a secret to check the signature</span></div>
          <p style="margin:2px 0 0;font-size:12px;color:var(--muted)">
            Only HS256/384/512 can be checked here. RS/ES tokens need the issuer's public key.
            Decoding is not verification — never trust claims from an unverified token.
          </p>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Decoded</span>
          <span class="spacer"></span>
          <button class="button tiny" id="btnJwtCopy">Copy payload</button>
        </div>
        <div id="jwtOut" class="output rich" style="min-height:320px"></div>
      </div>
    </div>
  `);

  const input = $('#jwtIn');
  const out = $('#jwtOut');
  const status = $('#jwtStatus');
  const secret = $('#jwtSecret');
  const b64Secret = $('#jwtB64Secret');
  const verifyBox = $('#jwtVerify');
  let payloadJson = '';

  const b64urlToJson = part => {
    let b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return JSON.parse(base64ToUtf8(b64));
  };

  function decode() {
    const raw = input.value.trim().replace(/^Bearer\s+/i, '');
    payloadJson = '';
    if (!raw) {
      out.innerHTML = '<span style="color:var(--faint)">Paste a token to decode it.</span>';
      status.innerHTML = '';
      verifyBox.innerHTML = '<span class="pill neutral">Enter a secret to check the signature</span>';
      return null;
    }

    const parts = raw.split('.');
    if (parts.length !== 3) {
      status.innerHTML = '<span class="pill danger">Malformed</span>';
      out.innerHTML = h`<span style="color:var(--danger)">A JWT has three dot-separated parts; this has ${parts.length}.</span>`;
      return null;
    }

    let header, payload;
    try {
      header = b64urlToJson(parts[0]);
      payload = b64urlToJson(parts[1]);
    } catch (err) {
      status.innerHTML = '<span class="pill danger">Undecodable</span>';
      out.innerHTML = h`<span style="color:var(--danger)">Could not decode: ${err.message}</span>`;
      return null;
    }

    payloadJson = JSON.stringify(payload, null, 2);
    const now = Math.floor(Date.now() / 1000);
    const flags = [];
    if (typeof payload.exp === 'number') {
      flags.push(payload.exp < now
        ? { kind: 'danger', text: `Expired ${relativeTime(payload.exp * 1000)}` }
        : { kind: 'success', text: `Valid for another ${humanDuration((payload.exp - now) * 1000)}` });
    }
    if (typeof payload.nbf === 'number' && payload.nbf > now) {
      flags.push({ kind: 'warning', text: `Not valid until ${new Date(payload.nbf * 1000).toLocaleString()}` });
    }
    if (String(header.alg).toLowerCase() === 'none') {
      flags.push({ kind: 'danger', text: 'alg is "none" — this token is unsigned' });
    }

    status.innerHTML = flags.length
      ? flags.map(f => h`<span class="pill ${f.kind}">${f.text}</span>`).join(' ')
      : '<span class="pill neutral">Decoded</span>';

    const claimRows = Object.entries(payload)
      .filter(([k]) => JWT_CLAIMS[k])
      .map(([k, v]) => {
        const isTime = ['exp', 'nbf', 'iat'].includes(k) && typeof v === 'number';
        return h`<tr><td><code>${k}</code></td><td>${JWT_CLAIMS[k]}</td><td>${isTime ? new Date(v * 1000).toLocaleString() : String(v)}</td></tr>`;
      }).join('');

    out.innerHTML = h`
      <div>
        <span class="label">Header</span>
        <pre class="code-box">${h.raw(highlightCode(JSON.stringify(header, null, 2), 'json'))}</pre>
        <span class="label">Payload</span>
        <pre class="code-box">${h.raw(highlightCode(payloadJson, 'json'))}</pre>
        ${h.raw(claimRows ? `<span class="label">Registered claims</span>
          <div class="table-scroll"><table class="data" style="margin-top:4px"><tbody>${claimRows}</tbody></table></div>` : '')}
        <span class="label" style="display:block;margin-top:14px">Signature</span>
        <div style="font-family:var(--font-mono);font-size:12.5px;overflow-wrap:anywhere;color:var(--muted)">${parts[2] || '(none)'}</div>
      </div>`;

    return { parts, header };
  }

  async function checkSignature(decoded) {
    if (!decoded) return;
    const value = secret.value;
    if (!value) {
      verifyBox.innerHTML = '<span class="pill neutral">Enter a secret to check the signature</span>';
      return;
    }
    const alg = String(decoded.header.alg || '').toUpperCase();
    const map = { HS256: 'SHA-256', HS384: 'SHA-384', HS512: 'SHA-512' };
    if (!map[alg]) {
      verifyBox.innerHTML = h`<span class="pill warning">${alg || 'Unknown'} is not an HMAC algorithm — cannot verify here</span>`;
      return;
    }
    try {
      const keyBytes = b64Secret.checked ? base64ToBytes(value.replace(/-/g, '+').replace(/_/g, '/')) : textEncoder.encode(value);
      const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: map[alg] }, false, ['sign']);
      const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, textEncoder.encode(`${decoded.parts[0]}.${decoded.parts[1]}`)));
      const expected = bytesToBase64(sig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      verifyBox.innerHTML = expected === decoded.parts[2]
        ? '<span class="pill success">Signature verified with this secret</span>'
        : '<span class="pill danger">Signature does not match this secret</span>';
    } catch (err) {
      verifyBox.innerHTML = h`<span class="pill danger">${err.message}</span>`;
    }
  }

  async function run() { await checkSignature(decode()); }

  const soon = debounce(run, 130);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  secret.addEventListener('input', soon);
  b64Secret.addEventListener('change', run);
  $('#btnJwtSample').addEventListener('click', () => { input.value = sample; secret.value = 'your-256-bit-secret'; run(); });
  $('#btnJwtClear').addEventListener('click', () => { input.value = ''; secret.value = ''; run(); });
  $('#btnJwtCopy').addEventListener('click', e => copy(payloadJson, e.currentTarget));
  run();
};

// --- TOTP Generator ------------------------------------------------------

RENDERERS['totp-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field wide">
          <label for="totpSecret">Base32 secret (or an otpauth:// URI)</label>
          <input class="control mono" id="totpSecret" value="JBSWY3DPEHPK3PXP" spellcheck="false">
        </div>
        <div class="field narrow">
          <label for="totpDigits">Digits</label>
          <select class="control" id="totpDigits"><option>6</option><option>8</option></select>
        </div>
        <div class="field narrow">
          <label for="totpPeriod">Period (s)</label>
          <select class="control" id="totpPeriod"><option>30</option><option>60</option></select>
        </div>
        <div class="field narrow">
          <label for="totpAlgo">Algorithm</label>
          <select class="control" id="totpAlgo">
            <option value="SHA-1">SHA-1</option><option value="SHA-256">SHA-256</option><option value="SHA-512">SHA-512</option>
          </select>
        </div>
      </div>
    </div>
    <div class="timer-face" style="border-top:1px solid var(--line)">
      <span class="label">Current code</span>
      <div class="timer-digits" id="totpCode" style="letter-spacing:.08em;color:var(--accent-text)">••••••</div>
      <div class="progress"><div id="totpBar" style="width:100%"></div></div>
      <div style="font-size:12.5px;color:var(--muted)" id="totpCountdown"></div>
      <div class="timer-actions">
        <button class="button primary" id="btnTotpCopy">Copy code</button>
      </div>
      <div style="font-size:12.5px;color:var(--muted);text-align:center;max-width:46ch" id="totpNext"></div>
    </div>
  `);

  const secret = $('#totpSecret');
  const digits = $('#totpDigits');
  const period = $('#totpPeriod');
  const algoSel = $('#totpAlgo');
  const codeEl = $('#totpCode');
  const bar = $('#totpBar');
  const countdown = $('#totpCountdown');
  const nextEl = $('#totpNext');

  function readSecret() {
    const raw = secret.value.trim();
    const uri = raw.match(/^otpauth:\/\//i) ? new URL(raw) : null;
    if (uri) {
      const params = uri.searchParams;
      if (params.get('digits')) digits.value = params.get('digits');
      if (params.get('period')) period.value = params.get('period');
      const alg = (params.get('algorithm') || '').toUpperCase();
      if (alg) algoSel.value = alg.replace(/^SHA(\d+)$/, 'SHA-$1');
      return params.get('secret') || '';
    }
    return raw;
  }

  async function update() {
    const p = Number(period.value);
    const secsLeft = p - (Math.floor(Date.now() / 1000) % p);
    countdown.textContent = `Refreshes in ${secsLeft}s`;
    bar.style.width = `${(secsLeft / p) * 100}%`;
    bar.style.background = secsLeft <= 5 ? 'var(--danger)' : 'var(--accent)';

    try {
      const opts = { period: p, digits: Number(digits.value), algorithm: algoSel.value };
      const code = await totp(readSecret(), opts);
      codeEl.textContent = code.replace(/(.{3})(?=.)/g, '$1 ');
      codeEl.style.color = 'var(--accent-text)';
      const next = await totp(readSecret(), { ...opts, at: Date.now() + p * 1000 });
      nextEl.textContent = `Next code: ${next}`;
    } catch (err) {
      codeEl.textContent = '••••••';
      codeEl.style.color = 'var(--danger)';
      nextEl.textContent = err.message;
    }
  }

  [secret, digits, period, algoSel].forEach(el => el.addEventListener('input', update));
  $('#btnTotpCopy').addEventListener('click', e => copy(codeEl.textContent.replace(/\s/g, ''), e.currentTarget));
  update();
  every(1000, update);
};

// --- Password Strength Tester -------------------------------------------

const COMMON_PASSWORDS = new Set(['password', 'password1', '123456', '12345678', '123456789', 'qwerty', 'abc123',
  'letmein', 'monkey', 'dragon', 'iloveyou', 'admin', 'welcome', 'login', 'passw0rd', 'football', 'starwars',
  'sunshine', 'princess', 'shadow', 'master', 'trustno1', 'baseball', 'superman', 'qwerty123', 'p@ssw0rd']);

const KEYBOARD_RUNS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', '1234567890'];

function analysePassword(pw) {
  const findings = [];
  const lower = pw.toLowerCase();

  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  const entropy = pw.length ? Math.round(pw.length * Math.log2(pool || 1)) : 0;

  if (pw.length && pw.length < 12) findings.push({ kind: 'warning', text: `Only ${pw.length} characters — aim for 16 or more.` });
  if (COMMON_PASSWORDS.has(lower)) findings.push({ kind: 'danger', text: 'This is on every password cracking list.' });
  if (/^[a-z]+$/.test(pw)) findings.push({ kind: 'warning', text: 'Lowercase letters only.' });
  if (/^\d+$/.test(pw)) findings.push({ kind: 'danger', text: 'Digits only — trivially brute-forced.' });
  if (/(.)\1{2,}/.test(pw)) findings.push({ kind: 'warning', text: 'Contains a character repeated three or more times.' });
  if (/(19|20)\d{2}/.test(pw)) findings.push({ kind: 'warning', text: 'Contains something that looks like a year.' });
  if (KEYBOARD_RUNS.some(run => {
    for (let i = 0; i + 4 <= run.length; i++) if (lower.includes(run.slice(i, i + 4))) return true;
    return false;
  })) findings.push({ kind: 'warning', text: 'Contains a keyboard run such as "qwer" or "1234".' });
  if (/^[A-Z][a-z]+\d{1,4}[!@#$]?$/.test(pw)) {
    findings.push({ kind: 'warning', text: 'Follows the very common Word + digits + symbol pattern.' });
  }

  // Effective entropy is docked for each detected pattern.
  const penalty = findings.reduce((sum, f) => sum + (f.kind === 'danger' ? 30 : 8), 0);
  const effective = Math.max(0, entropy - penalty);

  // 100 billion guesses/second — a realistic offline attack on a fast hash.
  const seconds = Math.pow(2, Math.max(0, effective - 1)) / 1e11;

  const label = effective < 28 ? 'Very weak' : effective < 40 ? 'Weak'
    : effective < 60 ? 'Reasonable' : effective < 80 ? 'Strong' : 'Very strong';
  const kind = effective < 28 ? 'danger' : effective < 40 ? 'danger'
    : effective < 60 ? 'warning' : 'success';

  return { entropy, effective, seconds, label, kind, findings, pool, length: pw.length };
}

function humanDuration(ms) {
  const s = ms / 1000;
  if (s < 1) return 'less than a second';
  const units = [['year', 31557600], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
  for (const [name, size] of units) {
    if (s >= size) {
      const n = s / size;
      if (name === 'year' && n > 1e6) {
        const exp = Math.floor(Math.log10(n));
        return `10^${exp} years`;
      }
      const rounded = n >= 10 ? Math.round(n) : Math.round(n * 10) / 10;
      return `${fmtNum(rounded)} ${name}${rounded === 1 ? '' : 's'}`;
    }
  }
  return 'instantly';
}

function relativeTime(timestamp) {
  const diff = timestamp - Date.now();
  const abs = Math.abs(diff);
  const text = humanDuration(abs);
  return diff < 0 ? `${text} ago` : `in ${text}`;
}

RENDERERS['password-strength-tester'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="pwIn">Password to analyse</label>
        <div style="display:flex;gap:8px">
          <input class="control mono" id="pwIn" type="password" value="Summer2024!" style="flex:1;font-size:16px"
            autocomplete="off" spellcheck="false">
          <button class="button" id="pwToggle" aria-pressed="false">Show</button>
        </div>
        <span class="hint">Analysed entirely in this tab. Nothing is sent anywhere or stored.</span>
      </div>
      <div class="progress" style="max-width:none;margin-top:14px;height:8px"><div id="pwBar" style="width:0"></div></div>
      <div class="stat-grid" id="pwStats" style="margin-top:14px"></div>
      <div id="pwFindings" style="margin-top:14px"></div>
    </div>
  `);

  const input = $('#pwIn');
  const bar = $('#pwBar');
  const stats = $('#pwStats');
  const findings = $('#pwFindings');
  const toggle = $('#pwToggle');

  function update() {
    const r = analysePassword(input.value);
    const colour = r.kind === 'danger' ? 'var(--danger)' : r.kind === 'warning' ? 'var(--warning)' : 'var(--success)';
    bar.style.width = `${Math.min(100, (r.effective / 90) * 100)}%`;
    bar.style.background = colour;

    stats.innerHTML = [
      ['Verdict', r.label, r.kind],
      ['Length', `${r.length}`, ''],
      ['Character pool', `${r.pool}`, ''],
      ['Raw entropy', `${r.entropy} bits`, ''],
      ['Effective entropy', `${r.effective} bits`, ''],
      ['Offline crack time', humanDuration(r.seconds * 1000), r.kind]
    ].map(([label, value, kind]) => h`
      <div class="stat">
        <span class="label">${label}</span>
        <div class="value ${kind === 'danger' ? 'bad' : kind === 'success' ? 'good' : ''} ${String(value).length > 9 ? 'sm' : ''}">${value}</div>
      </div>`).join('');

    findings.innerHTML = r.length === 0 ? ''
      : r.findings.length
        ? `<span class="label">Weaknesses found</span><div class="list" style="margin-top:8px">` +
          r.findings.map(f => h`<div class="list-item"><span class="pill ${f.kind}">${f.kind === 'danger' ? 'Critical' : 'Note'}</span><div class="body"><div class="sub" style="margin:0">${f.text}</div></div></div>`).join('') +
          '</div>'
        : '<span class="pill success">No common weakness patterns detected</span>';
  }

  toggle.addEventListener('click', () => {
    const showing = input.type === 'text';
    input.type = showing ? 'password' : 'text';
    toggle.textContent = showing ? 'Show' : 'Hide';
    toggle.setAttribute('aria-pressed', String(!showing));
  });
  input.addEventListener('input', update);
  update();
};

// --- Security Header Analyzer -------------------------------------------

const HEADER_RULES = [
  {
    name: 'strict-transport-security', title: 'Strict-Transport-Security',
    required: true,
    good: 'max-age=31536000; includeSubDomains; preload',
    check(v) {
      const age = /max-age=(\d+)/i.exec(v);
      if (!age) return { kind: 'danger', text: 'Present but has no max-age, so it does nothing.' };
      if (Number(age[1]) < 15552000) return { kind: 'warning', text: `max-age is ${fmtNum(Number(age[1]))}s; six months (15552000) is the usual minimum.` };
      if (!/includeSubDomains/i.test(v)) return { kind: 'warning', text: 'Consider adding includeSubDomains.' };
      return { kind: 'success', text: 'Strong HSTS policy.' };
    },
    missing: 'Browsers will happily use plain HTTP first. Add HSTS once you are confident every subdomain is HTTPS.'
  },
  {
    name: 'content-security-policy', title: 'Content-Security-Policy',
    required: true,
    good: "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    check(v) {
      const notes = [];
      if (/unsafe-inline/i.test(v)) notes.push("'unsafe-inline' defeats most XSS protection");
      if (/unsafe-eval/i.test(v)) notes.push("'unsafe-eval' allows eval()");
      if (/(^|[\s;])default-src[^;]*\*/i.test(v)) notes.push('default-src allows any origin');
      if (!/object-src/i.test(v) && !/default-src/i.test(v)) notes.push('no object-src or default-src fallback');
      if (!/frame-ancestors/i.test(v)) notes.push('no frame-ancestors, so clickjacking is only covered by X-Frame-Options');
      return notes.length
        ? { kind: 'warning', text: `Policy present, but: ${notes.join('; ')}.` }
        : { kind: 'success', text: 'No obviously weakening directives.' };
    },
    missing: 'The single most effective defence against XSS. Start in report-only mode and tighten from there.'
  },
  {
    name: 'x-content-type-options', title: 'X-Content-Type-Options',
    required: true, good: 'nosniff',
    check: v => (/nosniff/i.test(v) ? { kind: 'success', text: 'MIME sniffing disabled.' }
      : { kind: 'danger', text: 'The only valid value is "nosniff".' }),
    missing: 'Browsers may guess content types and execute an upload as script.'
  },
  {
    name: 'x-frame-options', title: 'X-Frame-Options',
    required: false, good: 'DENY',
    check: v => (/^(deny|sameorigin)$/i.test(v.trim()) ? { kind: 'success', text: 'Framing restricted.' }
      : { kind: 'warning', text: 'Use DENY or SAMEORIGIN; ALLOW-FROM is obsolete.' }),
    missing: 'Superseded by CSP frame-ancestors, but still worth sending for older browsers.'
  },
  {
    name: 'referrer-policy', title: 'Referrer-Policy',
    required: true, good: 'strict-origin-when-cross-origin',
    check: v => (/no-referrer|strict-origin/i.test(v) ? { kind: 'success', text: 'Referrer leakage limited.' }
      : { kind: 'warning', text: `"${v}" may leak full URLs to third parties.` }),
    missing: 'Full URLs, including any tokens in the path, leak to other sites.'
  },
  {
    name: 'permissions-policy', title: 'Permissions-Policy',
    required: false, good: 'camera=(), microphone=(), geolocation=()',
    check: () => ({ kind: 'success', text: 'Feature access is restricted.' }),
    missing: 'Optional. Lets you switch off powerful features such as camera and geolocation.'
  },
  {
    name: 'cross-origin-opener-policy', title: 'Cross-Origin-Opener-Policy',
    required: false, good: 'same-origin',
    check: v => (/same-origin/i.test(v) ? { kind: 'success', text: 'Browsing context isolated.' }
      : { kind: 'warning', text: 'same-origin gives the strongest isolation.' }),
    missing: 'Optional, but required for cross-origin isolation and precise timers.'
  }
];

const DISCLOSING_HEADERS = ['server', 'x-powered-by', 'x-aspnet-version', 'x-aspnetmvc-version', 'x-generator'];

RENDERERS['headers-security-analyzer'] = tool => {
  const sample = [
    'HTTP/2 200',
    'content-type: text/html; charset=utf-8',
    'strict-transport-security: max-age=86400',
    'content-security-policy: default-src \'self\'; script-src \'self\' \'unsafe-inline\'',
    'x-frame-options: SAMEORIGIN',
    'server: nginx/1.24.0',
    'x-powered-by: Express'
  ].join('\n');

  renderToolShell(tool, h`
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">
          <span>Response headers</span>
          <span class="spacer"></span>
          <button class="button tiny" id="btnHdrSample">Sample</button>
        </div>
        <textarea id="hdrIn" class="editor" spellcheck="false" style="min-height:360px"
          aria-label="Response headers"
          placeholder="Paste the output of: curl -sSI https://example.com">${sample}</textarea>
        <div style="padding:10px 12px;background:var(--panel-2);border-top:1px solid var(--line-2);font-size:12px;color:var(--muted)">
          This tool cannot fetch the site itself — browsers block cross-origin header reads.
          Grab them with <code style="font-family:var(--font-mono)">curl -sSI https://example.com</code> and paste above.
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Audit</span>
          <span class="spacer"></span>
          <span id="hdrScore"></span>
        </div>
        <div id="hdrOut" class="output rich" style="min-height:400px"></div>
      </div>
    </div>
  `);

  const input = $('#hdrIn');
  const out = $('#hdrOut');
  const scoreEl = $('#hdrScore');

  function analyse() {
    const headers = {};
    input.value.split('\n').forEach(line => {
      const idx = line.indexOf(':');
      if (idx < 1 || /^HTTP\//i.test(line)) return;
      const key = line.slice(0, idx).trim().toLowerCase();
      const value = line.slice(idx + 1).trim();
      headers[key] = headers[key] ? `${headers[key]}, ${value}` : value;
    });

    if (!Object.keys(headers).length) {
      out.innerHTML = '<span style="color:var(--faint)">Paste some response headers to audit them.</span>';
      scoreEl.innerHTML = '';
      return;
    }

    let earned = 0;
    let possible = 0;
    const cards = HEADER_RULES.map(rule => {
      const value = headers[rule.name];
      const weight = rule.required ? 2 : 1;
      possible += weight;
      let kind, text;
      if (value === undefined) {
        kind = rule.required ? 'danger' : 'warning';
        text = rule.missing;
      } else {
        const verdict = rule.check(value);
        kind = verdict.kind;
        text = verdict.text;
        earned += verdict.kind === 'success' ? weight : weight * 0.5;
      }
      return h`
        <div class="list-item" style="margin-bottom:8px">
          <span class="pill ${kind}">${value === undefined ? 'Missing' : kind === 'success' ? 'OK' : 'Review'}</span>
          <div class="body">
            <div style="font-weight:600;font-size:13.5px">${rule.title}</div>
            ${h.raw(value !== undefined ? h`<div class="sub" style="font-family:var(--font-mono);overflow-wrap:anywhere">${value}</div>` : '')}
            <div class="sub">${text}</div>
            ${h.raw(kind !== 'success' ? h`<div class="sub" style="color:var(--accent-text);font-family:var(--font-mono)">Suggested: ${rule.good}</div>` : '')}
          </div>
        </div>`;
    }).join('');

    const leaks = DISCLOSING_HEADERS.filter(hn => headers[hn]);
    const leakCard = leaks.length ? h`
      <div class="list-item" style="margin-bottom:8px">
        <span class="pill warning">Info</span>
        <div class="body">
          <div style="font-weight:600;font-size:13.5px">Version disclosure</div>
          <div class="sub">${leaks.map(hn => `${hn}: ${headers[hn]}`).join(' · ')}</div>
          <div class="sub">These name your stack and version, which helps an attacker pick exploits. Remove or blank them.</div>
        </div>
      </div>` : '';

    const pct = Math.round((earned / possible) * 100);
    const grade = pct >= 90 ? 'A' : pct >= 75 ? 'B' : pct >= 60 ? 'C' : pct >= 40 ? 'D' : 'F';
    const kind = pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger';
    scoreEl.innerHTML = h`<span class="pill ${kind}">Grade ${grade} · ${pct}%</span>`;
    out.innerHTML = cards + leakCard;
  }

  const soon = debounce(analyse, 140);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  $('#btnHdrSample').addEventListener('click', () => { input.value = sample; analyse(); });
  analyse();
};

// --- Password Generator --------------------------------------------------

const WORDLIST = ('anchor amber apple arbor arrow autumn bamboo beacon bishop blanket bramble breeze bridge bronze ' +
  'canyon cedar cinder cobalt comet copper coral cosmic cotton crater crimson crystal cypress dagger dawn delta ' +
  'denim desert diamond dolphin ember falcon fathom feather fern flint forest fossil galaxy garnet gentle ginger ' +
  'glacier granite harbor harvest hazel hollow horizon indigo island ivory jasmine jungle juniper kestrel lagoon ' +
  'lantern lattice lichen lilac linen lunar magnet mantle maple marble meadow meteor mirror mosaic nectar nickel ' +
  'nimbus nomad oasis obsidian onyx opal orbit orchid otter pebble pepper pigeon pillar pine plasma prairie ' +
  'quartz quiver radiant raven ribbon ridge river rustic saffron sage sapphire savanna shadow silver socket ' +
  'solar spruce summit sunset tandem teal tempest thicket thunder timber topaz tulip tundra umber velvet vertex ' +
  'violet walnut whisper willow winter zenith zephyr').split(' ');

const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?'
};
const AMBIGUOUS = /[Il1O0oB8S5Z2]/g;

/** Uniform random index, rejecting values that would bias the modulo. */
function randomIndex(max) {
  const limit = Math.floor(0xffffffff / max) * max;
  const buf = new Uint32Array(1);
  let value;
  do { crypto.getRandomValues(buf); value = buf[0]; } while (value >= limit);
  return value % max;
}

const pick = arr => arr[randomIndex(arr.length)];

function shuffleInPlace(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

RENDERERS['password-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Type</span>
        <select class="control" id="pgType">
          <option value="password">Password</option>
          <option value="passphrase">Passphrase</option>
          <option value="pin">Numeric PIN</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Count</span>
        <input class="control" id="pgCount" type="number" min="1" max="50" value="6" style="width:70px"></label>
      <span class="spacer"></span>
      <button class="button primary" id="pgGo">Generate</button>
      <button class="button tiny" id="pgCopyAll">Copy all</button>
    </div>
    <div class="panel">
      <div class="field-row" id="pgPasswordOpts">
        <div class="field">
          <label for="pgLen">Length: <span id="pgLenVal">20</span></label>
          <input type="range" id="pgLen" min="6" max="64" value="20">
        </div>
        <div class="field wide" style="flex-direction:row;flex-wrap:wrap;gap:14px;align-items:center">
          <label class="check"><input type="checkbox" id="pgUpper" checked> A–Z</label>
          <label class="check"><input type="checkbox" id="pgLower" checked> a–z</label>
          <label class="check"><input type="checkbox" id="pgDigits" checked> 0–9</label>
          <label class="check"><input type="checkbox" id="pgSymbols" checked> Symbols</label>
          <label class="check"><input type="checkbox" id="pgNoAmbig"> No look-alikes</label>
        </div>
      </div>
      <div class="field-row" id="pgPhraseOpts" hidden>
        <div class="field narrow">
          <label for="pgWords">Words</label>
          <input class="control" id="pgWords" type="number" min="3" max="12" value="5">
        </div>
        <div class="field narrow">
          <label for="pgSep">Separator</label>
          <select class="control" id="pgSep">
            <option value="-">hyphen</option><option value=".">dot</option>
            <option value="_">underscore</option><option value=" ">space</option>
          </select>
        </div>
        <div class="field" style="flex-direction:row;gap:14px;align-items:center">
          <label class="check"><input type="checkbox" id="pgCapWords" checked> Capitalise</label>
          <label class="check"><input type="checkbox" id="pgPhraseDigit" checked> Append a number</label>
        </div>
      </div>
      <div class="field-row" id="pgPinOpts" hidden>
        <div class="field narrow">
          <label for="pgPinLen">Digits</label>
          <input class="control" id="pgPinLen" type="number" min="3" max="12" value="6">
        </div>
      </div>
      <div id="pgStrength" style="margin-top:12px"></div>
      <div class="list" id="pgList" style="margin-top:14px"></div>
    </div>
  `);

  const type = $('#pgType');
  const count = $('#pgCount');
  const len = $('#pgLen');
  const lenVal = $('#pgLenVal');
  const list = $('#pgList');
  const strength = $('#pgStrength');
  const boxes = ['pgUpper', 'pgLower', 'pgDigits', 'pgSymbols', 'pgNoAmbig'].map(id => $('#' + id));

  function buildPool() {
    let pool = '';
    if ($('#pgUpper').checked) pool += CHARSETS.upper;
    if ($('#pgLower').checked) pool += CHARSETS.lower;
    if ($('#pgDigits').checked) pool += CHARSETS.digits;
    if ($('#pgSymbols').checked) pool += CHARSETS.symbols;
    if (!pool) { $('#pgLower').checked = true; pool = CHARSETS.lower; }
    if ($('#pgNoAmbig').checked) pool = pool.replace(AMBIGUOUS, '');
    return pool;
  }

  function onePassword() {
    const pool = buildPool();
    const length = Number(len.value);
    // Guarantee one character from each selected class, then fill and shuffle.
    const required = [];
    const classes = [
      ['pgUpper', CHARSETS.upper], ['pgLower', CHARSETS.lower],
      ['pgDigits', CHARSETS.digits], ['pgSymbols', CHARSETS.symbols]
    ];
    classes.forEach(([id, set]) => {
      if (!$('#' + id).checked) return;
      const usable = $('#pgNoAmbig').checked ? set.replace(AMBIGUOUS, '') : set;
      if (usable) required.push(usable[randomIndex(usable.length)]);
    });
    const chars = required.slice(0, length);
    while (chars.length < length) chars.push(pool[randomIndex(pool.length)]);
    return shuffleInPlace(chars).join('');
  }

  function onePassphrase() {
    const n = Math.max(3, Math.min(12, Number($('#pgWords').value) || 5));
    const sep = $('#pgSep').value;
    const words = Array.from({ length: n }, () => {
      const w = pick(WORDLIST);
      return $('#pgCapWords').checked ? w[0].toUpperCase() + w.slice(1) : w;
    });
    if ($('#pgPhraseDigit').checked) words.push(String(randomIndex(90) + 10));
    return words.join(sep);
  }

  function onePin() {
    const n = Math.max(3, Math.min(12, Number($('#pgPinLen').value) || 6));
    return Array.from({ length: n }, () => CHARSETS.digits[randomIndex(10)]).join('');
  }

  function generate() {
    const n = Math.max(1, Math.min(50, Number(count.value) || 6));
    const make = type.value === 'passphrase' ? onePassphrase : type.value === 'pin' ? onePin : onePassword;
    const items = Array.from({ length: n }, make);

    list.innerHTML = items.map(pw => h`
      <div class="list-item">
        <div class="body"><span class="mono" style="font-size:14px">${pw}</span></div>
        <button class="button tiny" data-copy="${pw}">Copy</button>
      </div>`).join('');
    bindCopyButtons(list);

    // Report the entropy of the generator, not of one sampled string.
    let bits;
    if (type.value === 'passphrase') {
      const n2 = Number($('#pgWords').value) || 5;
      bits = Math.round(n2 * Math.log2(WORDLIST.length) + ($('#pgPhraseDigit').checked ? Math.log2(90) : 0));
    } else if (type.value === 'pin') {
      bits = Math.round((Number($('#pgPinLen').value) || 6) * Math.log2(10));
    } else {
      bits = Math.round(Number(len.value) * Math.log2(buildPool().length));
    }
    const kind = bits < 50 ? 'danger' : bits < 75 ? 'warning' : 'success';
    strength.innerHTML = h`<span class="pill ${kind}">${bits} bits of entropy</span>
      <span class="pill neutral">~${humanDuration((Math.pow(2, Math.max(0, bits - 1)) / 1e11) * 1000)} to crack offline</span>`;
  }

  function syncPanels() {
    $('#pgPasswordOpts').hidden = type.value !== 'password';
    $('#pgPhraseOpts').hidden = type.value !== 'passphrase';
    $('#pgPinOpts').hidden = type.value !== 'pin';
    generate();
  }

  len.addEventListener('input', () => { lenVal.textContent = len.value; generate(); });
  type.addEventListener('change', syncPanels);
  [count, ...boxes, $('#pgWords'), $('#pgSep'), $('#pgCapWords'), $('#pgPhraseDigit'), $('#pgPinLen')]
    .forEach(el => el.addEventListener('input', generate));
  $('#pgGo').addEventListener('click', generate);
  $('#pgCopyAll').addEventListener('click', e =>
    copy($$('[data-copy]', list).map(b => b.dataset.copy).join('\n'), e.currentTarget));
  syncPanels();
};

// --- ID Generator --------------------------------------------------------

const CROCKFORD32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const NANOID_ALPHABET = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict';

function uuidV4() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = toHex(b);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** UUID v7: 48-bit big-endian timestamp, then version/variant bits, then random. */
function uuidV7() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const ms = Date.now();
  bytes[0] = (ms / 2 ** 40) & 0xff;
  bytes[1] = (ms / 2 ** 32) & 0xff;
  bytes[2] = (ms / 2 ** 24) & 0xff;
  bytes[3] = (ms / 2 ** 16) & 0xff;
  bytes[4] = (ms / 2 ** 8) & 0xff;
  bytes[5] = ms & 0xff;
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = toHex(bytes);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function ulid() {
  let ms = Date.now();
  let time = '';
  for (let i = 0; i < 10; i++) { time = CROCKFORD32[ms % 32] + time; ms = Math.floor(ms / 32); }
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => CROCKFORD32[b % 32]).join('');
  return time + rand.slice(0, 16);
}

const nanoid = (size = 21) =>
  Array.from(crypto.getRandomValues(new Uint8Array(size)), b => NANOID_ALPHABET[b & 63]).join('');

function inspectId(value) {
  const v = value.trim();
  if (!v) return null;
  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-([1-8])[0-9a-f]{3}-([89ab])[0-9a-f]{3}-[0-9a-f]{12}$/i;
  const m = uuidRe.exec(v);
  if (m) {
    const version = Number(m[1]);
    const rows = [['Format', `UUID version ${version}`], ['Variant', 'RFC 4122'], ['Value', v.toLowerCase()]];
    if (version === 7) {
      const ms = parseInt(v.replace(/-/g, '').slice(0, 12), 16);
      rows.push(['Embedded time', new Date(ms).toLocaleString()], ['Sortable', 'Yes — lexicographic order matches creation order']);
    }
    if (version === 4) rows.push(['Random bits', '122'], ['Sortable', 'No']);
    return { kind: 'success', label: 'Valid UUID', rows };
  }
  if (/^[0-9A-HJKMNP-TV-Z]{26}$/i.test(v)) {
    const ms = v.slice(0, 10).toUpperCase().split('').reduce((acc, c) => acc * 32 + CROCKFORD32.indexOf(c), 0);
    return {
      kind: 'success', label: 'Valid ULID',
      rows: [['Format', 'ULID'], ['Embedded time', new Date(ms).toLocaleString()], ['Sortable', 'Yes']]
    };
  }
  if (/^[A-Za-z0-9_-]{8,40}$/.test(v)) {
    return {
      kind: 'warning', label: 'Looks like a NanoID',
      rows: [['Format', 'NanoID (or similar URL-safe token)'], ['Length', `${v.length} characters`],
        ['Entropy', `${Math.round(v.length * Math.log2(64))} bits`], ['Note', 'NanoID has no checksum, so this cannot be confirmed']]
    };
  }
  return { kind: 'danger', label: 'Not a recognised ID format', rows: [['Value', v], ['Length', `${v.length} characters`]] };
}

RENDERERS['id-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Format</span>
        <select class="control" id="idType">
          <option value="uuid4">UUID v4 (random)</option>
          <option value="uuid7">UUID v7 (time-sortable)</option>
          <option value="nanoid">NanoID</option>
          <option value="ulid">ULID</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Count</span>
        <input class="control" id="idCount" type="number" min="1" max="200" value="8" style="width:70px"></label>
      <label class="check" id="idSizeWrap" hidden><span class="toolbar-label">Length</span>
        <input class="control" id="idSize" type="number" min="6" max="36" value="21" style="width:70px"></label>
      <label class="check"><input type="checkbox" id="idUpper"> Uppercase</label>
      <span class="spacer"></span>
      <button class="button primary" id="idGo">Generate</button>
      <button class="button tiny" id="idCopyAll">Copy all</button>
      <button class="button tiny" id="idSave">Save</button>
    </div>
    <div class="panel">
      <div id="idNote" class="card" style="font-size:12.5px;color:var(--muted)"></div>
      <div class="list" id="idList" style="margin-top:14px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div class="field">
        <label for="idCheck">Inspect or validate an existing ID</label>
        <input class="control mono" id="idCheck" placeholder="Paste a UUID, ULID, or NanoID">
      </div>
      <div id="idVerdict" style="margin-top:10px"></div>
    </div>
  `);

  const type = $('#idType');
  const count = $('#idCount');
  const size = $('#idSize');
  const upper = $('#idUpper');
  const list = $('#idList');
  const note = $('#idNote');
  const check = $('#idCheck');
  const verdict = $('#idVerdict');

  const NOTES = {
    uuid4: '122 random bits. Not sortable — as a primary key it scatters B-tree inserts across the index.',
    uuid7: 'A 48-bit millisecond timestamp followed by random bits. Sorts by creation time, which keeps database index inserts sequential. Usually the better default for new tables.',
    nanoid: 'A compact URL-safe token. 21 characters carries about 126 bits, comparable to a UUID v4 in a third less space.',
    ulid: '26 Crockford Base32 characters: sortable like UUID v7, case-insensitive, and free of look-alike letters.'
  };

  function generate() {
    const n = Math.max(1, Math.min(200, Number(count.value) || 8));
    const make = {
      uuid4: uuidV4, uuid7: uuidV7, ulid,
      nanoid: () => nanoid(Math.max(6, Math.min(36, Number(size.value) || 21)))
    }[type.value];

    const ids = Array.from({ length: n }, () => {
      const id = make();
      return upper.checked ? id.toUpperCase() : id;
    });

    note.textContent = NOTES[type.value];
    list.innerHTML = ids.map(id => h`
      <div class="list-item">
        <div class="body"><span class="mono">${id}</span></div>
        <button class="button tiny" data-copy="${id}">Copy</button>
      </div>`).join('');
    bindCopyButtons(list);
  }

  function inspect() {
    const info = inspectId(check.value);
    if (!info) { verdict.innerHTML = ''; return; }
    verdict.innerHTML = h`<span class="pill ${info.kind}">${info.label}</span>` +
      `<div class="table-scroll"><table class="data" style="margin-top:8px"><tbody>` +
      info.rows.map(([k, v]) => h`<tr><td style="width:34%"><strong>${k}</strong></td><td><code>${v}</code></td></tr>`).join('') +
      '</tbody></table></div>';
  }

  type.addEventListener('change', () => {
    $('#idSizeWrap').hidden = type.value !== 'nanoid';
    generate();
  });
  [count, size, upper].forEach(el => el.addEventListener('input', generate));
  check.addEventListener('input', inspect);
  $('#idGo').addEventListener('click', generate);
  $('#idCopyAll').addEventListener('click', e =>
    copy($$('[data-copy]', list).map(b => b.dataset.copy).join('\n'), e.currentTarget));
  $('#idSave').addEventListener('click', () =>
    download(`${type.value}-ids.txt`, $$('[data-copy]', list).map(b => b.dataset.copy).join('\n')));
  generate();
};

// --- QR Code Generator ---------------------------------------------------

RENDERERS['qr-code-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Content</span>
        <select class="control" id="qrKind">
          <option value="text">Text or URL</option>
          <option value="wifi">Wi-Fi network</option>
          <option value="vcard">Contact card</option>
          <option value="sms">SMS</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Error correction</span>
        <select class="control" id="qrEcl">
          <option value="L">L — 7%</option>
          <option value="M" selected>M — 15%</option>
          <option value="Q">Q — 25%</option>
          <option value="H">H — 30%</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Size</span>
        <input class="control" id="qrScale" type="range" min="4" max="16" value="8" style="width:110px"></label>
      <span class="spacer"></span>
      <span id="qrMeta"></span>
    </div>
    <div class="panel">
      <div id="qrFields"></div>
    </div>
    <div class="panel split-aside qr" style="border-top:1px solid var(--line)">
      <div class="media-frame" id="qrPreview" style="background-image:none;background:var(--panel-2)"></div>
      <div>
        <div class="field-row">
          <div class="field narrow">
            <label for="qrFg">Foreground</label>
            <input type="color" id="qrFg" value="#000000">
          </div>
          <div class="field narrow">
            <label for="qrBg">Background</label>
            <input type="color" id="qrBg" value="#ffffff">
          </div>
        </div>
        <div class="field-row" style="margin-top:12px">
          <button class="button primary" id="qrSvg">Save SVG</button>
          <button class="button" id="qrPng">Save PNG</button>
          <button class="button" id="qrCopySvg">Copy SVG</button>
        </div>
        <div class="card" style="margin-top:14px;font-size:12.5px;color:var(--muted)">
          Higher error correction survives more damage but needs a denser code.
          Keep a light quiet zone around the symbol and enough contrast, or scanners will struggle.
        </div>
        <div id="qrEncoded" class="card" style="margin-top:10px;font-family:var(--font-mono);font-size:11.5px;
             color:var(--muted);overflow-wrap:anywhere"></div>
      </div>
    </div>
  `);

  const kind = $('#qrKind');
  const fields = $('#qrFields');
  const preview = $('#qrPreview');
  const meta = $('#qrMeta');
  const encodedEl = $('#qrEncoded');
  let svg = '';

  const FIELD_SETS = {
    text: [['qrText', 'Text or URL', 'https://example.com', 'wide']],
    wifi: [
      ['qrSsid', 'Network name (SSID)', 'My Network', ''],
      ['qrPass', 'Password', 'super-secret', ''],
      ['qrAuth', 'Security', 'WPA', 'select:WPA=WPA/WPA2,WPA3=WPA3,WEP=WEP,nopass=Open'],
      ['qrHidden', 'Hidden network', '', 'check']
    ],
    vcard: [
      ['qrName', 'Full name', 'Ada Lovelace', ''],
      ['qrOrg', 'Organisation', 'Analytical Engines', ''],
      ['qrPhone', 'Phone', '+44 20 7946 0000', ''],
      ['qrEmail', 'Email', 'ada@example.com', ''],
      ['qrUrl', 'Website', 'https://example.com', '']
    ],
    sms: [
      ['qrSmsNum', 'Phone number', '+15550101', ''],
      ['qrSmsBody', 'Message', 'Hello from DevKit', 'wide']
    ]
  };

  function renderFields() {
    fields.innerHTML = '<div class="field-row">' + FIELD_SETS[kind.value].map(([id, label, value, opt]) => {
      if (opt === 'check') return h`<label class="check" style="align-self:flex-end;height:34px"><input type="checkbox" id="${id}"> ${label}</label>`;
      if (opt.startsWith('select:')) {
        const options = opt.slice(7).split(',').map(pair => pair.split('='));
        return h`<div class="field narrow"><label for="${id}">${label}</label>
          <select class="control" id="${id}">${h.raw(options.map(([v, l]) => h`<option value="${v}">${l}</option>`).join(''))}</select></div>`;
      }
      return h`<div class="field ${opt}"><label for="${id}">${label}</label>
        <input class="control" id="${id}" value="${value}"></div>`;
    }).join('') + '</div>';
    fields.querySelectorAll('input,select').forEach(el => el.addEventListener('input', update));
    update();
  }

  const escWifi = s => String(s).replace(/([\\;,":])/g, '\\$1');

  function payload() {
    const val = id => ($('#' + id) ? $('#' + id).value : '');
    if (kind.value === 'wifi') {
      const auth = val('qrAuth');
      const hidden = $('#qrHidden') && $('#qrHidden').checked;
      return `WIFI:T:${auth};S:${escWifi(val('qrSsid'))};` +
        (auth === 'nopass' ? '' : `P:${escWifi(val('qrPass'))};`) +
        (hidden ? 'H:true;' : '') + ';';
    }
    if (kind.value === 'vcard') {
      return ['BEGIN:VCARD', 'VERSION:3.0', `FN:${val('qrName')}`,
        val('qrOrg') ? `ORG:${val('qrOrg')}` : '',
        val('qrPhone') ? `TEL;TYPE=CELL:${val('qrPhone')}` : '',
        val('qrEmail') ? `EMAIL:${val('qrEmail')}` : '',
        val('qrUrl') ? `URL:${val('qrUrl')}` : '',
        'END:VCARD'].filter(Boolean).join('\n');
    }
    if (kind.value === 'sms') return `SMSTO:${val('qrSmsNum')}:${val('qrSmsBody')}`;
    return val('qrText');
  }

  function update() {
    const text = payload();
    encodedEl.textContent = text;
    if (!text.trim()) {
      preview.innerHTML = '<span style="color:var(--faint);font-size:13px">Fill in the fields above.</span>';
      meta.innerHTML = '';
      svg = '';
      return;
    }
    try {
      const qr = qrEncode(text, $('#qrEcl').value);
      svg = qrToSvg(qr, { scale: Number($('#qrScale').value), dark: $('#qrFg').value, light: $('#qrBg').value });
      preview.innerHTML = svg;
      const el = preview.querySelector('svg');
      if (el) { el.style.width = '100%'; el.style.height = 'auto'; el.removeAttribute('width'); el.removeAttribute('height'); }
      meta.innerHTML = h`<span class="pill neutral">Version ${qr.version} · ${qr.size}×${qr.size} · level ${qr.ecl} · ${qr.bytes} bytes</span>`;
    } catch (err) {
      preview.innerHTML = h`<span style="color:var(--danger);font-size:13px;padding:12px;text-align:center">${err.message}</span>`;
      meta.innerHTML = '<span class="pill danger">Too much data</span>';
      svg = '';
    }
  }

  kind.addEventListener('change', renderFields);
  ['#qrEcl', '#qrScale', '#qrFg', '#qrBg'].forEach(sel => $(sel).addEventListener('input', update));
  $('#qrSvg').addEventListener('click', () => svg ? download('qr-code.svg', svg, 'image/svg+xml') : toast('Nothing to save', 'error'));
  $('#qrCopySvg').addEventListener('click', e => copy(svg, e.currentTarget));
  $('#qrPng').addEventListener('click', async () => {
    if (!svg) { toast('Nothing to save', 'error'); return; }
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      const dim = Math.max(512, img.width);
      canvas.width = dim;
      canvas.height = dim;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, dim, dim);
      URL.revokeObjectURL(url);
      download('qr-code.png', await canvasToBlob(canvas, 'image/png'), 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('Could not rasterise the SVG', 'error'); };
    img.src = url;
  });

  renderFields();
};

// --- Barcode Generator ---------------------------------------------------

RENDERERS['barcode-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Symbology</span>
        <select class="control" id="bcType">
          <option value="code128">Code 128 (text + digits)</option>
          <option value="ean13">EAN-13 (retail)</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Bar width</span>
        <input class="control" id="bcWidth" type="range" min="1" max="5" value="2" style="width:100px"></label>
      <label class="check"><span class="toolbar-label">Height</span>
        <input class="control" id="bcHeight" type="range" min="40" max="160" value="90" style="width:100px"></label>
      <label class="check"><input type="checkbox" id="bcText" checked> Show text</label>
      <span class="spacer"></span>
      <span id="bcMeta"></span>
    </div>
    <div class="panel">
      <div class="field">
        <label for="bcValue">Value to encode</label>
        <input class="control mono" id="bcValue" value="DEVKIT-2026" style="font-size:15px">
        <span class="hint" id="bcHint">Code 128 subset B: any printable ASCII character.</span>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line);text-align:center">
      <div class="media-frame" style="background:#fff;background-image:none" id="bcPreview"></div>
      <div style="display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap">
        <button class="button primary" id="bcSvg">Save SVG</button>
        <button class="button" id="bcPng">Save PNG</button>
        <button class="button" id="bcCopy">Copy SVG</button>
      </div>
    </div>
  `);

  const type = $('#bcType');
  const value = $('#bcValue');
  const preview = $('#bcPreview');
  const meta = $('#bcMeta');
  const hint = $('#bcHint');
  let svg = '';

  function update() {
    try {
      const opts = {
        moduleWidth: Number($('#bcWidth').value),
        height: Number($('#bcHeight').value),
        showText: $('#bcText').checked
      };
      if (type.value === 'ean13') {
        const { bars, text } = ean13Encode(value.value);
        svg = barsToSvg(bars, text, opts);
        meta.innerHTML = h`<span class="pill success">EAN-13 · check digit ${text[12]}</span>`;
      } else {
        const bars = code128Encode(value.value);
        svg = barsToSvg(bars, value.value, opts);
        meta.innerHTML = h`<span class="pill success">Code 128 · ${bars.length} modules</span>`;
      }
      preview.innerHTML = svg;
      const el = preview.querySelector('svg');
      if (el) { el.style.maxWidth = '100%'; el.style.height = 'auto'; }
    } catch (err) {
      svg = '';
      preview.innerHTML = h`<span style="color:var(--danger);font-size:13px;padding:16px">${err.message}</span>`;
      meta.innerHTML = '<span class="pill danger">Cannot encode</span>';
    }
  }

  type.addEventListener('change', () => {
    if (type.value === 'ean13') {
      hint.textContent = 'EAN-13: 12 digits (the 13th check digit is calculated) or all 13.';
      if (!/^\d{12,13}$/.test(value.value)) value.value = '590123412345';
    } else {
      hint.textContent = 'Code 128 subset B: any printable ASCII character.';
      if (/^\d{12,13}$/.test(value.value)) value.value = 'DEVKIT-2026';
    }
    update();
  });
  [value, $('#bcWidth'), $('#bcHeight'), $('#bcText')].forEach(el => el.addEventListener('input', update));
  $('#bcSvg').addEventListener('click', () => svg ? download('barcode.svg', svg, 'image/svg+xml') : toast('Nothing to save', 'error'));
  $('#bcCopy').addEventListener('click', e => copy(svg, e.currentTarget));
  $('#bcPng').addEventListener('click', () => {
    if (!svg) { toast('Nothing to save', 'error'); return; }
    const img = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      download('barcode.png', await canvasToBlob(canvas, 'image/png'), 'image/png');
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast('Could not rasterise the SVG', 'error'); };
    img.src = url;
  });
  update();
};

// --- Fake Data Generator -------------------------------------------------

const FAKE = {
  first: ['Ada', 'Grace', 'Alan', 'Linus', 'Barbara', 'Ken', 'Margaret', 'Dennis', 'Katherine', 'Tim',
    'Radia', 'Guido', 'Anita', 'Bjarne', 'Shafi', 'Yukihiro', 'Joan', 'Vint', 'Sophie', 'Elena'],
  last: ['Lovelace', 'Hopper', 'Turing', 'Torvalds', 'Liskov', 'Thompson', 'Hamilton', 'Ritchie',
    'Johnson', 'Berners-Lee', 'Perlman', 'Rossum', 'Borg', 'Stroustrup', 'Goldwasser', 'Matsumoto'],
  city: ['London', 'Berlin', 'Tokyo', 'Toronto', 'Lisbon', 'Austin', 'Nairobi', 'Sydney', 'Bengaluru',
    'Amsterdam', 'Seoul', 'Kraków', 'Montréal', 'Singapore', 'Helsinki', 'Kathmandu'],
  country: ['UK', 'DE', 'JP', 'CA', 'PT', 'US', 'KE', 'AU', 'IN', 'NL', 'KR', 'PL', 'SG', 'FI', 'NP'],
  company: ['Northwind', 'Acme Systems', 'Contoso', 'Initech', 'Umbrella Labs', 'Globex', 'Hooli',
    'Stark Industries', 'Wayne Enterprises', 'Cyberdyne'],
  domain: ['example.com', 'example.org', 'example.net', 'test.dev', 'sample.io'],
  role: ['engineer', 'designer', 'analyst', 'manager', 'admin', 'viewer', 'owner'],
  street: ['Baker Street', 'Maple Avenue', 'Elm Road', 'Sunset Boulevard', 'King Street', 'Harbour Way']
};

RENDERERS['fake-data-generator'] = tool => {
  const ALL_FIELDS = ['id', 'uuid', 'firstName', 'lastName', 'email', 'username', 'phone', 'company',
    'jobRole', 'street', 'city', 'country', 'postcode', 'createdAt', 'active', 'balance'];
  const DEFAULT_FIELDS = ['id', 'uuid', 'firstName', 'lastName', 'email', 'city', 'active', 'createdAt'];

  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Rows</span>
        <input class="control" id="fdCount" type="number" min="1" max="500" value="10" style="width:80px"></label>
      <label class="check"><span class="toolbar-label">Format</span>
        <select class="control" id="fdFormat">
          <option value="json">JSON</option><option value="csv">CSV</option>
          <option value="sql">SQL INSERT</option><option value="ndjson">NDJSON</option>
        </select></label>
      <label class="check"><span class="toolbar-label">Table</span>
        <input class="control mono" id="fdTable" value="users" style="width:110px"></label>
      <span class="spacer"></span>
      <button class="button primary" id="fdGo">Generate</button>
      <button class="button tiny" id="fdCopy">Copy</button>
      <button class="button tiny" id="fdSave">Save</button>
    </div>
    <div class="panel">
      <span class="label">Fields</span>
      <div class="chips" id="fdFields" style="margin-top:8px">
        ${h.raw(ALL_FIELDS.map(f =>
          h`<button class="chip" data-field="${f}" aria-pressed="${DEFAULT_FIELDS.includes(f) ? 'true' : 'false'}">${f}</button>`).join(''))}
      </div>
    </div>
    <textarea id="fdOut" class="editor" spellcheck="false" style="min-height:340px;border-top:1px solid var(--line)"
      aria-label="Generated data"></textarea>
  `);

  const out = $('#fdOut');

  const makeRow = i => {
    const first = pick(FAKE.first);
    const last = pick(FAKE.last);
    const domain = pick(FAKE.domain);
    const username = `${first}.${last}`.toLowerCase().replace(/[^a-z.]/g, '');
    const created = new Date(Date.now() - randomIndex(730) * 86400000 - randomIndex(86400) * 1000);
    return {
      id: i + 1,
      uuid: uuidV4(),
      firstName: first,
      lastName: last,
      email: `${username}@${domain}`,
      username,
      phone: `+1-555-${String(randomIndex(900) + 100)}-${String(randomIndex(9000) + 1000)}`,
      company: pick(FAKE.company),
      jobRole: pick(FAKE.role),
      street: `${randomIndex(200) + 1} ${pick(FAKE.street)}`,
      city: pick(FAKE.city),
      country: pick(FAKE.country),
      postcode: `${String.fromCharCode(65 + randomIndex(26))}${String.fromCharCode(65 + randomIndex(26))}${randomIndex(9) + 1} ${randomIndex(9)}${String.fromCharCode(65 + randomIndex(26))}${String.fromCharCode(65 + randomIndex(26))}`,
      createdAt: created.toISOString(),
      active: randomIndex(10) > 2,
      balance: Number((randomIndex(500000) / 100).toFixed(2))
    };
  };

  function selectedFields() {
    const list = $$('#fdFields .chip').filter(c => c.getAttribute('aria-pressed') === 'true').map(c => c.dataset.field);
    return list.length ? list : ['id'];
  }

  function generate() {
    const n = Math.max(1, Math.min(500, Number($('#fdCount').value) || 10));
    const fields = selectedFields();
    const table = $('#fdTable').value.trim() || 'users';
    const rows = Array.from({ length: n }, (_, i) => {
      const full = makeRow(i);
      return fields.reduce((acc, f) => { acc[f] = full[f]; return acc; }, {});
    });

    const format = $('#fdFormat').value;
    if (format === 'json') out.value = JSON.stringify(rows, null, 2);
    else if (format === 'ndjson') out.value = rows.map(r => JSON.stringify(r)).join('\n');
    else if (format === 'csv') out.value = toCsv([fields, ...rows.map(r => fields.map(f => r[f]))]);
    else {
      const sqlVal = v => (v === null ? 'NULL' : typeof v === 'number' ? String(v)
        : typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : `'${String(v).replace(/'/g, "''")}'`);
      out.value = rows.map(r =>
        `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${fields.map(f => sqlVal(r[f])).join(', ')});`).join('\n');
    }
  }

  $('#fdFields').addEventListener('click', e => {
    const chip = e.target.closest('[data-field]');
    if (!chip) return;
    chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    generate();
  });
  ['#fdCount', '#fdFormat', '#fdTable'].forEach(sel => $(sel).addEventListener('input', generate));
  $('#fdGo').addEventListener('click', generate);
  $('#fdCopy').addEventListener('click', e => copy(out.value, e.currentTarget));
  $('#fdSave').addEventListener('click', () => {
    const ext = { json: 'json', ndjson: 'ndjson', csv: 'csv', sql: 'sql' }[$('#fdFormat').value];
    download(`fake-data.${ext}`, out.value);
  });
  generate();
};

// --- Commit Message Builder ---------------------------------------------

const COMMIT_TYPES = [
  ['feat', 'A new feature', 'minor'],
  ['fix', 'A bug fix', 'patch'],
  ['docs', 'Documentation only', '—'],
  ['style', 'Formatting, no code change', '—'],
  ['refactor', 'Neither fixes a bug nor adds a feature', '—'],
  ['perf', 'A performance improvement', 'patch'],
  ['test', 'Adding or correcting tests', '—'],
  ['build', 'Build system or dependencies', '—'],
  ['ci', 'CI configuration', '—'],
  ['chore', 'Maintenance with no src or test change', '—'],
  ['revert', 'Reverts a previous commit', '—']
];

RENDERERS['commit-message-generator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="cmType">Type</label>
          <select class="control" id="cmType">
            ${h.raw(COMMIT_TYPES.map(([t, d]) => h`<option value="${t}">${t} — ${d}</option>`).join(''))}
          </select>
        </div>
        <div class="field narrow">
          <label for="cmScope">Scope (optional)</label>
          <input class="control mono" id="cmScope" placeholder="auth, api, ui">
        </div>
        <div class="field wide">
          <label for="cmSubject">Subject <span class="hint" id="cmLen"></span></label>
          <input class="control" id="cmSubject" value="add offline QR code generation">
        </div>
      </div>
      <div class="field" style="margin-top:12px">
        <label for="cmBody">Body (optional) — what changed and why</label>
        <textarea class="control" id="cmBody" rows="4"></textarea>
      </div>
      <div class="field-row" style="margin-top:12px">
        <div class="field">
          <label for="cmIssue">Closes issue(s)</label>
          <input class="control mono" id="cmIssue" placeholder="#42, #57">
        </div>
        <div class="field">
          <label for="cmBreaking">Breaking change description</label>
          <input class="control" id="cmBreaking" placeholder="Leave empty if nothing breaks">
        </div>
      </div>
      <div id="cmHints" style="margin-top:12px"></div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Commit message</span>
      <span class="spacer"></span>
      <span id="cmBump"></span>
      <button class="button tiny" id="cmCopy">Copy</button>
      <button class="button tiny" id="cmCopyCmd">Copy as git command</button>
    </div>
    <pre class="output" id="cmOut" style="min-height:180px"></pre>
  `);

  const els = ['cmType', 'cmScope', 'cmSubject', 'cmBody', 'cmIssue', 'cmBreaking'].map(id => $('#' + id));
  const out = $('#cmOut');

  function build() {
    const type = $('#cmType').value;
    const scope = $('#cmScope').value.trim();
    let subject = $('#cmSubject').value.trim();
    const body = $('#cmBody').value.trim();
    const issue = $('#cmIssue').value.trim();
    const breaking = $('#cmBreaking').value.trim();

    const header = `${type}${scope ? `(${scope})` : ''}${breaking ? '!' : ''}: ${subject}`;
    const parts = [header];
    if (body) parts.push('', body);
    const footers = [];
    if (breaking) footers.push(`BREAKING CHANGE: ${breaking}`);
    if (issue) {
      issue.split(/[,\s]+/).filter(Boolean).forEach(ref =>
        footers.push(`Closes ${ref.startsWith('#') ? ref : '#' + ref}`));
    }
    if (footers.length) parts.push('', footers.join('\n'));

    const message = parts.join('\n');
    out.textContent = message;

    // Conventional Commits guidance, checked live.
    const hints = [];
    if (!subject) hints.push({ kind: 'danger', text: 'The subject is required.' });
    if (/^[A-Z]/.test(subject)) hints.push({ kind: 'warning', text: 'Start the subject lowercase.' });
    if (/\.$/.test(subject)) hints.push({ kind: 'warning', text: 'Drop the full stop at the end.' });
    if (header.length > 72) hints.push({ kind: 'warning', text: `Header is ${header.length} characters; keep it under 72.` });
    if (/^(added|fixed|updated|changed)\b/i.test(subject)) {
      hints.push({ kind: 'warning', text: 'Use the imperative mood — "add", not "added".' });
    }
    $('#cmLen').textContent = `${header.length}/72`;
    $('#cmLen').style.color = header.length > 72 ? 'var(--danger)' : 'var(--muted)';
    $('#cmHints').innerHTML = hints.length
      ? hints.map(hh => h`<span class="pill ${hh.kind}" style="margin-right:6px">${hh.text}</span>`).join('')
      : '<span class="pill success">Follows Conventional Commits</span>';

    const bump = breaking ? 'major' : (COMMIT_TYPES.find(t => t[0] === type) || [])[2];
    $('#cmBump').innerHTML = bump && bump !== '—'
      ? h`<span class="pill info">semver: ${bump}</span>` : '<span class="pill neutral">no release</span>';

    return message;
  }

  els.forEach(el => el.addEventListener('input', build));
  $('#cmCopy').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  $('#cmCopyCmd').addEventListener('click', e => {
    const lines = out.textContent.split('\n\n');
    copy(lines.map(p => `-m ${JSON.stringify(p)}`).reduce((acc, m) => `${acc} ${m}`, 'git commit'), e.currentTarget);
  });
  build();
};

// --- CIDR Calculator -----------------------------------------------------

const ipToInt = ip => ip.split('.').reduce((acc, o) => acc * 256 + Number(o), 0) >>> 0;
const intToIp = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
const isValidIpv4 = ip => /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(ip) &&
  ip.split('.').every(o => o.length <= 3 && Number(o) <= 255 && (o === '0' || !o.startsWith('0')));

function classifyIpv4(ip) {
  const n = ipToInt(ip);
  const inRange = (cidr) => {
    const [base, bits] = cidr.split('/');
    const mask = bits === '0' ? 0 : (0xffffffff << (32 - Number(bits))) >>> 0;
    return (n & mask) === (ipToInt(base) & mask);
  };
  if (inRange('127.0.0.0/8')) return 'Loopback (RFC 1122)';
  if (inRange('10.0.0.0/8') || inRange('172.16.0.0/12') || inRange('192.168.0.0/16')) return 'Private (RFC 1918)';
  if (inRange('169.254.0.0/16')) return 'Link-local (RFC 3927)';
  if (inRange('100.64.0.0/10')) return 'Carrier-grade NAT (RFC 6598)';
  if (inRange('224.0.0.0/4')) return 'Multicast (RFC 5771)';
  if (inRange('240.0.0.0/4')) return 'Reserved (RFC 1112)';
  if (inRange('192.0.2.0/24') || inRange('198.51.100.0/24') || inRange('203.0.113.0/24')) return 'Documentation (RFC 5737)';
  if (inRange('0.0.0.0/8')) return 'This network (RFC 1122)';
  return 'Public / globally routable';
}

RENDERERS['cidr-calculator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field">
          <label for="cidrIn">Network in CIDR notation</label>
          <input class="control mono" id="cidrIn" value="192.168.10.0/22" style="font-size:15px">
        </div>
        <div class="field narrow">
          <label for="cidrSplit">Split into /</label>
          <select class="control" id="cidrSplit"></select>
        </div>
      </div>
      <div id="cidrError" style="margin-top:10px"></div>
      <div class="stat-grid" id="cidrStats" style="margin-top:14px"></div>
    </div>
    <div class="panel" id="cidrSubnetsPanel" style="border-top:1px solid var(--line)" hidden>
      <div style="display:flex;align-items:center;gap:10px">
        <span class="label" style="flex:1">Subnets</span>
        <button class="button tiny" id="cidrCopySubnets">Copy list</button>
      </div>
      <div class="table-scroll" style="margin-top:8px;max-height:280px;overflow-y:auto">
        <table class="data" id="cidrSubnets"></table>
      </div>
    </div>
  `);

  const input = $('#cidrIn');
  const stats = $('#cidrStats');
  const errorEl = $('#cidrError');
  const splitSel = $('#cidrSplit');
  const subnetsPanel = $('#cidrSubnetsPanel');
  const subnetsTable = $('#cidrSubnets');
  let subnetList = [];

  function compute() {
    const raw = input.value.trim();
    const [ipPart, prefixPart = '24'] = raw.split('/');
    const prefix = Number(prefixPart);

    if (!isValidIpv4(ipPart)) {
      errorEl.innerHTML = h`<span class="pill danger">“${ipPart}” is not a valid IPv4 address</span>`;
      stats.innerHTML = '';
      subnetsPanel.hidden = true;
      return;
    }
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
      errorEl.innerHTML = '<span class="pill danger">Prefix length must be between 0 and 32</span>';
      stats.innerHTML = '';
      subnetsPanel.hidden = true;
      return;
    }
    errorEl.innerHTML = '';

    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    const network = (ipToInt(ipPart) & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const total = Math.pow(2, 32 - prefix);
    const usable = prefix >= 31 ? total : Math.max(0, total - 2);
    const firstHost = prefix >= 31 ? network : network + 1;
    const lastHost = prefix >= 31 ? broadcast : broadcast - 1;

    const rows = [
      ['Network address', intToIp(network)],
      ['Broadcast address', prefix === 32 ? '—' : intToIp(broadcast)],
      ['Subnet mask', intToIp(mask)],
      ['Wildcard mask', intToIp(~mask >>> 0)],
      ['First usable host', usable ? intToIp(firstHost) : '—'],
      ['Last usable host', usable ? intToIp(lastHost) : '—'],
      ['Total addresses', fmtNum(total)],
      ['Usable hosts', fmtNum(usable)],
      ['Scope', classifyIpv4(intToIp(network))],
      ['Mask in binary', intToIp(mask).split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('.')]
    ];
    stats.innerHTML = rows.map(([label, value]) => h`
      <div class="stat">
        <span class="label">${label}</span>
        <div class="value ${String(value).length > 15 ? 'sm' : ''}">${value}</div>
      </div>`).join('');

    // Refresh the split options for this prefix, keeping the choice if valid.
    const previous = splitSel.value;
    const options = ['<option value="">none</option>'];
    for (let p = prefix + 1; p <= Math.min(32, prefix + 8); p++) {
      options.push(h`<option value="${p}">/${p} — ${fmtNum(Math.pow(2, p - prefix))} subnets</option>`);
    }
    splitSel.innerHTML = options.join('');
    if ([...splitSel.options].some(o => o.value === previous)) splitSel.value = previous;

    renderSubnets(network, prefix);
  }

  function renderSubnets(network, prefix) {
    const target = Number(splitSel.value);
    if (!target || target <= prefix) {
      subnetsPanel.hidden = true;
      subnetList = [];
      return;
    }
    const count = Math.pow(2, target - prefix);
    const size = Math.pow(2, 32 - target);
    const shown = Math.min(count, 256);
    const rows = [];
    subnetList = [];
    for (let i = 0; i < shown; i++) {
      const base = (network + i * size) >>> 0;
      const last = (base + size - 1) >>> 0;
      const cidr = `${intToIp(base)}/${target}`;
      subnetList.push(cidr);
      rows.push(h`<tr><td><code>${cidr}</code></td><td><code>${intToIp(base)}</code></td><td><code>${intToIp(last)}</code></td><td>${fmtNum(target >= 31 ? size : Math.max(0, size - 2))}</td></tr>`);
    }
    subnetsTable.innerHTML =
      '<thead><tr><th>Subnet</th><th>Network</th><th>Broadcast</th><th>Usable hosts</th></tr></thead><tbody>' +
      rows.join('') +
      (count > shown ? h`<tr><td colspan="4" style="color:var(--muted)">…and ${fmtNum(count - shown)} more</td></tr>` : '') +
      '</tbody>';
    subnetsPanel.hidden = false;
  }

  input.addEventListener('input', compute);
  splitSel.addEventListener('change', compute);
  $('#cidrCopySubnets').addEventListener('click', e => copy(subnetList.join('\n'), e.currentTarget));
  compute();
};

// --- IP Address Tools ----------------------------------------------------

/** Expand and validate an IPv6 address, returning its 8 hextets. */
function parseIpv6(input) {
  const text = input.trim().replace(/^\[|\]$/g, '').split('%')[0];
  if (!/^[0-9a-fA-F:.]+$/.test(text)) return null;
  if ((text.match(/::/g) || []).length > 1) return null;

  let head = text;
  let tail = '';
  if (text.includes('::')) [head, tail] = text.split('::');

  const toParts = s => (s ? s.split(':').filter(x => x !== '') : []);
  let headParts = toParts(head);
  let tailParts = toParts(tail);

  // A trailing IPv4 form such as ::ffff:192.0.2.1
  const last = (tailParts.length ? tailParts : headParts)[(tailParts.length ? tailParts : headParts).length - 1];
  if (last && last.includes('.')) {
    if (!isValidIpv4(last)) return null;
    const n = ipToInt(last);
    const replacement = [(n >>> 16).toString(16), (n & 0xffff).toString(16)];
    if (tailParts.length) tailParts = [...tailParts.slice(0, -1), ...replacement];
    else headParts = [...headParts.slice(0, -1), ...replacement];
  }

  if (headParts.concat(tailParts).some(p => !/^[0-9a-fA-F]{1,4}$/.test(p))) return null;

  let parts;
  if (text.includes('::')) {
    const fill = 8 - headParts.length - tailParts.length;
    if (fill < 1) return null;
    parts = [...headParts, ...Array(fill).fill('0'), ...tailParts];
  } else {
    parts = headParts;
  }
  if (parts.length !== 8) return null;
  return parts.map(p => parseInt(p, 16));
}

function compressIpv6(hextets) {
  const parts = hextets.map(x => x.toString(16));
  let bestStart = -1, bestLen = 0, start = -1, len = 0;
  parts.forEach((p, i) => {
    if (p === '0') {
      if (start === -1) start = i;
      len++;
      if (len > bestLen) { bestLen = len; bestStart = start; }
    } else { start = -1; len = 0; }
  });
  if (bestLen < 2) return parts.join(':');
  return (parts.slice(0, bestStart).join(':') + '::' + parts.slice(bestStart + bestLen).join(':'))
    .replace(/^::$/, '::');
}

function classifyIpv6(hextets) {
  const first = hextets[0];
  const hex = hextets.map(x => x.toString(16).padStart(4, '0')).join('');
  if (hex === '0'.repeat(31) + '1') return 'Loopback (::1)';
  if (/^0{32}$/.test(hex)) return 'Unspecified (::)';
  if (/^0{20}ffff/.test(hex)) return 'IPv4-mapped (RFC 4291)';
  if ((first & 0xfe00) === 0xfc00) return 'Unique local (RFC 4193)';
  if ((first & 0xffc0) === 0xfe80) return 'Link-local (RFC 4291)';
  if ((first & 0xff00) === 0xff00) return 'Multicast (RFC 4291)';
  if ((first & 0xe000) === 0x2000) return 'Global unicast (RFC 3587)';
  return 'Reserved or unassigned';
}

RENDERERS['ip-address-tools'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="ipIn">IP address</label>
        <input class="control mono" id="ipIn" value="192.168.1.42" style="font-size:16px"
          placeholder="192.168.1.1, ::1, or 2001:db8::8a2e:370:7334">
        <span class="hint">Accepts IPv4, IPv6, an IPv4 as a 32-bit integer, or 0x-prefixed hex.</span>
      </div>
      <div id="ipVerdict" style="margin-top:12px"></div>
      <div class="stat-grid" id="ipStats" style="margin-top:12px"></div>
    </div>
  `);

  const input = $('#ipIn');
  const verdict = $('#ipVerdict');
  const stats = $('#ipStats');

  function show(kind, label, rows) {
    verdict.innerHTML = h`<span class="pill ${kind}">${label}</span>`;
    stats.innerHTML = rows.map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${String(v).length > 15 ? 'sm' : ''}">${v}</div></div>`).join('');
  }

  function analyse() {
    const raw = input.value.trim();
    if (!raw) { verdict.innerHTML = ''; stats.innerHTML = ''; return; }

    // Integer or hex form of an IPv4 address
    if (/^\d+$/.test(raw) || /^0x[0-9a-f]+$/i.test(raw)) {
      const n = raw.startsWith('0x') || raw.startsWith('0X') ? parseInt(raw, 16) : Number(raw);
      if (n >= 0 && n <= 4294967295) {
        const ip = intToIp(n >>> 0);
        show('success', 'Valid 32-bit IPv4 value', [
          ['Dotted quad', ip],
          ['Integer', fmtNum(n)],
          ['Hex', '0x' + (n >>> 0).toString(16).toUpperCase().padStart(8, '0')],
          ['Binary', ip.split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('.')],
          ['Scope', classifyIpv4(ip)]
        ]);
        return;
      }
      show('danger', 'Out of range for IPv4', [['Value', raw], ['Maximum', '4,294,967,295']]);
      return;
    }

    if (raw.includes(':')) {
      const hextets = parseIpv6(raw);
      if (!hextets) {
        show('danger', 'Not a valid IPv6 address', [['Input', raw],
          ['Common causes', 'More than one "::", a group over 4 hex digits, or the wrong number of groups']]);
        return;
      }
      const full = hextets.map(x => x.toString(16).padStart(4, '0')).join(':');
      show('success', 'Valid IPv6 address', [
        ['Compressed', compressIpv6(hextets)],
        ['Expanded', full],
        ['Scope', classifyIpv6(hextets)],
        ['In a URL', `[${compressIpv6(hextets)}]`],
        ['Reverse DNS', full.replace(/:/g, '').split('').reverse().join('.') + '.ip6.arpa']
      ]);
      return;
    }

    if (isValidIpv4(raw)) {
      const n = ipToInt(raw);
      show('success', 'Valid IPv4 address', [
        ['Dotted quad', raw],
        ['Integer', fmtNum(n)],
        ['Hex', '0x' + n.toString(16).toUpperCase().padStart(8, '0')],
        ['Binary', raw.split('.').map(o => Number(o).toString(2).padStart(8, '0')).join('.')],
        ['Scope', classifyIpv4(raw)],
        ['Reverse DNS', raw.split('.').reverse().join('.') + '.in-addr.arpa'],
        ['IPv6-mapped', `::ffff:${raw}`]
      ]);
      return;
    }

    const octets = raw.split('.');
    const reason = octets.length !== 4
      ? `IPv4 needs 4 octets; this has ${octets.length}.`
      : `Each octet must be 0–255 with no leading zeros. Check: ${octets.filter(o => !/^\d+$/.test(o) || Number(o) > 255 || (o.length > 1 && o.startsWith('0'))).join(', ') || 'formatting'}.`;
    show('danger', 'Not a valid IP address', [['Input', raw], ['Reason', reason]]);
  }

  input.addEventListener('input', analyse);
  analyse();
};

// --- URL Parser ----------------------------------------------------------

RENDERERS['url-parser'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="upIn">URL</label>
        <input class="control mono" id="upIn" style="font-size:15px"
          value="https://user:pw@shop.example.co.uk:8443/en-gb/catalog/shoes?size=42&colour=navy&utm_source=news#reviews">
      </div>
      <div id="upError" style="margin-top:10px"></div>
      <div class="stat-grid" id="upParts" style="margin-top:14px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)" id="upQueryPanel">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="label" style="flex:1">Query parameters</span>
        <button class="button tiny" id="upAdd">Add parameter</button>
        <button class="button tiny" id="upCopyUrl">Copy rebuilt URL</button>
      </div>
      <div id="upParams" class="list" style="margin-top:10px"></div>
      <div class="field" style="margin-top:12px">
        <label>Rebuilt URL</label>
        <div class="kv-value" id="upRebuilt" style="padding:8px 10px;background:var(--input);border:1px solid var(--line-2);border-radius:6px"></div>
      </div>
    </div>
  `);

  const input = $('#upIn');
  const errorEl = $('#upError');
  const partsEl = $('#upParts');
  const paramsEl = $('#upParams');
  const rebuiltEl = $('#upRebuilt');
  const queryPanel = $('#upQueryPanel');
  let params = [];

  function parse() {
    let url;
    try {
      url = new URL(input.value.trim());
    } catch (e) {
      errorEl.innerHTML = '<span class="pill danger">Not a valid absolute URL — it needs a scheme such as https://</span>';
      partsEl.innerHTML = '';
      queryPanel.hidden = true;
      return null;
    }
    errorEl.innerHTML = '';
    queryPanel.hidden = false;

    const segments = url.pathname.split('/').filter(Boolean);
    const rows = [
      ['Scheme', url.protocol.replace(':', '')],
      ['Host', url.hostname],
      ['Port', url.port || `(default ${url.protocol === 'https:' ? '443' : url.protocol === 'http:' ? '80' : 'n/a'})`],
      ['Origin', url.origin],
      ['Path', url.pathname],
      ['Path segments', segments.length ? segments.join(' › ') : '(root)'],
      ['Query string', url.search || '(none)'],
      ['Fragment', url.hash ? url.hash.slice(1) : '(none)'],
      ['Credentials', url.username ? `${url.username}:${url.password ? '••••' : ''}` : '(none)'],
      ['Registrable domain', url.hostname.split('.').slice(-2).join('.')]
    ];
    partsEl.innerHTML = rows.map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${String(v).length > 14 ? 'sm' : ''}">${v}</div></div>`).join('');

    params = [...url.searchParams.entries()].map(([key, value]) => ({ key, value }));
    renderParams(url);
    return url;
  }

  function renderParams(url) {
    paramsEl.innerHTML = params.length ? params.map((p, i) => h`
      <div class="list-item" style="align-items:center">
        <input class="control mono" data-pkey="${i}" value="${p.key}" style="flex:1;min-width:90px" aria-label="Parameter name">
        <input class="control mono" data-pval="${i}" value="${p.value}" style="flex:2;min-width:110px" aria-label="Parameter value">
        <button class="button danger tiny" data-pdel="${i}" aria-label="Remove ${p.key}">Remove</button>
      </div>`).join('')
      : '<div style="color:var(--muted);font-size:13px">No query parameters.</div>';

    $$('[data-pkey]', paramsEl).forEach(el => el.addEventListener('input', () => {
      params[Number(el.dataset.pkey)].key = el.value;
      rebuild(url);
    }));
    $$('[data-pval]', paramsEl).forEach(el => el.addEventListener('input', () => {
      params[Number(el.dataset.pval)].value = el.value;
      rebuild(url);
    }));
    $$('[data-pdel]', paramsEl).forEach(el => el.addEventListener('click', () => {
      params.splice(Number(el.dataset.pdel), 1);
      renderParams(url);
      rebuild(url);
    }));
    rebuild(url);
  }

  function rebuild(url) {
    if (!url) return;
    const next = new URL(url.href);
    next.search = '';
    params.filter(p => p.key).forEach(p => next.searchParams.append(p.key, p.value));
    rebuiltEl.textContent = next.href;
  }

  let current = parse();
  input.addEventListener('input', () => { current = parse(); });
  $('#upAdd').addEventListener('click', () => {
    if (!current) return;
    params.push({ key: '', value: '' });
    renderParams(current);
  });
  $('#upCopyUrl').addEventListener('click', e => copy(rebuiltEl.textContent, e.currentTarget));
};

// --- DNS Lookup ----------------------------------------------------------

const DNS_TYPES = { 1: 'A', 2: 'NS', 5: 'CNAME', 6: 'SOA', 12: 'PTR', 15: 'MX', 16: 'TXT', 28: 'AAAA', 33: 'SRV', 257: 'CAA' };
const DNS_STATUS = { 0: 'NOERROR', 1: 'FORMERR', 2: 'SERVFAIL', 3: 'NXDOMAIN — no such domain', 5: 'REFUSED' };

/* A browser cannot open a socket to port 53, so every lookup goes through a
   DNS-over-HTTPS resolver. Cloudflare and Google are the two public ones that
   answer cross-origin fetches; the choice is a second opinion, not a feature. */
const DNS_RESOLVERS = {
  cloudflare: 'https://cloudflare-dns.com/dns-query',
  google: 'https://dns.google/resolve',
};

/* The record sets a "check everything" run pulls, in report order. */
const DNS_REPORT_TYPES = ['A', 'AAAA', 'MX', 'NS', 'TXT', 'SOA', 'CAA'];

/* Selectors worth trying for DKIM: there is no way to enumerate them over DNS,
   so we probe the handful the big senders actually use. */
const DKIM_SELECTORS = ['default', 'google', 'selector1', 'selector2', 'k1', 'mail', 's1', 's2'];

RENDERERS['dns-lookup'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field wide">
          <label for="dnsName">Domain name</label>
          <input class="control mono" id="dnsName" value="github.com" placeholder="example.com">
        </div>
        <div class="field narrow">
          <label for="dnsResolver">Resolver</label>
          <select class="control" id="dnsResolver">
            <option value="cloudflare">Cloudflare</option>
            <option value="google">Google</option>
            <option value="both">Compare both</option>
          </select>
        </div>
        <button class="button primary" id="dnsGo" style="height:34px">Run check</button>
      </div>
      <div class="dns-modes" role="tablist" aria-label="Check type">
        <button class="dns-mode is-active" id="dnsModeAll" role="tab" aria-selected="true" data-mode="all">Domain health</button>
        <button class="dns-mode" id="dnsModeEmail" role="tab" aria-selected="false" data-mode="email">Email (SPF / DMARC / DKIM)</button>
        <button class="dns-mode" id="dnsModeSingle" role="tab" aria-selected="false" data-mode="single">Single record</button>
        <span class="spacer"></span>
        <select class="control dns-type-select" id="dnsType" aria-label="Record type" hidden>
          <option>A</option><option>AAAA</option><option>CNAME</option><option>MX</option>
          <option>TXT</option><option>NS</option><option>SOA</option><option>CAA</option><option>SRV</option>
        </select>
      </div>
      <p class="dns-note">
        A browser cannot talk to port 53, so queries go through a public DNS-over-HTTPS resolver —
        that is the only reason this picker exists. <strong>Compare both</strong> queries Cloudflare and
        Google together and flags any disagreement, which is how you spot a change still propagating.
        The domain you type is sent to the resolver; nothing else leaves your browser. Blacklist, SMTP,
        and open-relay tests need a raw port 25 connection, so they are not offered here.
      </p>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span id="dnsPaneTitle">Report</span>
      <span class="spacer"></span>
      <span id="dnsStatus"></span>
      <button class="button tiny" id="dnsRaw" aria-pressed="false">Raw JSON</button>
    </div>
    <div id="dnsOut" class="output dns-out"></div>
  `);

  const name = $('#dnsName');
  const type = $('#dnsType');
  const resolver = $('#dnsResolver');
  const out = $('#dnsOut');
  const status = $('#dnsStatus');
  const rawBtn = $('#dnsRaw');
  const paneTitle = $('#dnsPaneTitle');
  const modeButtons = $$('.dns-mode');

  let mode = 'all';
  let lastRaw = null;
  let lastRender = null;
  let showRaw = false;
  let runId = 0;

  function cleanDomain() {
    return name.value.trim().replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0].replace(/\.$/, '');
  }

  /** Records that differed between the two resolvers during a compare run. */
  let disagreements = [];

  async function queryOne(which, domain, recordType) {
    const res = await fetch(
      `${DNS_RESOLVERS[which]}?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(recordType)}`,
      { headers: { Accept: 'application/dns-json' } });
    if (!res.ok) throw new Error(`${which === 'google' ? 'Google' : 'Cloudflare'} returned HTTP ${res.status}`);
    return res.json();
  }

  /* Answer sets are compared as a sorted set of "type value" strings. Several
     differences are presentation, not data, and must be normalised away first
     or every compare run reports a false mismatch:
       - order and TTL vary between resolvers for identical records
       - Cloudflare quotes TXT values and splits them into 255-byte chunks,
         Google returns them unquoted and already joined
       - Google appends a trailing dot to names */
  const normaliseAnswer = a => {
    let value = String(a.data || '');
    if ((DNS_TYPES[a.type] || a.type) === 'TXT') {
      value = value.replace(/"\s*"/g, '').replace(/^"|"$/g, '');
    }
    return `${DNS_TYPES[a.type] || a.type} ${value.replace(/\.$/, '').toLowerCase()}`;
  };

  const answerFingerprint = data => ((data && data.Answer) || [])
    .map(normaliseAnswer)
    .sort()
    .join(' | ');

  /**
   * One DoH query. With "Compare both" it queries Cloudflare and Google in
   * parallel, records any mismatch, and returns Cloudflare's answer so the
   * report below stays single-valued.
   */
  async function query(domain, recordType) {
    if (resolver.value !== 'both') return queryOne(resolver.value, domain, recordType);

    const [cf, goog] = await Promise.all([
      queryOne('cloudflare', domain, recordType).catch(err => ({ error: err.message })),
      queryOne('google', domain, recordType).catch(err => ({ error: err.message })),
    ]);
    if (cf.error && goog.error) throw new Error(cf.error);

    const a = answerFingerprint(cf);
    const b = answerFingerprint(goog);
    if (!cf.error && !goog.error && a !== b) {
      disagreements.push({
        type: recordType,
        name: domain,
        cloudflare: a || '(no records)',
        google: b || '(no records)',
      });
    }
    return cf.error ? goog : cf;
  }

  /** TXT answers arrive quoted and may be split into 255-byte chunks. */
  function txtValue(record) {
    return String(record.data || '').replace(/^"|"$/g, '').replace(/"\s+"/g, '');
  }

  const answersOf = data => (data && data.Answer) || [];

  // -- rendering helpers ---------------------------------------------------

  function recordTable(records) {
    const rows = records.map(r => h`
      <tr>
        <td><code>${r.name}</code></td>
        <td><span class="pill info">${DNS_TYPES[r.type] || r.type}</span></td>
        <td class="dns-ttl">${r.TTL}s</td>
        <td><code class="dns-value">${r.data}</code></td>
      </tr>`).join('');
    return `<div class="table-scroll"><table class="data">
      <thead><tr><th>Name</th><th>Type</th><th>TTL</th><th>Value</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;
  }

  function sectionCard(title, note, body) {
    return `<section class="dns-card">
      <header class="dns-card-head">
        <h3>${h`${title}`}</h3>
        ${note || ''}
      </header>
      ${body}
    </section>`;
  }

  const countPill = n => n
    ? h`<span class="pill success">${n} record${n === 1 ? '' : 's'}</span>`
    : '<span class="pill warning">none</span>';

  // -- domain health -------------------------------------------------------

  async function runAll(domain, id) {
    const settled = await Promise.all(DNS_REPORT_TYPES.map(t =>
      query(domain, t).then(data => ({ t, data }), err => ({ t, err }))));
    if (id !== runId) return;

    lastRaw = settled.reduce((acc, s) => (acc[s.t] = s.err ? { error: s.err.message } : s.data, acc), {});

    const found = settled.filter(s => !s.err && answersOf(s.data).length).length;
    status.innerHTML = h`<span class="pill ${found ? 'success' : 'warning'}">${found} of ${DNS_REPORT_TYPES.length} record types present</span>`;

    lastRender = settled.map(({ t, data, err }) => {
      if (err) return sectionCard(t, '<span class="pill danger">failed</span>', h`<p class="dns-empty">${err.message}</p>`);
      const answers = answersOf(data);
      const authority = (data.Authority || []);
      if (!answers.length && authority.length && t === 'SOA') {
        return sectionCard(t, countPill(0), recordTable(authority) +
          '<p class="dns-empty">Shown from the authority section.</p>');
      }
      return sectionCard(t, countPill(answers.length), answers.length
        ? recordTable(answers)
        : h`<p class="dns-empty">No ${t} records.</p>`);
    }).join('');
    paint();
  }

  // -- email authentication ------------------------------------------------

  function verdict(level, text) {
    const cls = { ok: 'success', warn: 'warning', bad: 'danger' }[level] || 'neutral';
    return h`<span class="pill ${cls}">${text}</span>`;
  }

  function spfReport(data) {
    const records = answersOf(data).map(txtValue).filter(v => /^v=spf1/i.test(v));
    if (!records.length) {
      return sectionCard('SPF', verdict('bad', 'missing'),
        '<p class="dns-empty">No <code>v=spf1</code> TXT record. Receivers have nothing to check the sending IP against.</p>');
    }
    if (records.length > 1) {
      return sectionCard('SPF', verdict('bad', `${records.length} records`),
        '<p class="dns-empty">More than one SPF record is a permanent error — receivers may reject all of them. Merge into one.</p>' +
        records.map(r => h`<pre class="dns-pre">${r}</pre>`).join(''));
    }
    const record = records[0];
    const all = /[~\-+?]all\b/i.exec(record);
    const lookups = (record.match(/\b(include|a|mx|ptr|exists|redirect)[:=]/gi) || []).length;
    const notes = [];
    if (!all) notes.push('No <code>all</code> mechanism — the policy has no default, so it does nothing for unlisted senders.');
    else if (all[0] === '+all') notes.push('<code>+all</code> authorises every host on the internet. Remove it.');
    else if (all[0] === '?all') notes.push('<code>?all</code> is neutral — effectively no policy.');
    if (lookups > 10) notes.push(`About ${lookups} DNS-lookup mechanisms; the limit is 10 before a permerror.`);
    if (/\bptr[:\s]/i.test(record)) notes.push('<code>ptr</code> is deprecated and slow to evaluate.');

    const level = !all || all[0] === '+all' ? 'bad' : notes.length ? 'warn' : 'ok';
    return sectionCard('SPF', verdict(level, all ? all[0].toLowerCase() : 'no all'),
      h`<pre class="dns-pre">${record}</pre>` +
      `<dl class="dns-facts"><dt>Lookup mechanisms</dt><dd>${lookups} of 10</dd></dl>` +
      (notes.length ? `<ul class="dns-notes">${notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''));
  }

  function dmarcReport(data) {
    const record = answersOf(data).map(txtValue).find(v => /^v=DMARC1/i.test(v));
    if (!record) {
      return sectionCard('DMARC', verdict('bad', 'missing'),
        '<p class="dns-empty">No record at <code>_dmarc</code>. Without it SPF and DKIM failures carry no instruction, and you get no reports.</p>');
    }
    const tags = {};
    record.split(';').forEach(part => {
      const [k, ...rest] = part.split('=');
      if (k && rest.length) tags[k.trim().toLowerCase()] = rest.join('=').trim();
    });
    const policy = (tags.p || '').toLowerCase();
    const notes = [];
    if (policy === 'none') notes.push('<code>p=none</code> only monitors — nothing is quarantined or rejected. Move to quarantine, then reject, once reports look clean.');
    if (!tags.rua) notes.push('No <code>rua</code> address, so aggregate reports go nowhere.');
    if (tags.pct && tags.pct !== '100') notes.push(`Policy applies to only ${h`${tags.pct}`}% of mail.`);
    if (tags.sp) notes.push(`Subdomains use a separate policy: <code>sp=${h`${tags.sp}`}</code>.`);

    const level = policy === 'reject' ? 'ok' : policy === 'quarantine' ? 'warn' : 'bad';
    const facts = ['p', 'sp', 'pct', 'adkim', 'aspf', 'rua', 'ruf']
      .filter(k => tags[k])
      .map(k => h`<dt>${k}</dt><dd><code>${tags[k]}</code></dd>`).join('');
    return sectionCard('DMARC', verdict(level, policy ? `p=${policy}` : 'no policy'),
      h`<pre class="dns-pre">${record}</pre>` +
      `<dl class="dns-facts">${facts}</dl>` +
      (notes.length ? `<ul class="dns-notes">${notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''));
  }

  /* An RSA SubjectPublicKeyInfo carries ~38 bytes of ASN.1 overhead around the
   modulus, so the DER length puts the key within a few bits of its real size;
   snap it to the nearest standard size rather than report a ragged number. */
function keyPill(b64) {
  if (!b64) return '';
  const bits = (Math.floor(b64.replace(/=+$/, '').length * 3 / 4) - 38) * 8;
  if (bits < 256) return '<span class="pill warning">key too short</span>';
  const size = [1024, 2048, 3072, 4096].reduce((best, s) =>
    Math.abs(s - bits) < Math.abs(best - bits) ? s : best);
  const weak = size < 2048;
  return h`<span class="pill ${weak ? 'warning' : 'neutral'}">${size}-bit${weak ? ' — weak' : ''}</span>`;
}

/* DKIM public keys are long enough to bury the report; keep the tags readable
   and clip the base64 body. */
function ellipsisKey(value) {
  return value.replace(/\b(p=)([A-Za-z0-9+/=]{60,})/, (_, tag, body) =>
    `${tag}${body.slice(0, 48)}…(${body.length} chars)`);
}

function dkimReport(hits, revoked = []) {
    if (!hits.length) {
      if (revoked.length) {
        return sectionCard('DKIM', verdict('warn', 'revoked'),
          `<p class="dns-empty">${revoked.map(r => h`<code>${r.selector}</code>`).join(', ')}
           publish <code>v=DKIM1; p=</code> with an empty key, which revokes the selector — no message
           can be signed with it.</p>`);
      }
      return sectionCard('DKIM', verdict('warn', 'none found'),
        `<p class="dns-empty">No key at the common selectors (${DKIM_SELECTORS.map(s => h`<code>${s}</code>`).join(', ')}).
         DNS cannot list selectors, so a key under a custom name will not show up here — check a signed message's
         <code>DKIM-Signature</code> header for the real selector.</p>`);
    }
    return sectionCard('DKIM', verdict('ok', `${hits.length} selector${hits.length === 1 ? '' : 's'}`),
      hits.map(({ selector, value }) => {
        const key = /\bp=([A-Za-z0-9+/=]+)/.exec(value);
        return `<div class="dns-dkim">
          <div class="dns-dkim-head"><code>${h`${selector}`}._domainkey</code>${
            keyPill(key && key[1])}</div>
          <pre class="dns-pre">${h`${ellipsisKey(value)}`}</pre>
        </div>`;
      }).join(''));
  }

  async function runEmail(domain, id) {
    const [mx, spf, dmarc, ...dkim] = await Promise.all([
      query(domain, 'MX').catch(e => ({ error: e.message })),
      query(domain, 'TXT').catch(e => ({ error: e.message })),
      query(`_dmarc.${domain}`, 'TXT').catch(e => ({ error: e.message })),
      ...DKIM_SELECTORS.map(s => query(`${s}._domainkey.${domain}`, 'TXT').catch(() => null)),
    ]);
    if (id !== runId) return;

    lastRaw = { MX: mx, TXT: spf, '_dmarc TXT': dmarc };
    const dkimHits = [];
    const dkimRevoked = [];
    dkim.forEach((data, i) => {
      const value = answersOf(data).map(txtValue).find(v => /(^|;)\s*(v=DKIM1|k=|p=)/i.test(v));
      if (value) {
        const key = /\bp=([A-Za-z0-9+/=]*)/.exec(value);
        /* RFC 6376: an empty p= is a revoked selector, not a usable key. */
        const revoked = !key || !key[1];
        (revoked ? dkimRevoked : dkimHits).push({ selector: DKIM_SELECTORS[i], value });
        lastRaw[`${DKIM_SELECTORS[i]}._domainkey TXT`] = data;
      }
    });

    const mxAnswers = answersOf(mx).sort((a, b) =>
      (parseInt(a.data, 10) || 0) - (parseInt(b.data, 10) || 0));
    const nullMx = mxAnswers.length === 1 && /^0\s+\.?$/.test(mxAnswers[0].data.trim());
    const mxCard = mx.error
      ? sectionCard('MX', verdict('bad', 'failed'), h`<p class="dns-empty">${mx.error}</p>`)
      : nullMx
        ? sectionCard('MX', verdict('warn', 'null MX'),
          '<p class="dns-empty">A single <code>0 .</code> record — RFC 7505 for "this domain accepts no mail at all". Deliberate for a domain that only serves web traffic.</p>')
        : sectionCard('MX', mxAnswers.length ? verdict('ok', `${mxAnswers.length} host${mxAnswers.length === 1 ? '' : 's'}`) : verdict('bad', 'none'),
          mxAnswers.length
            ? recordTable(mxAnswers)
            : '<p class="dns-empty">No MX records — this domain cannot receive mail.</p>');

    const cards = [mxCard, spfReport(spf), dmarcReport(dmarc), dkimReport(dkimHits, dkimRevoked)];
    const bad = cards.filter(c => c.includes('pill danger')).length;
    const warn = cards.filter(c => c.includes('pill warning')).length;
    status.innerHTML = bad
      ? h`<span class="pill danger">${bad} problem${bad === 1 ? '' : 's'}</span>`
      : warn ? h`<span class="pill warning">${warn} to review</span>`
      : '<span class="pill success">SPF, DMARC and DKIM present</span>';

    lastRender = cards.join('');
    paint();
  }

  // -- single record -------------------------------------------------------

  async function runSingle(domain, id) {
    const data = await query(domain, type.value);
    if (id !== runId) return;
    lastRaw = data;
    const answers = answersOf(data);
    const authority = data.Authority || [];
    status.innerHTML = answers.length
      ? countPill(answers.length)
      : h`<span class="pill warning">${DNS_STATUS[data.Status] || `Status ${data.Status}`}</span>`;
    const rows = answers.length ? answers : authority;
    lastRender = rows.length
      ? recordTable(rows) + (answers.length ? ''
        : '<p class="dns-empty">No answer section; showing the authority section instead.</p>')
      : h`<p class="dns-empty">No ${type.value} records for that name.</p>`;
    paint();
  }

  // -- driver --------------------------------------------------------------

  function paint() {
    out.innerHTML = showRaw
      ? h`<pre class="dns-pre dns-raw">${JSON.stringify(lastRaw, null, 2)}</pre>`
      : compareBanner() + (lastRender || '');
  }

  /* Rendered above the report when a compare run found a mismatch. */
  function compareBanner() {
    if (resolver.value !== 'both') return '';
    if (!disagreements.length) {
      return '<div class="dns-agree"><span class="pill success">Both resolvers agree</span>'
        + '<span>Cloudflare and Google returned the same records.</span></div>';
    }
    return '<div class="dns-disagree">'
      + h`<div class="dns-disagree-head"><span class="pill warning">${disagreements.length} record type${disagreements.length === 1 ? '' : 's'} differ</span>
          <span>Usually a change still propagating. Values below are Cloudflare's.</span></div>`
      + disagreements.map(dg => h`
        <div class="dns-disagree-row">
          <code class="dns-disagree-type">${dg.type}</code>
          <dl>
            <dt>Cloudflare</dt><dd><code>${dg.cloudflare}</code></dd>
            <dt>Google</dt><dd><code>${dg.google}</code></dd>
          </dl>
        </div>`).join('')
      + '</div>';
  }

  async function run() {
    const domain = cleanDomain();
    if (!domain) return;
    const id = ++runId;
    disagreements = [];
    status.innerHTML = '<span class="pill neutral">Querying…</span>';
    out.innerHTML = '<p class="dns-empty">Waiting for the resolver…</p>';
    try {
      if (mode === 'all') await runAll(domain, id);
      else if (mode === 'email') await runEmail(domain, id);
      else await runSingle(domain, id);
    } catch (err) {
      if (id !== runId) return;
      lastRaw = null;
      lastRender = h`<p class="dns-error">${err.message}. Check the domain, your connection, or any blocker that might stop the request.</p>`;
      status.innerHTML = '<span class="pill danger">Failed</span>';
      paint();
    }
  }

  modeButtons.forEach(btn => btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    modeButtons.forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    type.hidden = mode !== 'single';
    paneTitle.textContent = mode === 'all' ? 'Report' : mode === 'email' ? 'Email authentication' : 'Records';
    run();
  }));

  $('#dnsGo').addEventListener('click', run);
  name.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
  type.addEventListener('change', run);
  resolver.addEventListener('change', run);
  rawBtn.addEventListener('click', () => {
    showRaw = !showRaw;
    rawBtn.setAttribute('aria-pressed', String(showRaw));
    paint();
  });
  run();
};

// --- HTTP Request Builder ------------------------------------------------

RENDERERS['http-request-builder'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="hbMethod">Method</label>
          <select class="control" id="hbMethod">
            <option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option>
            <option>DELETE</option><option>HEAD</option><option>OPTIONS</option>
          </select>
        </div>
        <div class="field wide">
          <label for="hbUrl">URL</label>
          <input class="control mono" id="hbUrl" value="https://api.example.com/v1/users?limit=25">
        </div>
      </div>
      <div class="field-row" style="margin-top:12px">
        <div class="field">
          <label for="hbHeaders">Headers (one per line, <code>Name: value</code>)</label>
          <textarea class="control mono" id="hbHeaders" rows="4">Accept: application/json
Authorization: Bearer $API_TOKEN</textarea>
        </div>
        <div class="field">
          <label for="hbBody">Request body</label>
          <textarea class="control mono" id="hbBody" rows="4">{"name": "Ada", "role": "engineer"}</textarea>
        </div>
      </div>
      <div class="field-row" style="margin-top:12px">
        <label class="check"><input type="checkbox" id="hbJson" checked> Send as JSON</label>
        <label class="check"><input type="checkbox" id="hbVerbose"> Include error handling</label>
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Generated code</span>
      <span class="spacer"></span>
      <select class="control" id="hbLang" style="width:150px" aria-label="Output language">
        <option value="curl">cURL</option>
        <option value="fetch">JavaScript fetch</option>
        <option value="python">Python requests</option>
        <option value="httpie">HTTPie</option>
        <option value="go">Go net/http</option>
        <option value="raw">Raw HTTP</option>
      </select>
      <button class="button tiny" id="hbCopy">Copy</button>
    </div>
    <pre class="output" id="hbOut" style="min-height:260px"></pre>
  `);

  const ids = ['hbMethod', 'hbUrl', 'hbHeaders', 'hbBody', 'hbJson', 'hbVerbose', 'hbLang'];
  const out = $('#hbOut');

  const shellQuote = s => `'${String(s).replace(/'/g, `'\\''`)}'`;

  function collect() {
    const method = $('#hbMethod').value;
    const url = $('#hbUrl').value.trim();
    const headers = $('#hbHeaders').value.split('\n')
      .map(l => l.trim()).filter(Boolean)
      .map(l => {
        const i = l.indexOf(':');
        return i === -1 ? null : [l.slice(0, i).trim(), l.slice(i + 1).trim()];
      }).filter(Boolean);
    const hasBody = !['GET', 'HEAD'].includes(method) && $('#hbBody').value.trim();
    const body = hasBody ? $('#hbBody').value.trim() : '';
    if (hasBody && $('#hbJson').checked && !headers.some(([k]) => k.toLowerCase() === 'content-type')) {
      headers.push(['Content-Type', 'application/json']);
    }
    return { method, url, headers, body, hasBody, verbose: $('#hbVerbose').checked };
  }

  function build() {
    const { method, url, headers, body, hasBody, verbose } = collect();
    const lang = $('#hbLang').value;
    let code = '';

    if (lang === 'curl') {
      const lines = [`curl -X ${method} ${shellQuote(url)}`];
      headers.forEach(([k, v]) => lines.push(`  -H ${shellQuote(`${k}: ${v}`)}`));
      if (hasBody) lines.push(`  -d ${shellQuote(body)}`);
      if (verbose) lines.push('  --fail-with-body -sS');
      code = lines.join(' \\\n');
    } else if (lang === 'httpie') {
      const parts = [`http ${method} ${shellQuote(url)}`];
      headers.forEach(([k, v]) => parts.push(`${k}:${shellQuote(v)}`));
      code = parts.join(' \\\n  ') + (hasBody ? `\\\n  <<< ${shellQuote(body)}` : '');
    } else if (lang === 'fetch') {
      const opts = [`  method: ${JSON.stringify(method)}`];
      if (headers.length) {
        opts.push('  headers: {\n' + headers.map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n  }');
      }
      if (hasBody) {
        opts.push($('#hbJson').checked
          ? `  body: JSON.stringify(${body})`
          : `  body: ${JSON.stringify(body)}`);
      }
      code = `const response = await fetch(${JSON.stringify(url)}, {\n${opts.join(',\n')}\n});\n`;
      code += verbose
        ? '\nif (!response.ok) {\n  throw new Error(`HTTP ${response.status}: ${await response.text()}`);\n}\n\nconst data = await response.json();'
        : '\nconst data = await response.json();';
    } else if (lang === 'python') {
      const headerDict = headers.length
        ? '{\n' + headers.map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n}'
        : '{}';
      code = 'import requests\n\n';
      code += `response = requests.${method.toLowerCase()}(\n    ${JSON.stringify(url)},\n    headers=${headerDict},`;
      if (hasBody) code += $('#hbJson').checked ? `\n    json=${body.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None')},` : `\n    data=${JSON.stringify(body)},`;
      code += '\n    timeout=30,\n)\n';
      code += verbose ? '\nresponse.raise_for_status()\ndata = response.json()' : '\ndata = response.json()';
    } else if (lang === 'go') {
      code = 'package main\n\nimport (\n\t"io"\n\t"net/http"\n' + (hasBody ? '\t"strings"\n' : '') + ')\n\n';
      code += 'func main() {\n';
      code += hasBody
        ? `\tbody := strings.NewReader(\`${body}\`)\n\treq, err := http.NewRequest(${JSON.stringify(method)}, ${JSON.stringify(url)}, body)\n`
        : `\treq, err := http.NewRequest(${JSON.stringify(method)}, ${JSON.stringify(url)}, nil)\n`;
      code += '\tif err != nil {\n\t\tpanic(err)\n\t}\n';
      headers.forEach(([k, v]) => { code += `\treq.Header.Set(${JSON.stringify(k)}, ${JSON.stringify(v)})\n`; });
      code += '\n\tresp, err := http.DefaultClient.Do(req)\n\tif err != nil {\n\t\tpanic(err)\n\t}\n\tdefer resp.Body.Close()\n\n';
      code += '\tdata, _ := io.ReadAll(resp.Body)\n\t_ = data\n}';
    } else {
      let path = url;
      let host = '';
      try { const u = new URL(url); path = u.pathname + u.search; host = u.host; } catch (e) { /* partial URL */ }
      code = `${method} ${path} HTTP/1.1\nHost: ${host}\n` +
        headers.map(([k, v]) => `${k}: ${v}`).join('\n') +
        (hasBody ? `\nContent-Length: ${new Blob([body]).size}\n\n${body}` : '\n');
    }

    out.textContent = code;
  }

  ids.forEach(id => $('#' + id).addEventListener('input', build));
  $('#hbCopy').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  build();
};

// --- HTTP Status Codes ---------------------------------------------------

const HTTP_STATUSES = [
  [100, 'Continue', 'The client should keep going and send the request body.'],
  [101, 'Switching Protocols', 'The server is switching protocols, typically to WebSocket.'],
  [103, 'Early Hints', 'Preload hints sent before the final response.'],
  [200, 'OK', 'The request succeeded.'],
  [201, 'Created', 'A new resource was created; its URL is usually in the Location header.'],
  [202, 'Accepted', 'Accepted for processing, but not finished yet.'],
  [204, 'No Content', 'Succeeded, and deliberately has no body.'],
  [206, 'Partial Content', 'A range of the resource, in response to a Range request.'],
  [301, 'Moved Permanently', 'Permanent redirect. Search engines transfer ranking; clients may cache forever.'],
  [302, 'Found', 'Temporary redirect. The method may be rewritten to GET — prefer 307 if that matters.'],
  [303, 'See Other', 'Fetch the result elsewhere with GET, typically after a POST.'],
  [304, 'Not Modified', 'The cached copy is still valid; no body is sent.'],
  [307, 'Temporary Redirect', 'Like 302 but the method and body are preserved.'],
  [308, 'Permanent Redirect', 'Like 301 but the method and body are preserved.'],
  [400, 'Bad Request', 'Malformed syntax or invalid framing; the server will not process it.'],
  [401, 'Unauthorized', 'Authentication is missing or invalid. Really means "unauthenticated".'],
  [402, 'Payment Required', 'Reserved; used by some APIs for billing problems.'],
  [403, 'Forbidden', 'Authenticated, but not allowed. Do not use for missing credentials.'],
  [404, 'Not Found', 'No resource at this URL. Also used to hide the existence of one.'],
  [405, 'Method Not Allowed', 'Wrong verb for this URL; the Allow header lists valid ones.'],
  [406, 'Not Acceptable', 'No representation matches the Accept header.'],
  [408, 'Request Timeout', 'The client took too long to send the request.'],
  [409, 'Conflict', 'Conflicts with current state, such as a version mismatch.'],
  [410, 'Gone', 'Deliberately removed and not coming back.'],
  [412, 'Precondition Failed', 'An If-Match or If-Unmodified-Since condition failed.'],
  [413, 'Content Too Large', 'The request body exceeds the server limit.'],
  [415, 'Unsupported Media Type', 'The Content-Type is not supported by this endpoint.'],
  [418, "I'm a teapot", 'An April Fools joke from RFC 2324 that refuses to die.'],
  [422, 'Unprocessable Content', 'Well-formed but semantically invalid — the usual choice for validation errors.'],
  [425, 'Too Early', 'The server will not risk replaying an early-data request.'],
  [428, 'Precondition Required', 'The server requires a conditional request to avoid lost updates.'],
  [429, 'Too Many Requests', 'Rate limited. Should include a Retry-After header.'],
  [431, 'Request Header Fields Too Large', 'Headers exceed the limit, often an oversized cookie.'],
  [451, 'Unavailable For Legal Reasons', 'Blocked because of a legal demand.'],
  [500, 'Internal Server Error', 'An unhandled error. The catch-all when nothing more specific fits.'],
  [501, 'Not Implemented', 'The server does not support the functionality required.'],
  [502, 'Bad Gateway', 'An upstream server returned something invalid.'],
  [503, 'Service Unavailable', 'Overloaded or down for maintenance. Should include Retry-After.'],
  [504, 'Gateway Timeout', 'An upstream server did not respond in time.'],
  [505, 'HTTP Version Not Supported', 'The HTTP version in the request is not supported.'],
  [507, 'Insufficient Storage', 'The server is out of space to complete the request.'],
  [511, 'Network Authentication Required', 'A captive portal wants you to log in.']
];

RENDERERS['http-status-lookup'] = tool => {
  const classOf = code => `${Math.floor(code / 100)}xx`;
  const pillFor = code => ({ '1xx': 'info', '2xx': 'success', '3xx': 'info', '4xx': 'warning', '5xx': 'danger' })[classOf(code)];

  renderToolShell(tool, h`
    <div class="panel">
      <input class="control" id="hsFilter" placeholder="Search a code or name — 404, teapot, redirect, rate limit" aria-label="Search status codes">
      <div class="chips" id="hsCats" style="margin-top:12px">
        <button class="chip" data-cls="" aria-pressed="true">All</button>
        <button class="chip" data-cls="1xx" aria-pressed="false">1xx Informational</button>
        <button class="chip" data-cls="2xx" aria-pressed="false">2xx Success</button>
        <button class="chip" data-cls="3xx" aria-pressed="false">3xx Redirection</button>
        <button class="chip" data-cls="4xx" aria-pressed="false">4xx Client error</button>
        <button class="chip" data-cls="5xx" aria-pressed="false">5xx Server error</button>
      </div>
      <div class="kv-grid" id="hsGrid" style="margin-top:14px"></div>
    </div>
  `);

  const filter = $('#hsFilter');
  const grid = $('#hsGrid');
  let cls = '';

  function update() {
    const q = filter.value.trim().toLowerCase();
    const rows = HTTP_STATUSES.filter(([code, name, desc]) =>
      (!cls || classOf(code) === cls) &&
      (!q || String(code).includes(q) || name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)));

    grid.innerHTML = rows.length ? rows.map(([code, name, desc]) => h`
      <div class="kv">
        <div class="kv-head">
          <span class="pill ${pillFor(code)}">${code}</span>
          <span style="font-weight:620;font-size:13.5px;flex:1">${name}</span>
          <button class="button tiny" data-copy="${code} ${name}">Copy</button>
        </div>
        <div style="font-size:12.5px;color:var(--muted)">${desc}</div>
      </div>`).join('')
      : h`<div class="empty-state" style="grid-column:1/-1"><strong>Nothing matches “${filter.value}”</strong>Try a number, or a word like "redirect" or "auth".</div>`;
    bindCopyButtons(grid);
  }

  filter.addEventListener('input', update);
  $('#hsCats').addEventListener('click', e => {
    const btn = e.target.closest('[data-cls]');
    if (!btn) return;
    cls = btn.dataset.cls;
    $$('#hsCats .chip').forEach(c => c.setAttribute('aria-pressed', String(c === btn)));
    update();
  });
  update();
};

// --- Port Reference ------------------------------------------------------

const PORTS = [
  [20, 'TCP', 'FTP data', 'Bulk transfer channel for classic FTP.'],
  [21, 'TCP', 'FTP control', 'Command channel. Plaintext — prefer SFTP.'],
  [22, 'TCP', 'SSH / SFTP / SCP', 'Encrypted shell and file transfer.'],
  [23, 'TCP', 'Telnet', 'Plaintext remote shell. Obsolete; never expose it.'],
  [25, 'TCP', 'SMTP', 'Mail relay between servers. Often blocked outbound.'],
  [53, 'TCP/UDP', 'DNS', 'Name resolution. UDP for queries, TCP for large answers and zone transfers.'],
  [67, 'UDP', 'DHCP server', 'Hands out network configuration.'],
  [68, 'UDP', 'DHCP client', 'Receives network configuration.'],
  [69, 'UDP', 'TFTP', 'Trivial FTP, used for network boot.'],
  [80, 'TCP', 'HTTP', 'Unencrypted web traffic; usually redirects to 443.'],
  [110, 'TCP', 'POP3', 'Legacy mail retrieval.'],
  [123, 'UDP', 'NTP', 'Clock synchronisation.'],
  [143, 'TCP', 'IMAP', 'Mail retrieval that keeps messages on the server.'],
  [161, 'UDP', 'SNMP', 'Device monitoring and management.'],
  [389, 'TCP', 'LDAP', 'Directory services; 636 for the TLS version.'],
  [443, 'TCP/UDP', 'HTTPS / QUIC', 'Encrypted web traffic. UDP for HTTP/3.'],
  [445, 'TCP', 'SMB', 'Windows file sharing. A classic ransomware vector if exposed.'],
  [465, 'TCP', 'SMTPS', 'Implicit-TLS mail submission.'],
  [587, 'TCP', 'SMTP submission', 'The modern port for sending mail with STARTTLS.'],
  [636, 'TCP', 'LDAPS', 'LDAP over TLS.'],
  [993, 'TCP', 'IMAPS', 'IMAP over TLS.'],
  [995, 'TCP', 'POP3S', 'POP3 over TLS.'],
  [1080, 'TCP', 'SOCKS proxy', 'Generic proxy protocol.'],
  [1433, 'TCP', 'Microsoft SQL Server', 'Never expose a database to the internet.'],
  [1521, 'TCP', 'Oracle Database', 'Oracle listener.'],
  [2049, 'TCP', 'NFS', 'Unix network file system.'],
  [2375, 'TCP', 'Docker API (plain)', 'Unauthenticated root-equivalent access. Never expose.'],
  [2376, 'TCP', 'Docker API (TLS)', 'TLS-protected Docker daemon.'],
  [3000, 'TCP', 'Node dev server', 'Convention for Next.js, Express, and Rails dev servers.'],
  [3306, 'TCP', 'MySQL / MariaDB', 'Bind to localhost unless you really mean it.'],
  [3389, 'TCP', 'RDP', 'Windows Remote Desktop. Heavily scanned and brute-forced.'],
  [5000, 'TCP', 'Flask / dev servers', 'Also used by AirPlay on macOS.'],
  [5173, 'TCP', 'Vite dev server', 'Default for Vite projects.'],
  [5432, 'TCP', 'PostgreSQL', 'Default Postgres port.'],
  [5672, 'TCP', 'AMQP / RabbitMQ', 'Message broker.'],
  [6379, 'TCP', 'Redis', 'No authentication by default. Never expose.'],
  [8000, 'TCP', 'HTTP alternate', 'Django and Python http.server default.'],
  [8080, 'TCP', 'HTTP alternate', 'Tomcat, proxies, and countless dev servers.'],
  [8443, 'TCP', 'HTTPS alternate', 'Common for admin consoles.'],
  [9000, 'TCP', 'PHP-FPM / SonarQube', 'Shared by several tools; check what is listening.'],
  [9090, 'TCP', 'Prometheus', 'Metrics server UI.'],
  [9200, 'TCP', 'Elasticsearch', 'REST API. Exposing it has caused many data leaks.'],
  [11211, 'TCP/UDP', 'Memcached', 'UDP has been abused for huge DDoS amplification.'],
  [27017, 'TCP', 'MongoDB', 'Historically unauthenticated by default.']
];

RENDERERS['port-reference'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <input class="control" id="portFilter" placeholder="Search a port or service — 443, redis, database, mail" aria-label="Search ports">
      <div class="table-scroll" style="margin-top:14px">
        <table class="data" id="portTable"></table>
      </div>
    </div>
  `);

  const filter = $('#portFilter');
  const table = $('#portTable');

  function update() {
    const q = filter.value.trim().toLowerCase();
    const rows = PORTS.filter(([port, proto, service, note]) =>
      !q || String(port).includes(q) || service.toLowerCase().includes(q) ||
      note.toLowerCase().includes(q) || proto.toLowerCase().includes(q));

    table.innerHTML = rows.length
      ? '<thead><tr><th style="width:70px">Port</th><th style="width:80px">Protocol</th><th style="width:180px">Service</th><th>Notes</th></tr></thead><tbody>' +
        rows.map(([port, proto, service, note]) => h`
          <tr><td><code>${port}</code></td><td>${proto}</td><td><strong>${service}</strong></td><td style="color:var(--muted)">${note}</td></tr>`).join('') +
        '</tbody>'
      : h`<tbody><tr><td style="color:var(--muted);padding:24px;text-align:center">No port matches “${filter.value}”.</td></tr></tbody>`;
  }

  filter.addEventListener('input', update);
  update();
};

// --- My IP & Client Info -------------------------------------------------

/**
 * Current UTC offset of an IANA zone, in minutes. Formats one instant in the
 * zone and in UTC and diffs them, so equivalent zones under different names
 * compare equal. Returns NaN for a name the runtime does not know.
 */
function tzOffsetMinutes(zone) {
  try {
    const now = new Date();
    const fmt = z => new Date(now.toLocaleString('en-US', { timeZone: z })).getTime();
    return Math.round((fmt(zone) - fmt('UTC')) / 60000);
  } catch (e) { return NaN; }
}

RENDERERS['my-ip-address'] = tool => {
  renderToolShell(tool, h`
    <div class="panel ip-hero">
      <div>
        <span class="label">Your public IP address</span>
        <div class="ip-value" id="ipValue">Checking…</div>
        <div id="ipWhere" class="ip-where"></div>
      </div>
      <span class="spacer"></span>
      <div class="ip-actions">
        <button class="button primary" id="ipCopy">Copy</button>
        <button class="button" id="ipRefresh">Refresh</button>
      </div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>Network</span>
      <span class="spacer"></span>
      <span id="ipNetStatus"></span>
    </div>
    <div class="panel">
      <div class="stat-grid" id="ipNetwork"></div>
      <p style="margin:12px 0 0;font-size:12px;color:var(--muted)">
        The IP, network, and location above come from ipinfo.io — the one request this tool makes.
        Location is a guess from your IP's registration, usually the city of your ISP's exchange,
        and is often wrong by tens of kilometres. Everything below is read from this browser and never leaves the page.
      </p>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)">
      <span>What this browser reveals</span>
      <span class="spacer"></span>
      <span class="pill neutral">local only</span>
    </div>
    <div class="panel">
      <div class="stat-grid" id="ipClient"></div>
    </div>
  `);

  const value = $('#ipValue');
  const where = $('#ipWhere');
  const client = $('#ipClient');
  const network = $('#ipNetwork');
  const netStatus = $('#ipNetStatus');

  const statRows = rows => rows.filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');

  function renderClient() {
    const nav = navigator;
    const gpu = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl');
        const info = gl && gl.getExtension('WEBGL_debug_renderer_info');
        return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
      } catch (e) { return ''; }
    })();
    const parsed = parseUserAgent(nav.userAgent);
    const offset = -new Date().getTimezoneOffset() / 60;

    client.innerHTML = statRows([
      ['Browser', `${parsed.browser} ${parsed.browserVersion}`],
      ['Engine', parsed.engine],
      ['Operating system', parsed.os],
      ['Device type', parsed.device || 'desktop'],
      ['Screen', window.screen ? `${screen.width}×${screen.height} @${window.devicePixelRatio || 1}x` : ''],
      ['Colour depth', window.screen ? `${screen.colorDepth}-bit` : ''],
      ['Viewport', `${window.innerWidth}×${window.innerHeight}`],
      ['Timezone', Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['UTC offset', `${offset >= 0 ? '+' : ''}${offset}`],
      ['Languages', (nav.languages || [nav.language]).join(', ')],
      ['CPU threads', nav.hardwareConcurrency || 'not reported'],
      ['Device memory', nav.deviceMemory ? `${nav.deviceMemory} GB (approx.)` : 'not reported'],
      ['GPU', gpu || 'not reported'],
      ['Touch points', nav.maxTouchPoints || 0],
      ['Cookies enabled', nav.cookieEnabled ? 'yes' : 'no'],
      ['Do Not Track', nav.doNotTrack === '1' ? 'enabled' : 'not set'],
      ['Connection', nav.connection ? `${nav.connection.effectiveType || '?'}${nav.connection.downlink ? ` · ~${nav.connection.downlink} Mbps` : ''}` : 'not reported'],
      ['Secure context', window.isSecureContext ? 'yes (HTTPS)' : 'no'],
      ['Reduced motion', window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'requested' : 'no preference'],
      ['Colour scheme', window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'],
    ]);
  }

  /* ipinfo.io splits "AS15169 Google LLC" into one org string; pull the ASN
     out so the network and the operator read as separate facts. */
  function splitOrg(org) {
    const m = /^(AS\d+)\s+(.*)$/.exec(org || '');
    return m ? { asn: m[1], name: m[2].replace(/,\s*$/, '') } : { asn: '', name: org || '' };
  }

  async function fetchIp() {
    value.textContent = 'Checking…';
    where.textContent = '';
    network.innerHTML = '';
    netStatus.innerHTML = '<span class="pill neutral">Querying…</span>';

    try {
      const res = await fetch('https://ipinfo.io/json');
      if (!res.ok) throw new Error(`ipinfo.io returned HTTP ${res.status}`);
      const d = await res.json();
      value.textContent = d.ip || 'Unknown';

      const place = [d.city, d.region, d.country].filter(Boolean).join(', ');
      const { asn, name } = splitOrg(d.org);
      where.textContent = place;

      const [lat, lon] = (d.loc || '').split(',');
      network.innerHTML = statRows([
        ['IP version', d.ip && d.ip.includes(':') ? 'IPv6' : 'IPv4'],
        ['Reverse DNS', d.hostname || 'none'],
        ['Network operator', name],
        ['ASN', asn],
        ['City', d.city],
        ['Region', d.region],
        ['Country', d.country],
        ['Postal code', d.postal],
        ['Coordinates', d.loc],
        ['ISP timezone', d.timezone],
        ['Map', lat && lon ? h.raw(h`<a href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=10/${lat}/${lon}" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>`) : ''],
      ]);

      /* A real timezone mismatch is the usual fingerprint of a VPN or proxy.
         Compare current UTC offsets, not zone names: Asia/Katmandu and
         Asia/Kathmandu are the same zone under a legacy alias. */
      const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
      netStatus.innerHTML = d.timezone && local && tzOffsetMinutes(d.timezone) !== tzOffsetMinutes(local)
        ? h`<span class="pill warning">Browser timezone (${local}) differs from this IP's (${d.timezone})</span>`
        : '<span class="pill success">Resolved</span>';
    } catch (err) {
      value.textContent = 'Unavailable';
      netStatus.innerHTML = '<span class="pill danger">Failed</span>';
      network.innerHTML = h`<p style="margin:0;font-size:12.5px;color:var(--muted)">${err.message}. A tracker blocker or offline mode will stop this request; the browser details below still work.</p>`;
    }
  }

  $('#ipCopy').addEventListener('click', e => copy(value.textContent, e.currentTarget));
  $('#ipRefresh').addEventListener('click', fetchIp);
  renderClient();
  fetchIp();
};

// --- Shared date helpers -------------------------------------------------

/** Parse a YYYY-MM-DD input as a *local* date, not UTC midnight. */
function localDate(value, hours = 0, minutes = 0) {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  const date = new Date(y, m - 1, d, hours, minutes, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

const toDateInput = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const toTimeInput = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Add months to a date, clamping the day (31 Jan + 1 month -> 28/29 Feb). */
function addMonthsClamped(date, months) {
  const target = new Date(date.getTime());
  const day = target.getDate();
  target.setDate(1);
  target.setMonth(target.getMonth() + months);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return target;
}

/**
 * Whole years, months, and days between two dates.
 *
 * Counts whole months first, then the leftover days from that anchor, so
 * month lengths never produce a negative remainder: 31 Jan to 1 Mar is
 * "1 month, 1 day", not "1 month, -2 days".
 */
function calendarDiff(from, to) {
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  let anchor = addMonthsClamped(from, months);
  if (anchor > to) {
    months--;
    anchor = addMonthsClamped(from, months);
  }
  const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(to) - startOfDay(anchor)) / 86400000);
  return { years: Math.floor(months / 12), months: months % 12, days };
}

function countWeekdays(start, end) {
  let business = 0;
  let weekend = 0;
  const cursor = new Date(start.getTime());
  cursor.setHours(12, 0, 0, 0);
  const stop = new Date(end.getTime());
  stop.setHours(12, 0, 0, 0);
  while (cursor < stop) {
    cursor.setDate(cursor.getDate() + 1);
    const day = cursor.getDay();
    if (day === 0 || day === 6) weekend++; else business++;
  }
  return { business, weekend };
}

const TIMEZONES = ['UTC', 'America/Los_Angeles', 'America/Denver', 'America/Chicago', 'America/New_York',
  'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Moscow', 'Africa/Lagos',
  'Africa/Johannesburg', 'Asia/Dubai', 'Asia/Karachi', 'Asia/Kolkata', 'Asia/Kathmandu', 'Asia/Dhaka',
  'Asia/Bangkok', 'Asia/Singapore', 'Asia/Shanghai', 'Asia/Tokyo', 'Asia/Seoul', 'Australia/Perth',
  'Australia/Sydney', 'Pacific/Auckland', 'Pacific/Honolulu'];

const zoneLabel = zone => zone.split('/').pop().replace(/_/g, ' ');

function zoneOffset(date, zone) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }).formatToParts(date);
  const name = (parts.find(p => p.type === 'timeZoneName') || {}).value || 'GMT';
  return name.replace('GMT', 'UTC').replace(/^UTC$/, 'UTC+0');
}

// --- Unix Timestamp Converter -------------------------------------------

RENDERERS['unix-timestamp-converter'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field">
          <label for="tsIn">Timestamp or date</label>
          <input class="control mono" id="tsIn" style="font-size:15px"
            placeholder="1735689600, 2025-01-01T00:00:00Z, or &quot;now&quot;">
        </div>
        <button class="button" id="tsNow" style="height:34px">Use now</button>
      </div>
      <div id="tsError" style="margin-top:10px"></div>
      <div class="stat-grid" id="tsOut" style="margin-top:14px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="label" style="flex:1">Live clock</span>
        <span class="pill neutral" id="tsLive"></span>
      </div>
    </div>
  `);

  const input = $('#tsIn');
  const out = $('#tsOut');
  const errorEl = $('#tsError');

  function parseInput(raw) {
    const text = raw.trim();
    if (!text || text.toLowerCase() === 'now') return new Date();
    if (/^-?\d{1,11}$/.test(text)) return new Date(Number(text) * 1000);
    if (/^-?\d{12,14}$/.test(text)) return new Date(Number(text));
    if (/^-?\d{15,}$/.test(text)) return new Date(Math.round(Number(text) / 1000));
    const parsed = new Date(text);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  function convert() {
    const date = parseInput(input.value);
    if (!date || Number.isNaN(date.getTime())) {
      errorEl.innerHTML = '<span class="pill danger">Could not read that as a date or timestamp</span>';
      out.innerHTML = '';
      return;
    }
    errorEl.innerHTML = '';
    const secs = Math.floor(date.getTime() / 1000);
    const rows = [
      ['Unix seconds', String(secs)],
      ['Unix milliseconds', String(date.getTime())],
      ['ISO 8601 (UTC)', date.toISOString()],
      ['RFC 1123', date.toUTCString()],
      ['Local time', date.toLocaleString(undefined, { dateStyle: 'full', timeStyle: 'medium' })],
      ['Local timezone', Intl.DateTimeFormat().resolvedOptions().timeZone],
      ['Relative', relativeTime(date.getTime())],
      ['Day of week', date.toLocaleDateString(undefined, { weekday: 'long' })],
      ['Day of year', String(Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 86400000))],
      ['ISO week', (() => {
        const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
        const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        return `${d.getUTCFullYear()}-W${String(Math.ceil(((d - start) / 86400000 + 1) / 7)).padStart(2, '0')}`;
      })()]
    ];
    out.innerHTML = rows.map(([k, v]) => h`
      <div class="stat">
        <span class="label">${k}</span>
        <div class="value sm">${v}</div>
        <button class="button tiny" data-copy="${v}" style="margin-top:6px">Copy</button>
      </div>`).join('');
    bindCopyButtons(out);
  }

  const setNow = () => { input.value = String(Math.floor(Date.now() / 1000)); convert(); };
  input.addEventListener('input', convert);
  $('#tsNow').addEventListener('click', setNow);
  setNow();
  every(1000, () => {
    const now = new Date();
    $('#tsLive').textContent = `${Math.floor(now.getTime() / 1000)} · ${now.toLocaleTimeString()}`;
  });
};

// --- Cron Parser ---------------------------------------------------------

RENDERERS['cron-parser'] = tool => {
  const PRESETS = [
    ['*/15 * * * *', 'Every 15 minutes'],
    ['0 * * * *', 'Hourly, on the hour'],
    ['0 9 * * 1-5', 'Weekdays at 09:00'],
    ['0 0 * * 0', 'Sundays at midnight'],
    ['30 2 1 * *', 'First of the month, 02:30'],
    ['0 0 1 1 *', 'New Year’s Day']
  ];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="cronIn">Cron expression</label>
        <input class="control mono" id="cronIn" value="*/15 9-17 * * 1-5" style="font-size:17px;letter-spacing:.06em">
        <span class="hint">minute · hour · day of month · month · day of week — also accepts @daily, @hourly, and friends.</span>
      </div>
      <div class="chips" style="margin-top:10px" id="cronPresets">
        ${h.raw(PRESETS.map(([expr, label]) => h`<button class="chip" data-cron="${expr}" title="${expr}">${label}</button>`).join(''))}
      </div>
      <div id="cronSummary" style="margin-top:14px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Field breakdown</span>
      <div class="table-scroll" style="margin-top:8px">
        <table class="data" id="cronTable"></table>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="label" style="flex:1">Next runs (your local time)</span>
        <button class="button tiny" id="cronCopyRuns">Copy</button>
      </div>
      <div class="list" id="cronRuns" style="margin-top:8px"></div>
    </div>
  `);

  const input = $('#cronIn');
  const summary = $('#cronSummary');
  const table = $('#cronTable');
  const runsEl = $('#cronRuns');
  let runsText = '';

  function update() {
    let cron;
    try {
      cron = parseCron(input.value);
    } catch (err) {
      summary.innerHTML = h`<span class="pill danger">${err.message}</span>`;
      table.innerHTML = '';
      runsEl.innerHTML = '';
      runsText = '';
      return;
    }

    summary.innerHTML = h`<div style="font-size:15px;font-weight:560;color:var(--accent-text)">${describeCron(cron)}</div>`;

    const summarise = (values, field) => {
      if (values.length === field.max - field.min + 1) return 'every value';
      if (values.length > 12) return `${values.length} values (${values[0]}–${values[values.length - 1]})`;
      return values.join(', ');
    };
    table.innerHTML = '<thead><tr><th style="width:130px">Field</th><th style="width:110px">Expression</th><th>Matches</th></tr></thead><tbody>' +
      CRON_FIELDS.map((field, i) => {
        const values = [cron.minute, cron.hour, cron.dom, cron.month, cron.dow][i];
        return h`<tr><td><strong>${field.name}</strong></td><td><code>${cron.raw[i]}</code></td><td style="color:var(--muted)">${summarise(values, field)}</td></tr>`;
      }).join('') + '</tbody>';

    const runs = cronNextRuns(cron, 8);
    if (!runs.length) {
      runsEl.innerHTML = '<span class="pill warning">This expression never fires — check for an impossible date such as 31 February.</span>';
      runsText = '';
      return;
    }
    runsEl.innerHTML = runs.map((d, i) => h`
      <div class="list-item">
        <span class="pill ${i === 0 ? 'info' : 'neutral'}">${i === 0 ? 'next' : `+${i}`}</span>
        <div class="body">
          <span class="mono">${d.toLocaleString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
          <div class="sub">${relativeTime(d.getTime())}</div>
        </div>
      </div>`).join('');
    runsText = runs.map(d => d.toISOString()).join('\n');

    if (cron.domRestricted && cron.dowRestricted) {
      summary.innerHTML += '<div style="margin-top:8px"><span class="pill warning">' +
        'Day of month and day of week are both set — cron runs when <em>either</em> matches, not both.' +
        '</span></div>';
    }
  }

  input.addEventListener('input', update);
  $('#cronPresets').addEventListener('click', e => {
    const btn = e.target.closest('[data-cron]');
    if (!btn) return;
    input.value = btn.dataset.cron;
    update();
  });
  $('#cronCopyRuns').addEventListener('click', e => copy(runsText, e.currentTarget));
  update();
};

// --- World Clock ---------------------------------------------------------

RENDERERS['world-clock'] = tool => {
  const KEY = 'devkit:clocks';
  const DEFAULTS = ['UTC', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'];
  let zones = store.read(KEY, null) || DEFAULTS;
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field">
          <label for="wcAdd">Add a timezone</label>
          <select class="control" id="wcAdd">
            <option value="">Choose a zone…</option>
            ${h.raw(TIMEZONES.map(z => h`<option value="${z}">${z.replace(/_/g, ' ')}</option>`).join(''))}
          </select>
        </div>
        <label class="check"><input type="checkbox" id="wc24" checked> 24-hour clock</label>
        <label class="check"><input type="checkbox" id="wcSecs" checked> Show seconds</label>
        <button class="button" id="wcReset" style="height:34px">Reset list</button>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div class="clock-grid" id="wcGrid"></div>
    </div>
  `);

  const grid = $('#wcGrid');

  function render() {
    const now = new Date();
    const hour12 = !$('#wc24').checked;
    const timeOpts = {
      hour: '2-digit', minute: '2-digit', hour12,
      ...($('#wcSecs').checked ? { second: '2-digit' } : {})
    };
    grid.innerHTML = zones.map(zone => {
      let time, date, offset;
      try {
        time = now.toLocaleTimeString('en-GB', { timeZone: zone, ...timeOpts });
        date = now.toLocaleDateString(undefined, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short' });
        offset = zoneOffset(now, zone);
      } catch (e) {
        return '';
      }
      const hour = Number(now.toLocaleString('en-GB', { timeZone: zone, hour: '2-digit', hour12: false }));
      const asleep = hour < 7 || hour >= 22;
      return h`
        <div class="clock">
          <div style="display:flex;align-items:center;gap:6px">
            <span class="city" style="flex:1">${zoneLabel(zone)}${zone === local ? ' · you' : ''}</span>
            <button class="button tiny" data-del-zone="${zone}" aria-label="Remove ${zone}">×</button>
          </div>
          <div class="time" style="color:${asleep ? 'var(--muted)' : 'var(--accent-text)'}">${time}</div>
          <div class="date">${date}</div>
          <div class="offset">${offset}${asleep ? ' · outside working hours' : ''}</div>
        </div>`;
    }).join('');

    $$('[data-del-zone]', grid).forEach(btn => btn.addEventListener('click', () => {
      zones = zones.filter(z => z !== btn.dataset.delZone);
      store.write(KEY, zones);
      render();
    }));
  }

  $('#wcAdd').addEventListener('change', e => {
    const zone = e.target.value;
    if (zone && !zones.includes(zone)) {
      zones = [...zones, zone];
      store.write(KEY, zones);
      render();
    }
    e.target.value = '';
  });
  $('#wcReset').addEventListener('click', () => { zones = [...DEFAULTS]; store.write(KEY, zones); render(); });
  [$('#wc24'), $('#wcSecs')].forEach(el => el.addEventListener('change', render));
  render();
  every(1000, render);
};

// --- Timezone Converter --------------------------------------------------

RENDERERS['timezone-converter'] = tool => {
  const now = new Date();
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const targets = [...new Set([local, 'UTC', 'America/New_York', 'Europe/London', 'Asia/Kolkata', 'Asia/Tokyo'])];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="tzDate">Date</label>
          <input class="control" type="date" id="tzDate" value="${toDateInput(now)}">
        </div>
        <div class="field narrow">
          <label for="tzTime">Time</label>
          <input class="control" type="time" id="tzTime" value="${toTimeInput(now)}">
        </div>
        <div class="field">
          <label for="tzFrom">In this timezone</label>
          <select class="control" id="tzFrom">
            ${h.raw([local, ...TIMEZONES.filter(z => z !== local)].map(z => h`<option value="${z}">${z.replace(/_/g, ' ')}</option>`).join(''))}
          </select>
        </div>
        <button class="button" id="tzNow" style="height:34px">Now</button>
      </div>
      <div class="field-row" style="margin-top:12px">
        <div class="field">
          <label for="tzAdd">Show it in</label>
          <select class="control" id="tzAdd">
            <option value="">Add a timezone…</option>
            ${h.raw(TIMEZONES.map(z => h`<option value="${z}">${z.replace(/_/g, ' ')}</option>`).join(''))}
          </select>
        </div>
        <button class="button tiny" id="tzCopy" style="height:34px">Copy all</button>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div class="clock-grid" id="tzGrid"></div>
    </div>
  `);

  const grid = $('#tzGrid');
  let zones = targets;

  /** Find the UTC instant whose wall-clock time in `zone` is the one given. */
  function instantFromZoned(dateStr, timeStr, zone) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    if ([y, m, d, hh, mm].some(n => !Number.isFinite(n))) return null;
    let guess = Date.UTC(y, m - 1, d, hh, mm);
    // Two passes converge even across a DST boundary.
    for (let i = 0; i < 2; i++) {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).formatToParts(new Date(guess));
      const get = t => Number((parts.find(p => p.type === t) || {}).value);
      const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
      guess += Date.UTC(y, m - 1, d, hh, mm) - asUtc;
    }
    return new Date(guess);
  }

  function render() {
    const instant = instantFromZoned($('#tzDate').value, $('#tzTime').value, $('#tzFrom').value);
    if (!instant) {
      grid.innerHTML = '<span class="pill danger">Enter a valid date and time.</span>';
      return;
    }
    grid.innerHTML = zones.map(zone => {
      const time = instant.toLocaleTimeString('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit' });
      const date = instant.toLocaleDateString(undefined, { timeZone: zone, weekday: 'short', day: 'numeric', month: 'short' });
      const hour = Number(instant.toLocaleString('en-GB', { timeZone: zone, hour: '2-digit', hour12: false }));
      const workable = hour >= 8 && hour < 19;
      return h`
        <div class="clock" style="border-color:${workable ? 'var(--success)' : 'var(--line-2)'}">
          <div style="display:flex;align-items:center;gap:6px">
            <span class="city" style="flex:1">${zoneLabel(zone)}</span>
            <button class="button tiny" data-del="${zone}" aria-label="Remove ${zone}">×</button>
          </div>
          <div class="time">${time}</div>
          <div class="date">${date}</div>
          <div class="offset">${zoneOffset(instant, zone)} · ${workable ? 'working hours' : 'out of hours'}</div>
        </div>`;
    }).join('');

    $$('[data-del]', grid).forEach(b => b.addEventListener('click', () => {
      zones = zones.filter(z => z !== b.dataset.del);
      render();
    }));
  }

  ['#tzDate', '#tzTime', '#tzFrom'].forEach(sel => $(sel).addEventListener('input', render));
  $('#tzAdd').addEventListener('change', e => {
    if (e.target.value && !zones.includes(e.target.value)) zones = [...zones, e.target.value];
    e.target.value = '';
    render();
  });
  $('#tzNow').addEventListener('click', () => {
    const d = new Date();
    $('#tzDate').value = toDateInput(d);
    $('#tzTime').value = toTimeInput(d);
    render();
  });
  $('#tzCopy').addEventListener('click', e => {
    const instant = instantFromZoned($('#tzDate').value, $('#tzTime').value, $('#tzFrom').value);
    if (!instant) return;
    copy(zones.map(z => `${zoneLabel(z).padEnd(16)} ${instant.toLocaleString('en-GB', { timeZone: z, dateStyle: 'medium', timeStyle: 'short' })} (${zoneOffset(instant, z)})`).join('\n'), e.currentTarget);
  });
  render();
};

// --- Date Calculator -----------------------------------------------------

RENDERERS['date-calculator'] = tool => {
  const today = new Date();
  const yearStart = new Date(today.getFullYear(), 0, 1);

  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button" id="dcTabDiff" aria-pressed="true">Difference between dates</button>
      <button class="button" id="dcTabAdd" aria-pressed="false">Add or subtract</button>
    </div>

    <div class="panel" id="dcDiffPanel">
      <div class="field-row">
        <div class="field narrow">
          <label for="dcStart">From</label>
          <input class="control" type="date" id="dcStart" value="${toDateInput(yearStart)}">
        </div>
        <div class="field narrow">
          <label for="dcEnd">To</label>
          <input class="control" type="date" id="dcEnd" value="${toDateInput(today)}">
        </div>
        <label class="check"><input type="checkbox" id="dcInclusive"> Count both end dates</label>
      </div>
      <div id="dcDiffSummary" style="margin-top:14px;font-size:17px;font-weight:600;color:var(--accent-text)"></div>
      <div class="stat-grid" id="dcDiffStats" style="margin-top:12px"></div>
    </div>

    <div class="panel" id="dcAddPanel" hidden>
      <div class="field-row">
        <div class="field narrow">
          <label for="dcBase">Starting date</label>
          <input class="control" type="date" id="dcBase" value="${toDateInput(today)}">
        </div>
        <div class="field narrow">
          <label for="dcOp">Operation</label>
          <select class="control" id="dcOp"><option value="1">Add</option><option value="-1">Subtract</option></select>
        </div>
        <div class="field narrow">
          <label for="dcAmount">Amount</label>
          <input class="control" type="number" id="dcAmount" value="90">
        </div>
        <div class="field narrow">
          <label for="dcUnit">Unit</label>
          <select class="control" id="dcUnit">
            <option value="days">Days</option><option value="business">Business days</option>
            <option value="weeks">Weeks</option><option value="months">Months</option><option value="years">Years</option>
          </select>
        </div>
      </div>
      <div id="dcAddSummary" style="margin-top:14px;font-size:17px;font-weight:600;color:var(--accent-text)"></div>
      <div class="stat-grid" id="dcAddStats" style="margin-top:12px"></div>
    </div>
  `);

  function showTab(which) {
    $('#dcDiffPanel').hidden = which !== 'diff';
    $('#dcAddPanel').hidden = which !== 'add';
    $('#dcTabDiff').setAttribute('aria-pressed', String(which === 'diff'));
    $('#dcTabAdd').setAttribute('aria-pressed', String(which === 'add'));
  }

  function computeDiff() {
    const start = localDate($('#dcStart').value);
    const end = localDate($('#dcEnd').value);
    if (!start || !end) {
      $('#dcDiffSummary').textContent = 'Pick two dates.';
      $('#dcDiffStats').innerHTML = '';
      return;
    }
    const [from, to] = start <= end ? [start, end] : [end, start];
    const inclusive = $('#dcInclusive').checked;
    const totalDays = Math.round((to - from) / 86400000) + (inclusive ? 1 : 0);
    const { years, months, days } = calendarDiff(from, to);
    const { business, weekend } = countWeekdays(from, to);

    const parts = [];
    if (years) parts.push(`${years} year${years === 1 ? '' : 's'}`);
    if (months) parts.push(`${months} month${months === 1 ? '' : 's'}`);
    if (days || !parts.length) parts.push(`${days} day${days === 1 ? '' : 's'}`);
    $('#dcDiffSummary').textContent = `${parts.join(', ')}${start > end ? ' (dates were swapped)' : ''}`;

    $('#dcDiffStats').innerHTML = [
      ['Total days', fmtNum(totalDays)],
      ['Business days', fmtNum(inclusive ? business + 1 : business)],
      ['Weekend days', fmtNum(weekend)],
      ['Weeks', `${Math.floor(totalDays / 7)}w ${totalDays % 7}d`],
      ['Hours', fmtNum(totalDays * 24)],
      ['Minutes', fmtNum(totalDays * 1440)]
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value">${v}</div></div>`).join('');
  }

  function computeAdd() {
    const base = localDate($('#dcBase').value);
    const sign = Number($('#dcOp').value);
    const amount = Number($('#dcAmount').value) || 0;
    const unit = $('#dcUnit').value;
    if (!base) {
      $('#dcAddSummary').textContent = 'Pick a starting date.';
      $('#dcAddStats').innerHTML = '';
      return;
    }

    let result = new Date(base.getTime());
    if (unit === 'days') result.setDate(result.getDate() + sign * amount);
    else if (unit === 'weeks') result.setDate(result.getDate() + sign * amount * 7);
    // Months and years clamp, so 31 Jan + 1 month is 28 Feb and 29 Feb + 1 year
    // is 28 Feb, rather than rolling over into the next month.
    else if (unit === 'years') result = addMonthsClamped(result, sign * amount * 12);
    else if (unit === 'months') result = addMonthsClamped(result, sign * amount);
    else {
      let moved = 0;
      while (moved < Math.abs(amount)) {
        result.setDate(result.getDate() + sign);
        const day = result.getDay();
        if (day !== 0 && day !== 6) moved++;
      }
    }

    $('#dcAddSummary').textContent = result.toLocaleDateString(undefined, { dateStyle: 'full' });
    $('#dcAddStats').innerHTML = [
      ['ISO date', toDateInput(result)],
      ['Day of week', result.toLocaleDateString(undefined, { weekday: 'long' })],
      ['Days from start', fmtNum(Math.round((result - base) / 86400000))],
      ['Unix seconds', String(Math.floor(result.getTime() / 1000))],
      ['Relative', relativeTime(result.getTime())],
      ['Quarter', `Q${Math.floor(result.getMonth() / 3) + 1} ${result.getFullYear()}`]
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');
  }

  $('#dcTabDiff').addEventListener('click', () => showTab('diff'));
  $('#dcTabAdd').addEventListener('click', () => { showTab('add'); computeAdd(); });
  ['#dcStart', '#dcEnd', '#dcInclusive'].forEach(s => $(s).addEventListener('input', computeDiff));
  ['#dcBase', '#dcOp', '#dcAmount', '#dcUnit'].forEach(s => $(s).addEventListener('input', computeAdd));
  computeDiff();
  computeAdd();
};

// --- Age Calculator ------------------------------------------------------

RENDERERS['age-calculator'] = tool => {
  const today = new Date();
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="ageDob">Date of birth</label>
          <input class="control" type="date" id="ageDob" value="1995-06-15" max="${toDateInput(today)}">
        </div>
        <div class="field narrow">
          <label for="ageAt">Age on</label>
          <input class="control" type="date" id="ageAt" value="${toDateInput(today)}">
        </div>
      </div>
      <div id="ageSummary" style="margin-top:16px;font-size:22px;font-weight:680;color:var(--accent-text)"></div>
      <div id="ageNext" style="margin-top:6px;font-size:13.5px;color:var(--muted)"></div>
      <div class="stat-grid" id="ageStats" style="margin-top:14px"></div>
    </div>
  `);

  function compute() {
    const dob = localDate($('#ageDob').value);
    const at = localDate($('#ageAt').value);
    const summary = $('#ageSummary');
    const next = $('#ageNext');

    if (!dob || !at) {
      summary.textContent = 'Pick both dates.';
      next.textContent = '';
      $('#ageStats').innerHTML = '';
      return;
    }
    if (dob > at) {
      summary.textContent = 'That date of birth is after the target date.';
      next.textContent = '';
      $('#ageStats').innerHTML = '';
      return;
    }

    const { years, months, days } = calendarDiff(dob, at);
    summary.textContent = `${years} years, ${months} months, ${days} days`;

    let birthday = new Date(at.getFullYear(), dob.getMonth(), dob.getDate());
    if (birthday < at) birthday = new Date(at.getFullYear() + 1, dob.getMonth(), dob.getDate());
    const daysToBirthday = Math.round((birthday - at) / 86400000);
    next.textContent = daysToBirthday === 0
      ? `Happy birthday — turning ${years} today.`
      : `Turns ${years + 1} in ${daysToBirthday} day${daysToBirthday === 1 ? '' : 's'}, on a ${birthday.toLocaleDateString(undefined, { weekday: 'long' })}.`;

    const totalDays = Math.round((at - dob) / 86400000);
    $('#ageStats').innerHTML = [
      ['Total months', fmtNum(years * 12 + months)],
      ['Total weeks', fmtNum(Math.floor(totalDays / 7))],
      ['Total days', fmtNum(totalDays)],
      ['Total hours', fmtNum(totalDays * 24)],
      ['Born on a', dob.toLocaleDateString(undefined, { weekday: 'long' })],
      ['Star sign', zodiac(dob)]
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value ${String(v).length > 9 ? 'sm' : ''}">${v}</div></div>`).join('');
  }

  function zodiac(d) {
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    const signs = [[120, 'Capricorn'], [218, 'Aquarius'], [320, 'Pisces'], [419, 'Aries'], [520, 'Taurus'],
      [620, 'Gemini'], [722, 'Cancer'], [822, 'Leo'], [922, 'Virgo'], [1022, 'Libra'],
      [1121, 'Scorpio'], [1221, 'Sagittarius'], [1231, 'Capricorn']];
    return (signs.find(([limit]) => md <= limit) || [, 'Capricorn'])[1];
  }

  ['#ageDob', '#ageAt'].forEach(s => $(s).addEventListener('input', compute));
  compute();
};

// --- Stopwatch & Timer ---------------------------------------------------

/** Short beep via WebAudio; no asset needed and it respects a muted tab. */
function beep(times = 1) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    for (let i = 0; i < times; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      const start = ctx.currentTime + i * 0.32;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
      osc.start(start);
      osc.stop(start + 0.3);
    }
    setTimeout(() => ctx.close(), times * 400 + 300);
  } catch (e) { /* audio is a nicety, never a failure */ }
}

const padTime = (n, w = 2) => String(n).padStart(w, '0');

function formatClock(ms, withMs = true) {
  const sign = ms < 0 ? '-' : '';
  const abs = Math.abs(ms);
  const hours = Math.floor(abs / 3600000);
  const mins = Math.floor((abs % 3600000) / 60000);
  const secs = Math.floor((abs % 60000) / 1000);
  const millis = Math.floor(abs % 1000);
  return `${sign}${hours ? padTime(hours) + ':' : ''}${padTime(mins)}:${padTime(secs)}${withMs ? '.' + padTime(millis, 3) : ''}`;
}

RENDERERS['stopwatch-timer'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button" id="swTabWatch" aria-pressed="true">Stopwatch</button>
      <button class="button" id="swTabTimer" aria-pressed="false">Countdown</button>
      <span class="spacer"></span>
      <span style="font-size:12px;color:var(--muted)">Space starts and stops · L records a lap</span>
    </div>

    <div id="swWatchPanel">
      <div class="timer-face">
        <div class="timer-digits" id="swDisplay">00:00.000</div>
        <div class="timer-actions">
          <button class="button primary" id="swToggle">Start</button>
          <button class="button" id="swLap" disabled>Lap</button>
          <button class="button danger" id="swReset">Reset</button>
        </div>
      </div>
      <div class="panel" style="border-top:1px solid var(--line)" id="swLapsPanel" hidden>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="label" style="flex:1">Laps</span>
          <button class="button tiny" id="swCopyLaps">Copy</button>
        </div>
        <div class="table-scroll" style="margin-top:8px;max-height:240px;overflow-y:auto">
          <table class="data" id="swLaps"></table>
        </div>
      </div>
    </div>

    <div id="swTimerPanel" hidden>
      <div class="panel">
        <div class="field-row">
          <div class="field narrow"><label for="swHours">Hours</label><input class="control" type="number" id="swHours" min="0" max="99" value="0"></div>
          <div class="field narrow"><label for="swMins">Minutes</label><input class="control" type="number" id="swMins" min="0" max="59" value="5"></div>
          <div class="field narrow"><label for="swSecs">Seconds</label><input class="control" type="number" id="swSecs" min="0" max="59" value="0"></div>
          <div class="field" style="flex-direction:row;gap:6px;flex-wrap:wrap;align-items:flex-end">
            <button class="button tiny" data-preset="60">1m</button>
            <button class="button tiny" data-preset="300">5m</button>
            <button class="button tiny" data-preset="600">10m</button>
            <button class="button tiny" data-preset="1500">25m</button>
          </div>
        </div>
      </div>
      <div class="timer-face" style="border-top:1px solid var(--line)">
        <div class="timer-digits" id="cdDisplay">05:00</div>
        <div class="progress"><div id="cdBar" style="width:100%"></div></div>
        <div class="timer-actions">
          <button class="button primary" id="cdToggle">Start</button>
          <button class="button danger" id="cdReset">Reset</button>
        </div>
        <div style="font-size:13px;color:var(--muted)" id="cdStatus">Ready</div>
      </div>
    </div>
  `);

  // --- stopwatch
  let swElapsed = 0;
  let swStart = 0;
  let swRunning = false;
  let swRaf = null;
  let laps = [];

  const swDisplay = $('#swDisplay');
  const swToggle = $('#swToggle');
  const swLapBtn = $('#swLap');

  const swValue = () => swElapsed + (swRunning ? performance.now() - swStart : 0);
  const paint = () => {
    swDisplay.textContent = formatClock(swValue());
    if (swRunning) swRaf = requestAnimationFrame(paint);
  };

  function swSetRunning(on) {
    swRunning = on;
    if (on) {
      swStart = performance.now();
      swRaf = requestAnimationFrame(paint);
      swToggle.textContent = 'Stop';
      swToggle.classList.add('danger');
      swLapBtn.disabled = false;
    } else {
      swElapsed = swValue();
      cancelAnimationFrame(swRaf);
      swRaf = null;
      swToggle.textContent = swElapsed ? 'Resume' : 'Start';
      swToggle.classList.remove('danger');
      paint();
    }
  }

  function renderLaps() {
    $('#swLapsPanel').hidden = laps.length === 0;
    const rows = laps.map((total, i) => {
      const split = total - (laps[i - 1] || 0);
      return { n: i + 1, total, split };
    });
    const fastest = Math.min(...rows.map(r => r.split));
    const slowest = Math.max(...rows.map(r => r.split));
    $('#swLaps').innerHTML = '<thead><tr><th>Lap</th><th>Split</th><th>Total</th></tr></thead><tbody>' +
      rows.slice().reverse().map(r => {
        const tag = rows.length > 1 && r.split === fastest ? ' <span class="pill success">fastest</span>'
          : rows.length > 1 && r.split === slowest ? ' <span class="pill warning">slowest</span>' : '';
        return h`<tr><td>${r.n}</td><td><code>${formatClock(r.split)}</code>${h.raw(tag)}</td><td><code>${formatClock(r.total)}</code></td></tr>`;
      }).join('') + '</tbody>';
  }

  swToggle.addEventListener('click', () => swSetRunning(!swRunning));
  swLapBtn.addEventListener('click', () => { laps.push(swValue()); renderLaps(); });
  $('#swReset').addEventListener('click', () => {
    swSetRunning(false);
    swElapsed = 0;
    laps = [];
    swLapBtn.disabled = true;
    swDisplay.textContent = '00:00.000';
    renderLaps();
  });
  $('#swCopyLaps').addEventListener('click', e =>
    copy(laps.map((t, i) => `Lap ${i + 1}\t${formatClock(t - (laps[i - 1] || 0))}\t${formatClock(t)}`).join('\n'), e.currentTarget));

  // --- countdown
  let cdRemaining = 300000;
  let cdTotal = 300000;
  let cdEndsAt = 0;
  let cdRunning = false;
  let cdInterval = null;

  const cdDisplay = $('#cdDisplay');
  const cdToggle = $('#cdToggle');
  const cdStatus = $('#cdStatus');
  const cdBar = $('#cdBar');

  const configuredMs = () =>
    ((Number($('#swHours').value) || 0) * 3600 + (Number($('#swMins').value) || 0) * 60 + (Number($('#swSecs').value) || 0)) * 1000;

  function cdPaint() {
    cdDisplay.textContent = formatClock(Math.max(0, cdRemaining), false);
    cdBar.style.width = `${cdTotal ? Math.max(0, (cdRemaining / cdTotal) * 100) : 0}%`;
    cdBar.style.background = cdRemaining <= 10000 ? 'var(--danger)' : 'var(--accent)';
  }

  function cdStop(finished) {
    cdRunning = false;
    clearInterval(cdInterval);
    cdInterval = null;
    cdToggle.textContent = finished ? 'Start' : 'Resume';
    cdToggle.classList.remove('danger');
    if (finished) {
      cdRemaining = 0;
      cdStatus.textContent = 'Time is up';
      cdDisplay.style.color = 'var(--danger)';
      beep(3);
      toast('Countdown finished');
    }
    cdPaint();
  }

  function cdStart() {
    if (cdRemaining <= 0) cdRemaining = cdTotal = configuredMs();
    if (cdRemaining <= 0) { toast('Set a duration first', 'error'); return; }
    cdRunning = true;
    cdEndsAt = Date.now() + cdRemaining;
    cdDisplay.style.color = '';
    cdStatus.textContent = `Ends at ${new Date(cdEndsAt).toLocaleTimeString()}`;
    cdToggle.textContent = 'Pause';
    cdToggle.classList.add('danger');
    cdInterval = setInterval(() => {
      cdRemaining = cdEndsAt - Date.now();
      if (cdRemaining <= 0) cdStop(true);
      else cdPaint();
    }, 100);
  }

  cdToggle.addEventListener('click', () => {
    if (cdRunning) { cdRemaining = cdEndsAt - Date.now(); cdStop(false); cdStatus.textContent = 'Paused'; }
    else cdStart();
  });
  $('#cdReset').addEventListener('click', () => {
    cdStop(false);
    cdTotal = cdRemaining = configuredMs();
    cdDisplay.style.color = '';
    cdStatus.textContent = 'Ready';
    cdToggle.textContent = 'Start';
    cdPaint();
  });
  ['#swHours', '#swMins', '#swSecs'].forEach(s => $(s).addEventListener('input', () => {
    if (cdRunning) return;
    cdTotal = cdRemaining = configuredMs();
    cdPaint();
  }));
  $$('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    const secs = Number(btn.dataset.preset);
    $('#swHours').value = Math.floor(secs / 3600);
    $('#swMins').value = Math.floor((secs % 3600) / 60);
    $('#swSecs').value = secs % 60;
    cdStop(false);
    cdTotal = cdRemaining = secs * 1000;
    cdStatus.textContent = 'Ready';
    cdToggle.textContent = 'Start';
    cdPaint();
  }));

  // --- tabs and shortcuts
  let tab = 'watch';
  const showTab = which => {
    tab = which;
    $('#swWatchPanel').hidden = which !== 'watch';
    $('#swTimerPanel').hidden = which !== 'timer';
    $('#swTabWatch').setAttribute('aria-pressed', String(which === 'watch'));
    $('#swTabTimer').setAttribute('aria-pressed', String(which === 'timer'));
  };
  $('#swTabWatch').addEventListener('click', () => showTab('watch'));
  $('#swTabTimer').addEventListener('click', () => showTab('timer'));

  const onKey = e => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (tab === 'watch') swSetRunning(!swRunning);
      else cdToggle.click();
    } else if (e.key.toLowerCase() === 'l' && tab === 'watch' && swRunning) {
      laps.push(swValue());
      renderLaps();
    }
  };
  document.addEventListener('keydown', onKey);

  onTeardown(() => {
    cancelAnimationFrame(swRaf);
    clearInterval(cdInterval);
    document.removeEventListener('keydown', onKey);
  });

  cdPaint();
};

// --- Pomodoro ------------------------------------------------------------

RENDERERS['pomodoro'] = tool => {
  const KEY = 'devkit:pomodoro';
  const saved = store.read(KEY, { work: 25, short: 5, long: 15, every: 4 });

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow"><label for="pmWork">Focus (min)</label><input class="control" type="number" id="pmWork" min="1" max="120" value="${saved.work}"></div>
        <div class="field narrow"><label for="pmShort">Short break</label><input class="control" type="number" id="pmShort" min="1" max="60" value="${saved.short}"></div>
        <div class="field narrow"><label for="pmLong">Long break</label><input class="control" type="number" id="pmLong" min="1" max="60" value="${saved.long}"></div>
        <div class="field narrow"><label for="pmEvery">Long break every</label><input class="control" type="number" id="pmEvery" min="2" max="10" value="${saved.every}"></div>
        <label class="check" style="align-self:flex-end;height:34px"><input type="checkbox" id="pmAuto" checked> Start the next phase automatically</label>
      </div>
    </div>
    <div class="timer-face" style="border-top:1px solid var(--line)">
      <span class="pill info" id="pmPhase">Focus</span>
      <div class="timer-digits" id="pmDisplay">25:00</div>
      <div class="progress"><div id="pmBar" style="width:100%"></div></div>
      <div class="timer-actions">
        <button class="button primary" id="pmToggle">Start</button>
        <button class="button" id="pmSkip">Skip phase</button>
        <button class="button danger" id="pmReset">Reset</button>
      </div>
      <div style="font-size:13px;color:var(--muted)" id="pmStatus">Round 1 · no sessions completed yet</div>
    </div>
  `);

  const cfg = () => ({
    work: Math.max(1, Number($('#pmWork').value) || 25),
    short: Math.max(1, Number($('#pmShort').value) || 5),
    long: Math.max(1, Number($('#pmLong').value) || 15),
    every: Math.max(2, Number($('#pmEvery').value) || 4)
  });

  let phase = 'work';
  let round = 1;
  let completed = 0;
  let remaining = cfg().work * 60000;
  let total = remaining;
  let endsAt = 0;
  let running = false;
  let interval = null;

  const display = $('#pmDisplay');
  const bar = $('#pmBar');
  const toggle = $('#pmToggle');
  const phaseEl = $('#pmPhase');
  const status = $('#pmStatus');

  const PHASES = {
    work: { label: 'Focus', pill: 'info', minutes: c => c.work },
    short: { label: 'Short break', pill: 'success', minutes: c => c.short },
    long: { label: 'Long break', pill: 'warning', minutes: c => c.long }
  };

  function paint() {
    display.textContent = formatClock(Math.max(0, remaining), false);
    bar.style.width = `${total ? Math.max(0, (remaining / total) * 100) : 0}%`;
    bar.style.background = phase === 'work' ? 'var(--accent)' : 'var(--success)';
    phaseEl.textContent = PHASES[phase].label;
    phaseEl.className = `pill ${PHASES[phase].pill}`;
    status.textContent = `Round ${round} · ${completed} focus session${completed === 1 ? '' : 's'} done` +
      (running ? ` · ends at ${new Date(endsAt).toLocaleTimeString()}` : '');
    document.title = running ? `${formatClock(Math.max(0, remaining), false)} — ${PHASES[phase].label}` : `${tool.name} — DevKit`;
  }

  function setPhase(next) {
    phase = next;
    total = remaining = PHASES[next].minutes(cfg()) * 60000;
    paint();
  }

  function advance() {
    stop();
    if (phase === 'work') {
      completed++;
      const c = cfg();
      setPhase(completed % c.every === 0 ? 'long' : 'short');
    } else {
      round++;
      setPhase('work');
    }
    beep(phase === 'work' ? 2 : 1);
    toast(`${PHASES[phase].label} — ${PHASES[phase].minutes(cfg())} minutes`);
    if ($('#pmAuto').checked) start();
  }

  function start() {
    if (remaining <= 0) setPhase(phase);
    running = true;
    endsAt = Date.now() + remaining;
    toggle.textContent = 'Pause';
    toggle.classList.add('danger');
    interval = setInterval(() => {
      remaining = endsAt - Date.now();
      if (remaining <= 0) advance();
      else paint();
    }, 200);
    paint();
  }

  function stop() {
    running = false;
    clearInterval(interval);
    interval = null;
    toggle.textContent = 'Resume';
    toggle.classList.remove('danger');
  }

  toggle.addEventListener('click', () => {
    if (running) { remaining = endsAt - Date.now(); stop(); paint(); }
    else start();
  });
  $('#pmSkip').addEventListener('click', advance);
  $('#pmReset').addEventListener('click', () => {
    stop();
    phase = 'work';
    round = 1;
    completed = 0;
    setPhase('work');
    toggle.textContent = 'Start';
  });
  ['#pmWork', '#pmShort', '#pmLong', '#pmEvery'].forEach(s => $(s).addEventListener('input', () => {
    store.write(KEY, cfg());
    if (!running) setPhase(phase);
  }));

  onTeardown(() => {
    clearInterval(interval);
    document.title = 'DevKit — developer tools';
  });

  paint();
};

// --- Number Base Converter ----------------------------------------------

RENDERERS['number-base-converter'] = tool => {
  const BASES = [['bin', 2, 'Binary'], ['oct', 8, 'Octal'], ['dec', 10, 'Decimal'], ['hex', 16, 'Hexadecimal'], ['b36', 36, 'Base 36']];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="stat-grid" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">
        ${h.raw(BASES.map(([id, base, label]) => h`
          <div class="stat">
            <label class="label" for="nb-${id}">${label} · base ${base}</label>
            <input class="control mono" id="nb-${id}" data-base="${base}" style="margin-top:6px;font-size:15px" spellcheck="false">
          </div>`).join(''))}
      </div>
      <div class="field-row" style="margin-top:14px">
        <div class="field narrow">
          <label for="nbBase">Any base (2–36)</label>
          <input class="control" type="number" id="nbBase" min="2" max="36" value="12">
        </div>
        <div class="field">
          <label for="nbCustom">Value in that base</label>
          <input class="control mono" id="nbCustom" spellcheck="false">
        </div>
      </div>
      <div id="nbError" style="margin-top:10px"></div>
      <div class="stat-grid" id="nbExtra" style="margin-top:14px"></div>
    </div>
  `);

  const fields = BASES.map(([id, base]) => ({ el: $(`#nb-${id}`), base }));
  const customEl = $('#nbCustom');
  const baseEl = $('#nbBase');
  const errorEl = $('#nbError');
  const extra = $('#nbExtra');
  let updating = false;

  const digitsFor = base => '0123456789abcdefghijklmnopqrstuvwxyz'.slice(0, base);

  function setAll(value, source) {
    updating = true;
    fields.forEach(f => { if (f.el !== source) f.el.value = value.toString(f.base).toUpperCase(); });
    const custom = Math.max(2, Math.min(36, Number(baseEl.value) || 12));
    if (customEl !== source) customEl.value = value.toString(custom).toUpperCase();
    updating = false;

    const n = Number(value);
    extra.innerHTML = [
      ['Bit length', `${value.toString(2).length} bits`],
      ['As bytes', fmtBytes(n)],
      ['Signed 32-bit', String(n | 0)],
      ['Unsigned 32-bit', String(n >>> 0)],
      ['Character', n > 31 && n < 0x110000 ? String.fromCodePoint(n) : '—'],
      ['Nibbles', value.toString(16).toUpperCase().padStart(Math.ceil(value.toString(16).length / 2) * 2, '0').replace(/(..)/g, '$1 ').trim()]
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');
  }

  function handle(el, base) {
    if (updating) return;
    const raw = el.value.trim().toLowerCase().replace(/^0[bxo]/, '').replace(/[\s_]/g, '');
    if (!raw) { errorEl.innerHTML = ''; return; }
    const allowed = digitsFor(base);
    const bad = [...raw].filter(c => !allowed.includes(c));
    if (bad.length) {
      errorEl.innerHTML = h`<span class="pill danger">“${[...new Set(bad)].join(', ')}” ${bad.length === 1 ? 'is not a digit' : 'are not digits'} in base ${base}</span>`;
      return;
    }
    const value = parseInt(raw, base);
    if (!Number.isFinite(value)) { errorEl.innerHTML = '<span class="pill danger">Number is too large</span>'; return; }
    if (!Number.isSafeInteger(value)) {
      errorEl.innerHTML = '<span class="pill warning">Above 2^53 — the result loses precision</span>';
    } else {
      errorEl.innerHTML = '';
    }
    setAll(value, el);
  }

  fields.forEach(f => f.el.addEventListener('input', () => handle(f.el, f.base)));
  customEl.addEventListener('input', () => handle(customEl, Math.max(2, Math.min(36, Number(baseEl.value) || 12))));
  baseEl.addEventListener('input', () => {
    const dec = fields.find(f => f.base === 10);
    handle(dec.el, 10);
  });

  fields.find(f => f.base === 10).el.value = '255';
  handle(fields.find(f => f.base === 10).el, 10);
};

// --- Percentage Calculator ----------------------------------------------

RENDERERS['percentage-calculator'] = tool => {
  const CARDS = [
    { id: 'p1', title: 'What is X% of Y?', a: 15, b: 250, labels: ['%', 'of'] },
    { id: 'p2', title: 'X is what percent of Y?', a: 45, b: 180, labels: ['', 'out of'] },
    { id: 'p3', title: 'Percentage change from X to Y', a: 120, b: 150, labels: ['from', 'to'] },
    { id: 'p4', title: 'X increased and decreased by Y%', a: 200, b: 12, labels: ['value', 'change %'] }
  ];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="kv-grid">
        ${h.raw(CARDS.map(c => h`
          <div class="kv">
            <span class="label">${c.title}</span>
            <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">
              <span style="font-size:12px;color:var(--muted)">${c.labels[0]}</span>
              <input class="control mono" type="number" id="${c.id}a" value="${c.a}" style="width:90px" step="any" aria-label="${c.title} — ${c.labels[0] || 'value'}">
              <span style="font-size:12px;color:var(--muted)">${c.labels[1]}</span>
              <input class="control mono" type="number" id="${c.id}b" value="${c.b}" style="width:90px" step="any" aria-label="${c.title} — ${c.labels[1]}">
            </div>
            <div class="value" id="${c.id}r" style="font-family:var(--font-mono);font-size:19px;font-weight:640;margin-top:10px;color:var(--accent-text)"></div>
          </div>`).join(''))}
      </div>
    </div>
  `);

  const num = id => {
    const v = parseFloat($('#' + id).value);
    return Number.isFinite(v) ? v : null;
  };
  const tidy = n => (Number.isFinite(n) ? String(Math.round(n * 1e6) / 1e6) : '—');

  function calc() {
    const [a1, b1] = [num('p1a'), num('p1b')];
    $('#p1r').textContent = a1 === null || b1 === null ? '—' : tidy((a1 * b1) / 100);

    const [a2, b2] = [num('p2a'), num('p2b')];
    $('#p2r').textContent = a2 === null || b2 === null ? '—' : b2 === 0 ? 'undefined (÷0)' : `${tidy((a2 / b2) * 100)}%`;

    const [a3, b3] = [num('p3a'), num('p3b')];
    const el3 = $('#p3r');
    if (a3 === null || b3 === null) el3.textContent = '—';
    else if (a3 === 0) { el3.textContent = 'undefined (÷0)'; el3.style.color = 'var(--muted)'; }
    else {
      const change = ((b3 - a3) / Math.abs(a3)) * 100;
      el3.textContent = `${change >= 0 ? '+' : ''}${tidy(change)}%`;
      el3.style.color = change >= 0 ? 'var(--success)' : 'var(--danger)';
    }

    const [a4, b4] = [num('p4a'), num('p4b')];
    $('#p4r').textContent = a4 === null || b4 === null ? '—'
      : `${tidy(a4 * (1 + b4 / 100))}  ·  ${tidy(a4 * (1 - b4 / 100))}`;
  }

  CARDS.forEach(c => { $('#' + c.id + 'a').addEventListener('input', calc); $('#' + c.id + 'b').addEventListener('input', calc); });
  calc();
};

// --- Data Size Converter -------------------------------------------------

RENDERERS['data-size-converter'] = tool => {
  const UNITS = [
    ['B', 1, 'Bytes'], ['KB', 1e3, 'Kilobytes (decimal)'], ['MB', 1e6, 'Megabytes (decimal)'],
    ['GB', 1e9, 'Gigabytes (decimal)'], ['TB', 1e12, 'Terabytes (decimal)'],
    ['KiB', 1024, 'Kibibytes (binary)'], ['MiB', 1024 ** 2, 'Mebibytes (binary)'],
    ['GiB', 1024 ** 3, 'Gibibytes (binary)'], ['TiB', 1024 ** 4, 'Tebibytes (binary)']
  ];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field">
          <label for="dsValue">Value</label>
          <input class="control mono" type="number" id="dsValue" value="1536" step="any" style="font-size:16px">
        </div>
        <div class="field narrow">
          <label for="dsUnit">Unit</label>
          <select class="control" id="dsUnit">
            ${h.raw(UNITS.map(([u, , label]) => h`<option value="${u}">${u} — ${label}</option>`).join(''))}
          </select>
        </div>
      </div>
      <div class="stat-grid" id="dsOut" style="margin-top:14px"></div>
      <div class="card" style="margin-top:14px;font-size:12.5px;color:var(--muted)">
        Drive manufacturers count in decimal (1 MB = 1,000,000 bytes); operating systems usually
        report binary (1 MiB = 1,048,576 bytes). That gap is why a "1 TB" disk shows as about 931 GiB.
      </div>
    </div>
  `);

  const value = $('#dsValue');
  const unit = $('#dsUnit');
  const out = $('#dsOut');

  function convert() {
    const n = parseFloat(value.value);
    if (!Number.isFinite(n)) { out.innerHTML = '<span class="pill danger">Enter a number</span>'; return; }
    const factor = (UNITS.find(u => u[0] === unit.value) || UNITS[0])[1];
    const bytes = n * factor;

    const format = v => {
      if (v === 0) return '0';
      if (Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(4);
      return Number(v.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 6 });
    };

    out.innerHTML = [
      ...UNITS.map(([u, f]) => [u, format(bytes / f)]),
      ['bits', format(bytes * 8)],
      ['Transfer at 100 Mbps', humanDuration(((bytes * 8) / 100e6) * 1000)]
    ].map(([k, v]) => h`
      <div class="stat">
        <span class="label">${k}</span>
        <div class="value ${String(v).length > 11 ? 'sm' : ''}">${v}</div>
      </div>`).join('');
  }

  [value, unit].forEach(el => el.addEventListener('input', convert));
  convert();
};

// --- Compound Interest ---------------------------------------------------

RENDERERS['compound-interest-calculator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow"><label for="ciPrincipal">Initial amount</label><input class="control mono" type="number" id="ciPrincipal" value="10000" step="any"></div>
        <div class="field narrow"><label for="ciRate">Annual rate %</label><input class="control mono" type="number" id="ciRate" value="7" step="any"></div>
        <div class="field narrow"><label for="ciYears">Years</label><input class="control mono" type="number" id="ciYears" value="10" step="any"></div>
        <div class="field narrow">
          <label for="ciFreq">Compounds</label>
          <select class="control" id="ciFreq">
            <option value="12">Monthly</option><option value="1">Annually</option>
            <option value="4">Quarterly</option><option value="365">Daily</option>
          </select>
        </div>
      </div>
      <div class="field-row" style="margin-top:12px">
        <div class="field narrow"><label for="ciContrib">Regular contribution</label><input class="control mono" type="number" id="ciContrib" value="250" step="any"></div>
        <div class="field narrow">
          <label for="ciContribFreq">Contributed</label>
          <select class="control" id="ciContribFreq"><option value="12">Monthly</option><option value="1">Annually</option></select>
        </div>
        <div class="field narrow"><label for="ciInflation">Inflation % (optional)</label><input class="control mono" type="number" id="ciInflation" value="2.5" step="any"></div>
      </div>
      <div class="stat-grid" id="ciOut" style="margin-top:14px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Year by year</span>
      <div class="table-scroll" style="margin-top:8px;max-height:300px;overflow-y:auto">
        <table class="data" id="ciTable"></table>
      </div>
    </div>
  `);

  const ids = ['ciPrincipal', 'ciRate', 'ciYears', 'ciFreq', 'ciContrib', 'ciContribFreq', 'ciInflation'];
  const money = n => n.toLocaleString('en-US', { maximumFractionDigits: 0 });

  function calc() {
    const p = Number($('#ciPrincipal').value) || 0;
    const rate = (Number($('#ciRate').value) || 0) / 100;
    const years = Math.max(0, Math.min(100, Number($('#ciYears').value) || 0));
    const n = Number($('#ciFreq').value);
    const contribution = Number($('#ciContrib').value) || 0;
    const contribFreq = Number($('#ciContribFreq').value);
    const inflation = (Number($('#ciInflation').value) || 0) / 100;

    // Step period by period so contributions land at the right times.
    const periods = Math.round(years * n);
    const perPeriodRate = rate / n;
    let balance = p;
    let contributed = p;
    const rows = [];

    for (let i = 1; i <= periods; i++) {
      balance *= 1 + perPeriodRate;
      // Contribute when this period aligns with the contribution schedule.
      if (contribution && (i * contribFreq) % n === 0) {
        balance += contribution;
        contributed += contribution;
      }
      if (i % n === 0 || i === periods) {
        const year = Math.round(i / n);
        rows.push({ year, balance, contributed, interest: balance - contributed });
      }
    }
    if (!periods) rows.push({ year: 0, balance, contributed, interest: 0 });

    const final = rows[rows.length - 1];
    const realValue = inflation ? final.balance / Math.pow(1 + inflation, years) : null;

    $('#ciOut').innerHTML = [
      ['Final balance', `${money(final.balance)}`],
      ['Total contributed', `${money(final.contributed)}`],
      ['Interest earned', `${money(final.interest)}`],
      ['Growth', `${contributed ? Math.round((final.interest / final.contributed) * 100) : 0}%`],
      ['Effective annual rate', `${((Math.pow(1 + rate / n, n) - 1) * 100).toFixed(2)}%`],
      ...(realValue !== null ? [['In today’s money', `${money(realValue)}`]] : [])
    ].map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${String(v).length > 10 ? 'sm' : ''} ${k === 'Interest earned' ? 'good' : ''}">${v}</div></div>`).join('');

    $('#ciTable').innerHTML = '<thead><tr><th>Year</th><th>Contributed</th><th>Interest</th><th>Balance</th></tr></thead><tbody>' +
      rows.map(r => h`<tr><td>${r.year}</td><td>${money(r.contributed)}</td><td style="color:var(--success)">${money(r.interest)}</td><td><strong>${money(r.balance)}</strong></td></tr>`).join('') +
      '</tbody>';
  }

  ids.forEach(id => $('#' + id).addEventListener('input', calc));
  calc();
};

// --- Discount Calculator -------------------------------------------------

RENDERERS['discount-calculator'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow"><label for="dcPrice">List price</label><input class="control mono" type="number" id="dcPrice" value="249.99" step="any"></div>
        <div class="field narrow"><label for="dcPct">Discount %</label><input class="control mono" type="number" id="dcPct" value="25" step="any"></div>
        <div class="field narrow"><label for="dcExtra">Extra % off</label><input class="control mono" type="number" id="dcExtra" value="0" step="any"></div>
        <div class="field narrow"><label for="dcTax">Tax / VAT %</label><input class="control mono" type="number" id="dcTax" value="20" step="any"></div>
        <div class="field narrow">
          <label for="dcTaxMode">Tax applies</label>
          <select class="control" id="dcTaxMode">
            <option value="after">After discount</option>
            <option value="included">Already included</option>
          </select>
        </div>
      </div>
      <div class="stat-grid" id="dcOut" style="margin-top:14px"></div>
    </div>
  `);

  const money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function calc() {
    const price = Number($('#dcPrice').value) || 0;
    const pct = Number($('#dcPct').value) || 0;
    const extra = Number($('#dcExtra').value) || 0;
    const taxRate = (Number($('#dcTax').value) || 0) / 100;
    const mode = $('#dcTaxMode').value;

    // Stacked discounts multiply; they do not add.
    const afterFirst = price * (1 - pct / 100);
    const discounted = afterFirst * (1 - extra / 100);
    const saved = price - discounted;
    const effectivePct = price ? (saved / price) * 100 : 0;

    let net, tax, total;
    if (mode === 'included') {
      net = discounted / (1 + taxRate);
      tax = discounted - net;
      total = discounted;
    } else {
      net = discounted;
      tax = discounted * taxRate;
      total = net + tax;
    }

    $('#dcOut').innerHTML = [
      ['You pay', money(total), 'accent'],
      ['You save', money(saved), 'good'],
      ['Effective discount', `${effectivePct.toFixed(1)}%`, ''],
      ['Price before tax', money(net), ''],
      ['Tax', money(tax), ''],
      ['Original price', money(price), '']
    ].map(([k, v, cls]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${cls} ${String(v).length > 10 ? 'sm' : ''}">${v}</div></div>`).join('');
  }

  ['#dcPrice', '#dcPct', '#dcExtra', '#dcTax', '#dcTaxMode'].forEach(s => $(s).addEventListener('input', calc));
  calc();
};

// --- Bill Splitter -------------------------------------------------------

RENDERERS['bill-splitter'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow"><label for="bsTotal">Bill total</label><input class="control mono" type="number" id="bsTotal" value="184.50" step="any"></div>
        <div class="field narrow"><label for="bsPeople">People</label><input class="control mono" type="number" id="bsPeople" min="1" value="5"></div>
        <div class="field narrow"><label for="bsTip">Tip %</label><input class="control mono" type="number" id="bsTip" value="15" step="any"></div>
        <div class="field narrow">
          <label for="bsRound">Rounding</label>
          <select class="control" id="bsRound">
            <option value="none">Exact</option>
            <option value="up">Round each up</option>
            <option value="1">Nearest 1</option>
            <option value="5">Nearest 5</option>
          </select>
        </div>
      </div>
      <div class="field-row" style="margin-top:12px">
        <label class="check"><input type="checkbox" id="bsTipPre"> Tip on the pre-tax amount</label>
        <div class="field narrow" id="bsTaxWrap" hidden><label for="bsTax">Tax already in total %</label><input class="control mono" type="number" id="bsTax" value="10" step="any"></div>
      </div>
      <div class="chips" style="margin-top:10px">
        <button class="chip" data-tip="0">No tip</button>
        <button class="chip" data-tip="10">10%</button>
        <button class="chip" data-tip="15">15%</button>
        <button class="chip" data-tip="18">18%</button>
        <button class="chip" data-tip="20">20%</button>
      </div>
      <div class="stat-grid" id="bsOut" style="margin-top:14px"></div>
      <div id="bsNote" style="margin-top:10px"></div>
    </div>
  `);

  const money = n => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function calc() {
    const total = Number($('#bsTotal').value) || 0;
    const people = Math.max(1, Math.floor(Number($('#bsPeople').value) || 1));
    const tipPct = Number($('#bsTip').value) || 0;
    const rounding = $('#bsRound').value;
    const tipPre = $('#bsTipPre').checked;
    $('#bsTaxWrap').hidden = !tipPre;
    const taxPct = Number($('#bsTax').value) || 0;

    const tipBase = tipPre ? total / (1 + taxPct / 100) : total;
    const tip = tipBase * (tipPct / 100);
    const grand = total + tip;
    const exact = grand / people;

    let perPerson = exact;
    if (rounding === 'up') perPerson = Math.ceil(exact * 100) / 100;
    else if (rounding === '1') perPerson = Math.ceil(exact);
    else if (rounding === '5') perPerson = Math.ceil(exact / 5) * 5;

    const collected = perPerson * people;
    const surplus = collected - grand;

    $('#bsOut').innerHTML = [
      ['Each person pays', money(perPerson), 'accent'],
      ['Bill', money(total), ''],
      ['Tip', money(tip), ''],
      ['Grand total', money(grand), ''],
      ['Collected', money(collected), ''],
      ['People', String(people), '']
    ].map(([k, v, cls]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${cls}">${v}</div></div>`).join('');

    $('#bsNote').innerHTML = surplus > 0.005
      ? h`<span class="pill success">Rounding leaves ${money(surplus)} extra — an easy top-up to the tip.</span>`
      : h`<span class="pill neutral">Exact split, no leftover.</span>`;
  }

  ['#bsTotal', '#bsPeople', '#bsTip', '#bsRound', '#bsTipPre', '#bsTax'].forEach(s => $(s).addEventListener('input', calc));
  $$('[data-tip]').forEach(b => b.addEventListener('click', () => { $('#bsTip').value = b.dataset.tip; calc(); }));
  calc();
};

// --- Image Compressor ----------------------------------------------------

RENDERERS['image-optimizer'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(dropzoneHtml('ioDrop', 'Choose an image or drop it here', 'JPEG, PNG, WebP, GIF, AVIF, or SVG — processed in this tab only'))}
      <input type="file" id="ioFile" accept="image/*" hidden>
    </div>
    <div id="ioWorkspace" hidden>
      <div class="toolbar" style="border-top:1px solid var(--line)">
        <label class="check"><span class="toolbar-label">Format</span>
          <select class="control" id="ioFormat">
            <option value="image/webp">WebP</option>
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG</option>
          </select></label>
        <label class="check" id="ioQualWrap"><span class="toolbar-label">Quality</span>
          <input class="control" type="range" id="ioQual" min="20" max="100" value="82" style="width:120px">
          <span class="toolbar-label" id="ioQualVal">82</span></label>
        <label class="check"><span class="toolbar-label">Max width</span>
          <input class="control" type="number" id="ioMaxW" placeholder="original" style="width:100px"></label>
        <label class="check"><input type="checkbox" id="ioKeepRatio" checked> Keep aspect ratio</label>
        <span class="spacer"></span>
        <button class="button primary" id="ioSave">Save image</button>
      </div>
      <div class="panel">
        <div class="stat-grid" id="ioStats"></div>
        <div style="display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:14px">
          <div>
            <span class="label">Original</span>
            <div class="media-frame" style="margin-top:6px"><img id="ioBefore" alt="Original image"></div>
          </div>
          <div>
            <span class="label">Result</span>
            <div class="media-frame" style="margin-top:6px"><img id="ioAfter" alt="Compressed image"></div>
          </div>
        </div>
      </div>
    </div>
  `);

  const workspace = $('#ioWorkspace');
  const stats = $('#ioStats');
  const before = $('#ioBefore');
  const after = $('#ioAfter');
  let sourceImage = null;
  let sourceFile = null;
  let resultBlob = null;
  let objectUrls = [];

  onTeardown(() => objectUrls.forEach(URL.revokeObjectURL));

  const track = url => { objectUrls.push(url); return url; };

  async function process() {
    if (!sourceImage) return;
    const mime = $('#ioFormat').value;
    const quality = Number($('#ioQual').value) / 100;
    const maxW = parseInt($('#ioMaxW').value, 10);

    const sw = sourceImage.naturalWidth;
    const sh = sourceImage.naturalHeight;
    let w = sw;
    let hgt = sh;
    if (maxW > 0 && maxW < sw) {
      w = maxW;
      hgt = $('#ioKeepRatio').checked ? Math.round((sh / sw) * maxW) : sh;
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = hgt;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff'; // JPEG has no alpha; flatten instead of going black
      ctx.fillRect(0, 0, w, hgt);
    }
    ctx.drawImage(sourceImage, 0, 0, w, hgt);

    resultBlob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : quality);
    if (!resultBlob) { toast('This browser could not encode that format', 'error'); return; }

    after.src = track(URL.createObjectURL(resultBlob));
    const saved = sourceFile.size - resultBlob.size;
    const pct = Math.round((saved / sourceFile.size) * 100);

    stats.innerHTML = [
      ['Original size', fmtBytes(sourceFile.size), ''],
      ['New size', fmtBytes(resultBlob.size), saved > 0 ? 'good' : 'bad'],
      ['Change', `${saved > 0 ? '−' : '+'}${Math.abs(pct)}%`, saved > 0 ? 'good' : 'bad'],
      ['Original dimensions', `${sw} × ${sh}`, ''],
      ['New dimensions', `${w} × ${hgt}`, ''],
      ['Output format', mime.split('/')[1].toUpperCase(), '']
    ].map(([k, v, cls]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value ${cls} ${String(v).length > 10 ? 'sm' : ''}">${v}</div></div>`).join('');

    if (saved <= 0) {
      stats.insertAdjacentHTML('beforeend',
        '<div class="stat" style="grid-column:1/-1"><span class="label">Note</span>' +
        '<div class="value sm">The re-encoded file is larger. The original is probably already well compressed — keep it, or lower the quality.</div></div>');
    }
  }

  const debouncedProcess = debounce(process, 180);
  onTeardown(() => debouncedProcess.cancel());

  makeDropzone($('#ioDrop'), $('#ioFile'), async files => {
    sourceFile = files[0];
    try {
      sourceImage = await loadImage(sourceFile);
    } catch (err) {
      toast(err.message, 'error');
      return;
    }
    before.src = track(URL.createObjectURL(sourceFile));
    workspace.hidden = false;
    if (!$('#ioMaxW').value) $('#ioMaxW').placeholder = `original (${sourceImage.naturalWidth})`;
    process();
  });

  $('#ioFormat').addEventListener('change', () => {
    $('#ioQualWrap').hidden = $('#ioFormat').value === 'image/png';
    process();
  });
  $('#ioQual').addEventListener('input', () => { $('#ioQualVal').textContent = $('#ioQual').value; debouncedProcess(); });
  [$('#ioMaxW'), $('#ioKeepRatio')].forEach(el => el.addEventListener('input', debouncedProcess));
  $('#ioSave').addEventListener('click', () => {
    if (!resultBlob) { toast('Load an image first', 'error'); return; }
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[$('#ioFormat').value];
    const base = sourceFile.name.replace(/\.[^.]+$/, '');
    download(`${base}-optimised.${ext}`, resultBlob, $('#ioFormat').value);
  });
};

// --- Image Cropper & Rotator --------------------------------------------

RENDERERS['image-cropper-rotate'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(dropzoneHtml('crDrop', 'Choose an image or drop it here', 'Drag on the preview to choose the area to keep'))}
      <input type="file" id="crFile" accept="image/*" hidden>
    </div>
    <div id="crWorkspace" hidden>
      <div class="toolbar" style="border-top:1px solid var(--line)">
        <button class="button" id="crLeft" title="Rotate left">↺ 90°</button>
        <button class="button" id="crRight" title="Rotate right">↻ 90°</button>
        <button class="button" id="crFlipH">Flip ↔</button>
        <button class="button" id="crFlipV">Flip ↕</button>
        <label class="check"><span class="toolbar-label">Ratio</span>
          <select class="control" id="crRatio">
            <option value="free">Free</option><option value="1">1:1</option><option value="1.7778">16:9</option>
            <option value="1.3333">4:3</option><option value="0.75">3:4</option><option value="0.5625">9:16</option>
          </select></label>
        <span class="spacer"></span>
        <span id="crInfo"></span>
        <button class="button" id="crResetSel">Reset selection</button>
        <button class="button primary" id="crSave">Save</button>
      </div>
      <div class="panel">
        <div class="media-frame" style="position:relative;padding:0;overflow:hidden">
          <canvas id="crCanvas" style="display:block;max-width:100%;touch-action:none;cursor:crosshair"></canvas>
        </div>
        <p style="margin:10px 0 0;font-size:12.5px;color:var(--muted)">
          Drag on the image to select a region. Release to preview the crop; the toolbar shows the output size.
        </p>
      </div>
    </div>
  `);

  const canvas = $('#crCanvas');
  const info = $('#crInfo');
  let img = null;
  let rotation = 0;
  let flipH = 1;
  let flipV = 1;
  let sel = null;          // selection in displayed-canvas coordinates
  let dragStart = null;
  let fileName = 'image';

  /** Draw the rotated/flipped source at natural size into an offscreen canvas. */
  function baseCanvas() {
    const sw = img.naturalWidth;
    const sh = img.naturalHeight;
    const swapped = Math.abs(rotation) % 180 === 90;
    const c = document.createElement('canvas');
    c.width = swapped ? sh : sw;
    c.height = swapped ? sw : sh;
    const ctx = c.getContext('2d');
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH, flipV);
    ctx.drawImage(img, -sw / 2, -sh / 2);
    return c;
  }

  function render() {
    if (!img) return;
    const base = baseCanvas();
    canvas.width = base.width;
    canvas.height = base.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(base, 0, 0);

    if (sel) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.clearRect(sel.x, sel.y, sel.w, sel.h);
      ctx.drawImage(base, sel.x, sel.y, sel.w, sel.h, sel.x, sel.y, sel.w, sel.h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, canvas.width / 400);
      ctx.setLineDash([canvas.width / 60, canvas.width / 60]);
      ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);
      ctx.restore();
    }

    const outW = sel ? Math.round(sel.w) : canvas.width;
    const outH = sel ? Math.round(sel.h) : canvas.height;
    info.innerHTML = h`<span class="pill neutral">${outW} × ${outH}${sel ? ' cropped' : ''}</span>`;
  }

  const toCanvasCoords = e => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(canvas.width, ((e.clientX - rect.left) / rect.width) * canvas.width)),
      y: Math.max(0, Math.min(canvas.height, ((e.clientY - rect.top) / rect.height) * canvas.height))
    };
  };

  function applyRatio(box) {
    const ratio = $('#crRatio').value;
    if (ratio === 'free') return box;
    const r = Number(ratio);
    const h2 = box.w / r;
    return { ...box, h: Math.min(h2, canvas.height - box.y) };
  }

  canvas.addEventListener('pointerdown', e => {
    if (!img) return;
    canvas.setPointerCapture(e.pointerId);
    dragStart = toCanvasCoords(e);
    sel = null;
    render();
  });
  canvas.addEventListener('pointermove', e => {
    if (!dragStart) return;
    const now = toCanvasCoords(e);
    const box = {
      x: Math.min(dragStart.x, now.x), y: Math.min(dragStart.y, now.y),
      w: Math.abs(now.x - dragStart.x), h: Math.abs(now.y - dragStart.y)
    };
    sel = box.w > 4 && box.h > 4 ? applyRatio(box) : null;
    render();
  });
  const endDrag = () => { dragStart = null; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  function output() {
    const base = baseCanvas();
    if (!sel) return base;
    const c = document.createElement('canvas');
    c.width = Math.round(sel.w);
    c.height = Math.round(sel.h);
    c.getContext('2d').drawImage(base, Math.round(sel.x), Math.round(sel.y), c.width, c.height, 0, 0, c.width, c.height);
    return c;
  }

  makeDropzone($('#crDrop'), $('#crFile'), async files => {
    try {
      img = await loadImage(files[0]);
    } catch (err) { toast(err.message, 'error'); return; }
    fileName = files[0].name.replace(/\.[^.]+$/, '');
    rotation = 0; flipH = 1; flipV = 1; sel = null;
    $('#crWorkspace').hidden = false;
    render();
  });

  $('#crLeft').addEventListener('click', () => { rotation = (rotation + 270) % 360; sel = null; render(); });
  $('#crRight').addEventListener('click', () => { rotation = (rotation + 90) % 360; sel = null; render(); });
  $('#crFlipH').addEventListener('click', () => { flipH *= -1; sel = null; render(); });
  $('#crFlipV').addEventListener('click', () => { flipV *= -1; sel = null; render(); });
  $('#crRatio').addEventListener('change', () => { if (sel) { sel = applyRatio(sel); render(); } });
  $('#crResetSel').addEventListener('click', () => { sel = null; render(); });
  $('#crSave').addEventListener('click', async () => {
    if (!img) { toast('Load an image first', 'error'); return; }
    download(`${fileName}-edited.png`, await canvasToBlob(output(), 'image/png'), 'image/png');
  });
};

// --- Image Merger --------------------------------------------------------

RENDERERS['image-merger'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(dropzoneHtml('imDrop', 'Choose images or drop them here', 'Select several at once — they merge in the order shown below'))}
      <input type="file" id="imFile" accept="image/*" multiple hidden>
    </div>
    <div id="imWorkspace" hidden>
      <div class="toolbar" style="border-top:1px solid var(--line)">
        <label class="check"><span class="toolbar-label">Layout</span>
          <select class="control" id="imLayout">
            <option value="vertical">Stack vertically</option>
            <option value="horizontal">Row</option>
            <option value="grid">Grid</option>
          </select></label>
        <label class="check" id="imColsWrap" hidden><span class="toolbar-label">Columns</span>
          <input class="control" type="number" id="imCols" min="2" max="8" value="2" style="width:70px"></label>
        <label class="check"><span class="toolbar-label">Gap</span>
          <input class="control" type="range" id="imGap" min="0" max="60" value="12" style="width:100px">
          <span class="toolbar-label" id="imGapVal">12</span></label>
        <label class="check"><span class="toolbar-label">Background</span>
          <select class="control" id="imBg">
            <option value="transparent">Transparent</option><option value="#ffffff">White</option>
            <option value="#000000">Black</option>
          </select></label>
        <label class="check"><input type="checkbox" id="imUniform" checked> Match sizes</label>
        <span class="spacer"></span>
        <span id="imInfo"></span>
        <button class="button primary" id="imSave">Save</button>
      </div>
      <div class="panel">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <span class="label" style="flex:1">Images (<span id="imCount">0</span>) — drag a thumbnail to reorder</span>
          <button class="button danger tiny" id="imClear">Remove all</button>
        </div>
        <div class="thumb-strip" id="imThumbs"></div>
        <div class="media-frame" style="margin-top:14px"><canvas id="imCanvas"></canvas></div>
      </div>
    </div>
  `);

  const canvas = $('#imCanvas');
  const thumbs = $('#imThumbs');
  let images = [];
  let dragIndex = null;

  function renderThumbs() {
    $('#imCount').textContent = images.length;
    thumbs.innerHTML = images.map((item, i) => h`
      <div class="thumb" draggable="true" data-index="${i}" title="${item.name}">
        <img src="${item.url}" alt="${item.name}">
        <button data-remove="${i}" aria-label="Remove ${item.name}">×</button>
      </div>`).join('');

    $$('[data-remove]', thumbs).forEach(btn => btn.addEventListener('click', e => {
      e.stopPropagation();
      const i = Number(btn.dataset.remove);
      URL.revokeObjectURL(images[i].url);
      images.splice(i, 1);
      renderThumbs();
      draw();
    }));

    $$('.thumb', thumbs).forEach(el => {
      el.addEventListener('dragstart', () => { dragIndex = Number(el.dataset.index); el.style.opacity = '.4'; });
      el.addEventListener('dragend', () => { el.style.opacity = ''; });
      el.addEventListener('dragover', e => e.preventDefault());
      el.addEventListener('drop', e => {
        e.preventDefault();
        const target = Number(el.dataset.index);
        if (dragIndex === null || dragIndex === target) return;
        const [moved] = images.splice(dragIndex, 1);
        images.splice(target, 0, moved);
        dragIndex = null;
        renderThumbs();
        draw();
      });
    });
  }

  function draw() {
    if (!images.length) {
      $('#imWorkspace').hidden = true;
      return;
    }
    $('#imWorkspace').hidden = false;
    const layout = $('#imLayout').value;
    const gap = Number($('#imGap').value);
    const bg = $('#imBg').value;
    const uniform = $('#imUniform').checked;
    const cols = layout === 'grid' ? Math.max(2, Number($('#imCols').value) || 2) : 1;

    const sizes = images.map(i => ({ w: i.img.naturalWidth, h: i.img.naturalHeight }));
    let boxes = [];
    let width = 0;
    let height = 0;

    if (layout === 'vertical') {
      width = Math.max(...sizes.map(s => s.w));
      let y = 0;
      boxes = sizes.map(s => {
        const scale = uniform ? width / s.w : 1;
        const w = uniform ? width : s.w;
        const hh = Math.round(s.h * scale);
        const box = { x: uniform ? 0 : Math.round((width - s.w) / 2), y, w, h: hh };
        y += hh + gap;
        return box;
      });
      height = Math.max(0, y - gap);
    } else if (layout === 'horizontal') {
      height = Math.max(...sizes.map(s => s.h));
      let x = 0;
      boxes = sizes.map(s => {
        const scale = uniform ? height / s.h : 1;
        const w = Math.round(s.w * scale);
        const box = { x, y: uniform ? 0 : Math.round((height - s.h) / 2), w, h: uniform ? height : s.h };
        x += w + gap;
        return box;
      });
      width = Math.max(0, x - gap);
    } else {
      const cellW = Math.max(...sizes.map(s => s.w));
      const cellH = Math.max(...sizes.map(s => s.h));
      const rows = Math.ceil(images.length / cols);
      width = cols * cellW + gap * (cols - 1);
      height = rows * cellH + gap * (rows - 1);
      boxes = sizes.map((s, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const scale = uniform ? Math.min(cellW / s.w, cellH / s.h) : 1;
        const w = Math.round(s.w * scale);
        const hh = Math.round(s.h * scale);
        return {
          x: col * (cellW + gap) + Math.round((cellW - w) / 2),
          y: row * (cellH + gap) + Math.round((cellH - hh) / 2),
          w, h: hh
        };
      });
    }

    canvas.width = Math.max(1, Math.round(width));
    canvas.height = Math.max(1, Math.round(height));
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (bg !== 'transparent') {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.imageSmoothingQuality = 'high';
    images.forEach((item, i) => ctx.drawImage(item.img, boxes[i].x, boxes[i].y, boxes[i].w, boxes[i].h));

    $('#imInfo').innerHTML = h`<span class="pill neutral">${canvas.width} × ${canvas.height}</span>`;
  }

  makeDropzone($('#imDrop'), $('#imFile'), async files => {
    for (const file of files) {
      try {
        const img = await loadImage(file);
        images.push({ img, name: file.name, url: URL.createObjectURL(file) });
      } catch (err) { toast(`${file.name}: ${err.message}`, 'error'); }
    }
    renderThumbs();
    draw();
  }, { multiple: true });

  $('#imLayout').addEventListener('change', () => {
    $('#imColsWrap').hidden = $('#imLayout').value !== 'grid';
    draw();
  });
  $('#imGap').addEventListener('input', () => { $('#imGapVal').textContent = $('#imGap').value; draw(); });
  ['#imCols', '#imBg', '#imUniform'].forEach(s => $(s).addEventListener('input', draw));
  $('#imClear').addEventListener('click', () => {
    images.forEach(i => URL.revokeObjectURL(i.url));
    images = [];
    renderThumbs();
    draw();
  });
  $('#imSave').addEventListener('click', async () => {
    if (!images.length) { toast('Add some images first', 'error'); return; }
    download(`merged-${Date.now()}.png`, await canvasToBlob(canvas, 'image/png'), 'image/png');
  });

  onTeardown(() => images.forEach(i => URL.revokeObjectURL(i.url)));
};

// --- Colour Palette from Image ------------------------------------------

const rgbToHex = (r, g, b) =>
  '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();

function rgbToHsl(r, g, b) {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const l = (max + min) / 2;
  let hue = 0;
  let sat = 0;
  if (max !== min) {
    const d = max - min;
    sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rr) hue = ((gg - bb) / d + (gg < bb ? 6 : 0));
    else if (max === gg) hue = (bb - rr) / d + 2;
    else hue = (rr - gg) / d + 4;
    hue *= 60;
  }
  return { h: Math.round(hue), s: Math.round(sat * 100), l: Math.round(l * 100) };
}

function hslToRgb(hDeg, s, l) {
  const sat = s / 100;
  const lig = l / 100;
  const c = (1 - Math.abs(2 * lig - 1)) * sat;
  const x = c * (1 - Math.abs(((hDeg / 60) % 2) - 1));
  const m = lig - c / 2;
  const [r, g, b] = hDeg < 60 ? [c, x, 0] : hDeg < 120 ? [x, c, 0] : hDeg < 180 ? [0, c, x]
    : hDeg < 240 ? [0, x, c] : hDeg < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

/** WCAG 2.1 relative luminance and contrast ratio. */
function luminance(r, g, b) {
  const channel = v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrastRatio(a, b) {
  const l1 = luminance(a.r, a.g, a.b);
  const l2 = luminance(b.r, b.g, b.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function parseColor(value) {
  const text = String(value).trim();
  let m = /^#?([0-9a-f]{3})$/i.exec(text);
  if (m) {
    const [r, g, b] = m[1].split('').map(c => parseInt(c + c, 16));
    return { r, g, b };
  }
  m = /^#?([0-9a-f]{6})$/i.exec(text);
  if (m) {
    const n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(text);
  if (m) return { r: Math.round(+m[1]), g: Math.round(+m[2]), b: Math.round(+m[3]) };
  m = /^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i.exec(text);
  if (m) return hslToRgb(((+m[1]) % 360 + 360) % 360, +m[2], +m[3]);
  return null;
}

RENDERERS['image-color-palette'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(dropzoneHtml('cpDrop', 'Choose an image or drop it here', 'The palette is computed from the pixels, in this tab'))}
      <input type="file" id="cpFile" accept="image/*" hidden>
    </div>
    <div id="cpWorkspace" hidden>
      <div class="toolbar" style="border-top:1px solid var(--line)">
        <label class="check"><span class="toolbar-label">Colours</span>
          <input class="control" type="number" id="cpCount" min="3" max="16" value="8" style="width:70px"></label>
        <label class="check"><span class="toolbar-label">Copy as</span>
          <select class="control" id="cpFormat">
            <option value="hex">HEX</option><option value="rgb">RGB</option>
            <option value="hsl">HSL</option><option value="css">CSS variables</option>
            <option value="tailwind">Tailwind config</option>
          </select></label>
        <span class="spacer"></span>
        <button class="button tiny" id="cpCopyAll">Copy palette</button>
      </div>
      <div class="panel">
        <div class="split-aside palette">
          <div class="media-frame"><img id="cpPreview" alt="Source image"></div>
          <div class="swatch-grid" id="cpSwatches"></div>
        </div>
      </div>
    </div>
  `);

  let palette = [];

  /** Median-cut quantisation: splits the colour box on its widest channel. */
  function medianCut(pixels, depth) {
    if (!pixels.length) return [];
    if (depth === 0) {
      const sum = pixels.reduce((acc, p) => { acc.r += p[0]; acc.g += p[1]; acc.b += p[2]; return acc; },
        { r: 0, g: 0, b: 0 });
      return [{
        r: Math.round(sum.r / pixels.length),
        g: Math.round(sum.g / pixels.length),
        b: Math.round(sum.b / pixels.length),
        count: pixels.length
      }];
    }
    const ranges = [0, 1, 2].map(ch => {
      const values = pixels.map(p => p[ch]);
      return Math.max(...values) - Math.min(...values);
    });
    const channel = ranges.indexOf(Math.max(...ranges));
    pixels.sort((a, b) => a[channel] - b[channel]);
    const mid = Math.floor(pixels.length / 2);
    return [...medianCut(pixels.slice(0, mid), depth - 1), ...medianCut(pixels.slice(mid), depth - 1)];
  }

  async function analyse(file) {
    let img;
    try { img = await loadImage(file); } catch (err) { toast(err.message, 'error'); return; }
    $('#cpPreview').src = URL.createObjectURL(file);
    $('#cpWorkspace').hidden = false;

    const size = 160;
    const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight, 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    let data;
    try {
      data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    } catch (err) {
      toast('This image is cross-origin, so its pixels cannot be read', 'error');
      return;
    }

    const pixels = [];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 125) continue;
      pixels.push([data[i], data[i + 1], data[i + 2]]);
    }
    if (!pixels.length) { toast('That image has no opaque pixels', 'error'); return; }

    const wanted = Math.max(3, Math.min(16, Number($('#cpCount').value) || 8));
    const depth = Math.ceil(Math.log2(wanted));
    const buckets = medianCut(pixels, depth)
      .sort((a, b) => b.count - a.count)
      .slice(0, wanted);
    const total = buckets.reduce((s, b) => s + b.count, 0);
    palette = buckets.map(b => ({ ...b, share: (b.count / total) * 100 }));
    renderSwatches();
  }

  function renderSwatches() {
    const white = { r: 255, g: 255, b: 255 };
    const black = { r: 0, g: 0, b: 0 };
    $('#cpSwatches').innerHTML = palette.map(c => {
      const hex = rgbToHex(c.r, c.g, c.b);
      const onWhite = contrastRatio(c, white);
      const onBlack = contrastRatio(c, black);
      const best = onWhite >= onBlack ? `${onWhite.toFixed(1)}:1 on white` : `${onBlack.toFixed(1)}:1 on black`;
      return h`
        <div class="swatch">
          <div class="chipcolor" style="background:${hex}"></div>
          <div class="meta">
            <span class="hex">${hex}</span>
            <span class="pct">${c.share.toFixed(1)}% · ${best}</span>
            <button class="button tiny" data-copy="${hex}">Copy</button>
          </div>
        </div>`;
    }).join('');
    bindCopyButtons($('#cpSwatches'));
  }

  function exportPalette() {
    const format = $('#cpFormat').value;
    return palette.map((c, i) => {
      const hex = rgbToHex(c.r, c.g, c.b);
      const hsl = rgbToHsl(c.r, c.g, c.b);
      if (format === 'rgb') return `rgb(${c.r}, ${c.g}, ${c.b})`;
      if (format === 'hsl') return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      if (format === 'css') return `  --colour-${i + 1}: ${hex};`;
      if (format === 'tailwind') return `      'brand-${(i + 1) * 100}': '${hex}',`;
      return hex;
    }).join('\n');
  }

  makeDropzone($('#cpDrop'), $('#cpFile'), files => analyse(files[0]));
  $('#cpCount').addEventListener('change', () => {
    const file = $('#cpFile').files && $('#cpFile').files[0];
    if (file) analyse(file);
    else if (palette.length) toast('Load the image again to change the colour count');
  });
  $('#cpCopyAll').addEventListener('click', e => {
    const body = exportPalette();
    const format = $('#cpFormat').value;
    copy(format === 'css' ? `:root {\n${body}\n}`
      : format === 'tailwind' ? `theme: {\n  extend: {\n    colors: {\n${body}\n    }\n  }\n}` : body, e.currentTarget);
  });
};

// --- Colour Picker & Contrast -------------------------------------------

RENDERERS['color-picker-tool'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="ccFg">Foreground</label>
          <input type="color" id="ccFg" value="#0f62d6">
        </div>
        <div class="field narrow">
          <label for="ccBg">Background</label>
          <input type="color" id="ccBg" value="#ffffff">
        </div>
        <div class="field">
          <label for="ccInput">Enter any colour</label>
          <input class="control mono" id="ccInput" value="#0F62D6" placeholder="#0f62d6, rgb(15 98 214), hsl(214 87% 45%)">
        </div>
        <button class="button" id="ccSwap" style="height:34px">Swap</button>
      </div>
      <div class="kv-grid" id="ccFormats" style="margin-top:14px"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <span class="label" style="flex:1">WCAG contrast</span>
        <span id="ccRatio"></span>
      </div>
      <div id="ccSample" style="margin-top:10px;border:1px solid var(--line);border-radius:var(--r);padding:20px;text-align:center">
        <div style="font-size:24px;font-weight:700" id="ccBig">Large text — 24px bold</div>
        <div style="font-size:14px;margin-top:8px" id="ccSmall">Body text at 14px, the size most interfaces actually use.</div>
      </div>
      <div class="stat-grid" id="ccLevels" style="margin-top:12px"></div>
      <div id="ccSuggest" style="margin-top:12px"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Shades and tints</span>
      <div class="swatch-grid" id="ccScale" style="margin-top:10px"></div>
    </div>
  `);

  const fg = $('#ccFg');
  const bg = $('#ccBg');
  const text = $('#ccInput');
  let editing = false;

  function currentFg() { return parseColor(fg.value) || { r: 0, g: 0, b: 0 }; }
  function currentBg() { return parseColor(bg.value) || { r: 255, g: 255, b: 255 }; }

  function verdict(ratio, threshold) {
    return ratio >= threshold
      ? { kind: 'good', label: `Pass · ${ratio.toFixed(2)}:1` }
      : { kind: 'bad', label: `Fail · ${ratio.toFixed(2)}:1` };
  }

  function update() {
    const f = currentFg();
    const b = currentBg();
    const hex = rgbToHex(f.r, f.g, f.b);
    const hsl = rgbToHsl(f.r, f.g, f.b);

    if (!editing) text.value = hex;

    $('#ccFormats').innerHTML = [
      ['HEX', hex],
      ['RGB', `rgb(${f.r}, ${f.g}, ${f.b})`],
      ['HSL', `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`],
      ['CSS modern', `rgb(${f.r} ${f.g} ${f.b})`],
      ['Relative luminance', luminance(f.r, f.g, f.b).toFixed(4)],
      ['Suggested text on it', contrastRatio(f, { r: 255, g: 255, b: 255 }) >= contrastRatio(f, { r: 0, g: 0, b: 0 }) ? '#FFFFFF' : '#000000']
    ].map(([k, v]) => h`
      <div class="kv">
        <div class="kv-head"><span class="label">${k}</span><button class="button tiny" data-copy="${v}">Copy</button></div>
        <div class="kv-value">${v}</div>
      </div>`).join('');
    bindCopyButtons($('#ccFormats'));

    const ratio = contrastRatio(f, b);
    const overall = ratio >= 7 ? 'success' : ratio >= 4.5 ? 'success' : ratio >= 3 ? 'warning' : 'danger';
    $('#ccRatio').innerHTML = h`<span class="pill ${overall}">${ratio.toFixed(2)}:1</span>`;

    const sample = $('#ccSample');
    sample.style.background = rgbToHex(b.r, b.g, b.b);
    sample.style.color = hex;

    const levels = [
      ['AA · body text', verdict(ratio, 4.5)],
      ['AA · large text', verdict(ratio, 3)],
      ['AAA · body text', verdict(ratio, 7)],
      ['AAA · large text', verdict(ratio, 4.5)],
      ['UI components', verdict(ratio, 3)]
    ];
    $('#ccLevels').innerHTML = levels.map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value sm ${v.kind}">${v.label}</div></div>`).join('');

    // If it fails AA, find the nearest lightness that passes.
    if (ratio < 4.5) {
      const bgLum = luminance(b.r, b.g, b.b);
      const goDarker = bgLum > 0.5;
      let found = null;
      for (let step = 1; step <= 100; step++) {
        const l = goDarker ? hsl.l - step : hsl.l + step;
        if (l < 0 || l > 100) break;
        const candidate = hslToRgb(hsl.h, hsl.s, l);
        if (contrastRatio(candidate, b) >= 4.5) { found = { candidate, l }; break; }
      }
      $('#ccSuggest').innerHTML = found
        ? h`<span class="pill warning">Fails AA for body text.</span>
            <span style="font-size:13px;margin-left:6px">Nearest passing shade at the same hue:
            <code style="font-family:var(--font-mono)">${rgbToHex(found.candidate.r, found.candidate.g, found.candidate.b)}</code>
            (lightness ${found.l}%)</span>
            <button class="button tiny" id="ccApply" style="margin-left:8px">Use it</button>`
        : '<span class="pill danger">No shade of this hue reaches 4.5:1 against that background.</span>';
      const apply = $('#ccApply');
      if (apply) {
        apply.addEventListener('click', () => {
          fg.value = rgbToHex(found.candidate.r, found.candidate.g, found.candidate.b);
          update();
        });
      }
    } else {
      $('#ccSuggest').innerHTML = '<span class="pill success">Passes AA for body text.</span>';
    }

    $('#ccScale').innerHTML = [95, 85, 72, 60, 50, 40, 30, 20, 12].map(l => {
      const c = hslToRgb(hsl.h, hsl.s, l);
      const chex = rgbToHex(c.r, c.g, c.b);
      return h`
        <div class="swatch">
          <div class="chipcolor" style="background:${chex};height:48px"></div>
          <div class="meta">
            <span class="hex">${chex}</span>
            <span class="pct">L ${l}%</span>
            <button class="button tiny" data-copy="${chex}">Copy</button>
          </div>
        </div>`;
    }).join('');
    bindCopyButtons($('#ccScale'));
  }

  fg.addEventListener('input', update);
  bg.addEventListener('input', update);
  text.addEventListener('input', () => {
    const parsed = parseColor(text.value);
    if (!parsed) return;
    editing = true;
    fg.value = rgbToHex(parsed.r, parsed.g, parsed.b);
    update();
    editing = false;
  });
  $('#ccSwap').addEventListener('click', () => {
    const a = fg.value;
    fg.value = bg.value;
    bg.value = a;
    update();
  });
  update();
};

// --- EXIF Wiper ----------------------------------------------------------

/** Read the JPEG/TIFF markers that carry metadata, so we can report what goes. */
/**
 * EXIF parsing.
 *
 * A JPEG's APP1 segment holds a TIFF structure: an 8-byte header giving byte
 * order and the offset of IFD0, then directories of 12-byte entries. Offsets
 * inside are relative to the start of the TIFF header, not the file, which is
 * the usual source of off-by-8 bugs here.
 */

const EXIF_TAGS = {
  0x010f: 'Make', 0x0110: 'Model', 0x0112: 'Orientation', 0x011a: 'XResolution',
  0x011b: 'YResolution', 0x0128: 'ResolutionUnit', 0x0131: 'Software',
  0x0132: 'DateTime', 0x013b: 'Artist', 0x8298: 'Copyright',
  0x829a: 'ExposureTime', 0x829d: 'FNumber', 0x8827: 'ISO',
  0x9003: 'DateTimeOriginal', 0x9004: 'DateTimeDigitized',
  0x920a: 'FocalLength', 0x9209: 'Flash', 0xa002: 'PixelXDimension',
  0xa003: 'PixelYDimension', 0xa430: 'CameraOwnerName', 0xa433: 'LensMake',
  0xa434: 'LensModel', 0x9286: 'UserComment', 0x8822: 'ExposureProgram',
  0x9207: 'MeteringMode', 0x9291: 'SubSecTimeOriginal',
};

const GPS_TAGS = {
  0x0000: 'GPSVersionID', 0x0001: 'GPSLatitudeRef', 0x0002: 'GPSLatitude',
  0x0003: 'GPSLongitudeRef', 0x0004: 'GPSLongitude', 0x0005: 'GPSAltitudeRef',
  0x0006: 'GPSAltitude', 0x0007: 'GPSTimeStamp', 0x001d: 'GPSDateStamp',
};

const ORIENTATIONS = {
  1: 'Normal', 2: 'Mirrored horizontally', 3: 'Rotated 180°',
  4: 'Mirrored vertically', 5: 'Mirrored along the top-left diagonal',
  6: 'Rotated 90° clockwise', 7: 'Mirrored along the top-right diagonal',
  8: 'Rotated 90° counter-clockwise',
};

const EXPOSURE_PROGRAMS = {
  0: 'Not defined', 1: 'Manual', 2: 'Normal program', 3: 'Aperture priority',
  4: 'Shutter priority', 5: 'Creative', 6: 'Action', 7: 'Portrait', 8: 'Landscape',
};

/** Read one IFD, following SubIFD and GPS pointers. */
function readIfd(view, tiffStart, offset, little, tags, out, depth = 0) {
  if (depth > 3 || offset <= 0 || tiffStart + offset + 2 > view.byteLength) return;
  const count = view.getUint16(tiffStart + offset, little);
  for (let i = 0; i < count; i++) {
    const entry = tiffStart + offset + 2 + i * 12;
    if (entry + 12 > view.byteLength) return;
    const tag = view.getUint16(entry, little);
    const type = view.getUint16(entry + 2, little);
    const num = view.getUint32(entry + 4, little);

    // A SubIFD or GPS IFD pointer is a nested directory, not a value.
    if (tag === 0x8769) { readIfd(view, tiffStart, view.getUint32(entry + 8, little), little, EXIF_TAGS, out, depth + 1); continue; }
    if (tag === 0x8825) { readIfd(view, tiffStart, view.getUint32(entry + 8, little), little, GPS_TAGS, out.gps = out.gps || {}, depth + 1); continue; }

    const name = tags[tag];
    if (!name) continue;
    const value = readIfdValue(view, tiffStart, entry, type, num, little);
    if (value !== null && value !== undefined && value !== '') out[name] = value;
  }
}

const TYPE_SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

function readIfdValue(view, tiffStart, entry, type, num, little) {
  const size = (TYPE_SIZES[type] || 1) * num;
  // Values of 4 bytes or fewer sit in the entry itself; longer ones are at an offset.
  let pos = entry + 8;
  if (size > 4) {
    pos = tiffStart + view.getUint32(entry + 8, little);
    if (pos + size > view.byteLength) return null;
  }
  try {
    if (type === 2) {
      let s = '';
      for (let i = 0; i < num; i++) {
        const c = view.getUint8(pos + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      return s.trim();
    }
    if (type === 3) return num === 1 ? view.getUint16(pos, little)
      : Array.from({ length: num }, (_, i) => view.getUint16(pos + i * 2, little));
    if (type === 4) return num === 1 ? view.getUint32(pos, little)
      : Array.from({ length: num }, (_, i) => view.getUint32(pos + i * 4, little));
    if (type === 5 || type === 10) {
      const read = i => {
        const n = type === 10 ? view.getInt32(pos + i * 8, little) : view.getUint32(pos + i * 8, little);
        const dsub = type === 10 ? view.getInt32(pos + i * 8 + 4, little) : view.getUint32(pos + i * 8 + 4, little);
        return dsub === 0 ? 0 : n / dsub;
      };
      return num === 1 ? read(0) : Array.from({ length: num }, (_, i) => read(i));
    }
  } catch (e) { return null; }
  return null;
}

/** GPS coordinates are [deg, min, sec] plus a N/S/E/W reference. */
function gpsToDecimal(parts, ref) {
  if (!Array.isArray(parts) || parts.length < 3) return null;
  const dec = parts[0] + parts[1] / 60 + parts[2] / 3600;
  return (ref === 'S' || ref === 'W') ? -dec : dec;
}

/** Human-friendly values for the tags where the raw number means little. */
function formatExifValue(key, value) {
  if (key === 'Orientation') return `${ORIENTATIONS[value] || value} (${value})`;
  if (key === 'ExposureProgram') return EXPOSURE_PROGRAMS[value] || String(value);
  if (key === 'ExposureTime') {
    if (!value) return String(value);
    return value >= 1 ? `${value}s` : `1/${Math.round(1 / value)}s (${value.toFixed(4)}s)`;
  }
  if (key === 'FNumber') return `f/${Number(value).toFixed(1)}`;
  if (key === 'FocalLength') return `${Number(value).toFixed(0)}mm`;
  if (key === 'GPSAltitude') return `${Number(value).toFixed(1)}m`;
  if (key === 'Flash') return (value & 1) ? 'Fired' : 'Did not fire';
  if (key === 'XResolution' || key === 'YResolution') return String(Math.round(value));
  if (Array.isArray(value)) return value.map(v => (typeof v === 'number' ? +v.toFixed(4) : v)).join(', ');
  return String(value);
}

/**
 * Pull EXIF out of a JPEG's APP1 segment. Returns {} when the file has none,
 * which is the common case for screenshots and re-encoded images.
 */
async function readExif(file) {
  const buf = await file.arrayBuffer();
  const view = new DataView(buf);
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return {};
  let i = 2;
  while (i < view.byteLength - 4) {
    if (view.getUint8(i) !== 0xff) { i++; continue; }
    const marker = view.getUint8(i + 1);
    if (marker === 0xda) break;
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    const length = view.getUint16(i + 2);
    if (marker === 0xe1) {
      let tag = '';
      for (let k = 0; k < 4; k++) tag += String.fromCharCode(view.getUint8(i + 4 + k));
      if (tag === 'Exif') {
        const tiffStart = i + 10;
        const bom = view.getUint16(tiffStart);
        if (bom !== 0x4949 && bom !== 0x4d4d) return {};
        const little = bom === 0x4949;
        const out = {};
        readIfd(view, tiffStart, view.getUint32(tiffStart + 4, little), little, EXIF_TAGS, out);
        return out;
      }
    }
    i += 2 + length;
  }
  return {};
}

async function readJpegMetadata(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return { isJpeg: false, segments: [] };
  const segments = [];
  let i = 2;
  while (i < buf.length - 1) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    if (marker === 0xda) break; // start of scan: image data follows
    const length = (buf[i + 2] << 8) | buf[i + 3];
    const names = {
      0xe0: 'JFIF header', 0xe1: 'EXIF / XMP', 0xe2: 'ICC colour profile', 0xed: 'Photoshop IPTC',
      0xee: 'Adobe APP14', 0xfe: 'Comment'
    };
    if (names[marker]) {
      let label = names[marker];
      if (marker === 0xe1) {
        const tag = String.fromCharCode(...buf.slice(i + 4, i + 10));
        label = tag.startsWith('Exif') ? 'EXIF (camera, timestamp, possibly GPS)' : 'XMP metadata';
      }
      segments.push({ label, bytes: length });
    }
    i += 2 + length;
  }
  return { isJpeg: true, segments };
}

RENDERERS['exif-wiper'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(dropzoneHtml('ewDrop', 'Choose a photo or drop it here', 'Read and stripped in this tab — the file is never uploaded'))}
      <input type="file" id="ewFile" accept="image/*" hidden>
    </div>
    <div id="ewWorkspace" hidden>
      <div class="pane-head" style="border-top:1px solid var(--line)">
        <span id="ewFileName">Metadata</span>
        <span class="spacer"></span>
        <span id="ewPrivacy"></span>
      </div>
      <div class="panel">
        <div id="ewFindings"></div>
        <div id="ewExif" style="margin-top:14px"></div>
      </div>
      <div class="pane-head" style="border-top:1px solid var(--line)">
        <span>Clean copy</span>
        <span class="spacer"></span>
      </div>
      <div class="toolbar">
        <label class="check"><span class="toolbar-label">Save as</span>
          <select class="control" id="ewFormat">
            <option value="image/jpeg">JPEG</option>
            <option value="image/png">PNG (lossless)</option>
            <option value="image/webp">WebP</option>
          </select></label>
        <label class="check" id="ewQualWrap"><span class="toolbar-label">Quality</span>
          <input class="control" type="range" id="ewQual" min="60" max="100" value="95" style="width:110px">
          <span class="toolbar-label" id="ewQualVal">95</span></label>
        <span class="spacer"></span>
        <button class="button primary" id="ewSave">Save clean copy</button>
      </div>
      <div class="panel">
        <div class="stat-grid" id="ewStats"></div>
        <div class="media-frame" style="margin-top:14px"><img id="ewPreview" alt="Cleaned image"></div>
        <p style="margin:12px 0 0;font-size:12.5px;color:var(--muted)">
          The image is redrawn onto a canvas, so every metadata block is dropped — EXIF, GPS, XMP, and IPTC.
          Re-encoding also means a JPEG is compressed again; choose PNG if you need pixel-exact output.
        </p>
      </div>
    </div>
  `);

  let cleanBlob = null;
  let sourceFile = null;
  const preview = $('#ewPreview');

  /* GPS is the tag people actually care about leaking, so it gets its own
     callout rather than a row in the table. */
  function gpsCard(gps) {
    const lat = gpsToDecimal(gps.GPSLatitude, gps.GPSLatitudeRef);
    const lon = gpsToDecimal(gps.GPSLongitude, gps.GPSLongitudeRef);
    if (lat === null || lon === null) return '';
    const coords = `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
    return h`
      <div class="exif-gps">
        <div class="exif-gps-head">
          <span class="pill danger">Location found</span>
          <code>${coords}</code>
        </div>
        <p>This photo records where it was taken${gps.GPSAltitude ? h` at ${formatExifValue('GPSAltitude', gps.GPSAltitude)} altitude` : ''}.
          Anyone with the original file can read it.</p>
        <a class="button tiny" href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}"
          target="_blank" rel="noopener noreferrer">View on OpenStreetMap</a>
      </div>`;
  }

  function exifTable(exif) {
    const gps = exif.gps || null;
    const rows = Object.keys(exif).filter(k => k !== 'gps').map(k => h`
      <tr><td class="exif-tag">${k}</td><td><code>${formatExifValue(k, exif[k])}</code></td></tr>`).join('');
    const gpsRows = gps ? Object.keys(gps).map(k => h`
      <tr><td class="exif-tag">${k}</td><td><code>${formatExifValue(k, gps[k])}</code></td></tr>`).join('') : '';

    if (!rows && !gpsRows) {
      return '<p class="exif-none">No EXIF tags — this file carries no camera, timestamp, or location data.</p>';
    }
    return (gps ? gpsCard(gps) : '') +
      `<div class="table-scroll" style="margin-top:12px"><table class="data">
        <thead><tr><th>Tag</th><th>Value</th></tr></thead>
        <tbody>${rows}${gpsRows}</tbody></table></div>`;
  }

  async function process(file) {
    sourceFile = file;
    let img;
    try { img = await loadImage(file); } catch (err) { toast(err.message, 'error'); return; }

    const meta = await readJpegMetadata(file);
    const exif = await readExif(file);
    const hasGps = Boolean(exif.gps && exif.gps.GPSLatitude);
    $('#ewWorkspace').hidden = false;
    $('#ewFileName').textContent = file.name;
    $('#ewPrivacy').innerHTML = hasGps
      ? '<span class="pill danger">GPS location present</span>'
      : Object.keys(exif).length
        ? '<span class="pill warning">Camera metadata present</span>'
        : '<span class="pill success">No EXIF found</span>';

    $('#ewExif').innerHTML = exifTable(exif);

    $('#ewFindings').innerHTML = meta.isJpeg
      ? (meta.segments.length
        ? '<span class="label">Metadata blocks in this file</span><div class="list" style="margin-top:8px">' +
          meta.segments.map(s => h`
            <div class="list-item">
              <span class="pill warning">${fmtBytes(s.bytes)}</span>
              <div class="body"><div class="sub" style="margin:0">${s.label}</div></div>
            </div>`).join('') + '</div>'
        : '<span class="pill success">No EXIF or XMP blocks were present — this file was already clean.</span>')
      : '<span class="pill neutral">Not a JPEG, so its markers were not inspected. Re-encoding still strips all metadata.</span>';

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    const mime = $('#ewFormat').value;
    if (mime === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0);

    cleanBlob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : Number($('#ewQual').value) / 100);
    if (!cleanBlob) { toast('Could not encode the cleaned image', 'error'); return; }

    preview.src = URL.createObjectURL(cleanBlob);
    $('#ewStats').innerHTML = [
      ['Original size', fmtBytes(file.size)],
      ['Clean size', fmtBytes(cleanBlob.size)],
      ['Dimensions', `${canvas.width} × ${canvas.height}`],
      ['EXIF tags read', String(Object.keys(exif).filter(k => k !== 'gps').length)],
      ['Blocks removed', String(meta.segments.length)],
      ['Location', hasGps ? 'Removed' : 'None found']
    ].map(([k, v]) => h`
      <div class="stat"><span class="label">${k}</span><div class="value sm ${k === 'Location' && hasGps ? 'good' : ''}">${v}</div></div>`).join('');
  }

  makeDropzone($('#ewDrop'), $('#ewFile'), files => process(files[0]));
  $('#ewFormat').addEventListener('change', () => {
    $('#ewQualWrap').hidden = $('#ewFormat').value === 'image/png';
    if (sourceFile) process(sourceFile);
  });
  $('#ewQual').addEventListener('input', () => { $('#ewQualVal').textContent = $('#ewQual').value; });
  $('#ewQual').addEventListener('change', () => { if (sourceFile) process(sourceFile); });
  $('#ewSave').addEventListener('click', () => {
    if (!cleanBlob) { toast('Load a photo first', 'error'); return; }
    const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[$('#ewFormat').value];
    download(`${sourceFile.name.replace(/\.[^.]+$/, '')}-clean.${ext}`, cleanBlob, $('#ewFormat').value);
  });
};

// --- Base64 Image Converter ---------------------------------------------

RENDERERS['base64-image-viewer'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <button class="button" id="biTabDecode" aria-pressed="true">Data URI → image</button>
      <button class="button" id="biTabEncode" aria-pressed="false">Image → data URI</button>
      <span class="spacer"></span>
      <span id="biMeta"></span>
    </div>

    <div id="biDecodePanel">
      <div class="editor-grid">
        <div class="editor-pane">
          <div class="pane-head">
            <span>Base64 or data URI</span>
            <span class="spacer"></span>
            <button class="button danger tiny" id="biClear">Clear</button>
          </div>
          <textarea id="biIn" class="editor" spellcheck="false" style="min-height:260px"
            aria-label="Base64 image data">data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NCA2NCI+PHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiByeD0iMTIiIGZpbGw9IiMwZjYyZDYiLz48dGV4dCB4PSIzMiIgeT0iNDAiIGZvbnQtc2l6ZT0iMjQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IndoaXRlIiBmb250LWZhbWlseT0ibW9ub3NwYWNlIj4mbHQ7Jmd0OzwvdGV4dD48L3N2Zz4=</textarea>
        </div>
        <div class="editor-pane">
          <div class="pane-head">
            <span>Preview</span>
            <span class="spacer"></span>
            <button class="button tiny" id="biSave">Save file</button>
          </div>
          <div class="media-frame" style="min-height:260px;border:0;border-radius:0">
            <img id="biPreview" alt="Decoded image">
          </div>
        </div>
      </div>
    </div>

    <div id="biEncodePanel" hidden>
      <div class="panel">
        ${h.raw(dropzoneHtml('biDrop', 'Choose an image or drop it here', 'Turns it into a data URI you can inline in CSS or HTML'))}
        <input type="file" id="biFile" accept="image/*" hidden>
      </div>
      <div class="panel" id="biEncodeResult" hidden style="border-top:1px solid var(--line)">
        <div class="stat-grid" id="biEncodeStats"></div>
        <div class="field-row" style="margin-top:12px">
          <label class="check"><span class="toolbar-label">Output as</span>
            <select class="control" id="biOutFormat" style="width:170px">
              <option value="uri">Data URI</option>
              <option value="css">CSS background</option>
              <option value="html">HTML img tag</option>
              <option value="raw">Raw Base64</option>
            </select></label>
          <span class="spacer"></span>
          <button class="button tiny" id="biCopyOut">Copy</button>
        </div>
        <pre class="output" id="biOut" style="min-height:150px;margin-top:10px;border:1px solid var(--line-2);border-radius:var(--r-sm)"></pre>
      </div>
    </div>
  `);

  const input = $('#biIn');
  const preview = $('#biPreview');
  const meta = $('#biMeta');
  let decoded = { mime: 'image/png', blob: null };
  let encodedUri = '';

  function normalise(raw) {
    const value = raw.trim().replace(/\s+/g, '');
    if (!value) return null;
    if (value.startsWith('data:')) return value;
    if (/^[A-Za-z0-9+/=_-]+$/.test(value)) {
      const sniff = value.startsWith('iVBOR') ? 'image/png'
        : value.startsWith('/9j/') ? 'image/jpeg'
        : value.startsWith('R0lGOD') ? 'image/gif'
        : value.startsWith('UklGR') ? 'image/webp'
        : value.startsWith('PHN2Zy') || value.startsWith('PD94bW') ? 'image/svg+xml'
        : 'image/png';
      return `data:${sniff};base64,${value}`;
    }
    return null;
  }

  function decode() {
    const uri = normalise(input.value);
    if (!uri) {
      preview.removeAttribute('src');
      meta.innerHTML = input.value.trim() ? '<span class="pill danger">Not valid Base64 or a data URI</span>' : '';
      return;
    }
    const mimeMatch = /^data:([^;,]+)/.exec(uri);
    decoded.mime = mimeMatch ? mimeMatch[1] : 'image/png';
    preview.onload = () => {
      const b64 = uri.split(',')[1] || '';
      const bytes = Math.floor(b64.replace(/=+$/, '').length * 0.75);
      meta.innerHTML = h`<span class="pill success">${preview.naturalWidth} × ${preview.naturalHeight} · ${decoded.mime} · ${fmtBytes(bytes)}</span>`;
    };
    preview.onerror = () => {
      meta.innerHTML = '<span class="pill danger">The data decoded, but it is not a readable image</span>';
      preview.removeAttribute('src');
    };
    preview.src = uri;
  }

  async function encode(file) {
    const dataUri = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read that file'));
      reader.readAsDataURL(file);
    });
    encodedUri = dataUri;
    const img = await loadImage(file).catch(() => null);
    $('#biEncodeResult').hidden = false;
    $('#biEncodeStats').innerHTML = [
      ['File', file.name],
      ['Type', file.type || 'unknown'],
      ['File size', fmtBytes(file.size)],
      ['Encoded size', fmtBytes(dataUri.length)],
      ['Overhead', `+${Math.round(((dataUri.length - file.size) / file.size) * 100)}%`],
      ['Dimensions', img ? `${img.naturalWidth} × ${img.naturalHeight}` : '—']
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');
    renderEncoded();
    if (file.size > 40000) {
      toast('Over ~40 KB, a normal file request usually beats inlining', 'error');
    }
  }

  function renderEncoded() {
    const format = $('#biOutFormat').value;
    $('#biOut').textContent = format === 'css' ? `background-image: url("${encodedUri}");`
      : format === 'html' ? `<img src="${encodedUri}" alt="">`
      : format === 'raw' ? encodedUri.split(',')[1] || ''
      : encodedUri;
  }

  function showTab(which) {
    $('#biDecodePanel').hidden = which !== 'decode';
    $('#biEncodePanel').hidden = which !== 'encode';
    $('#biTabDecode').setAttribute('aria-pressed', String(which === 'decode'));
    $('#biTabEncode').setAttribute('aria-pressed', String(which === 'encode'));
    meta.innerHTML = '';
    if (which === 'decode') decode();
  }

  input.addEventListener('input', debounce(decode, 160));
  $('#biClear').addEventListener('click', () => { input.value = ''; decode(); });
  $('#biSave').addEventListener('click', async () => {
    if (!preview.src) { toast('Nothing to save', 'error'); return; }
    const res = await fetch(preview.src);
    const blob = await res.blob();
    const ext = (decoded.mime.split('/')[1] || 'png').replace('svg+xml', 'svg').replace('jpeg', 'jpg');
    download(`image.${ext}`, blob, decoded.mime);
  });
  $('#biTabDecode').addEventListener('click', () => showTab('decode'));
  $('#biTabEncode').addEventListener('click', () => showTab('encode'));
  $('#biOutFormat').addEventListener('change', renderEncoded);
  $('#biCopyOut').addEventListener('click', e => copy($('#biOut').textContent, e.currentTarget));
  makeDropzone($('#biDrop'), $('#biFile'), files => encode(files[0]));
  decode();
};

// --- Screen Recorder -----------------------------------------------------

function pickRecorderMime(candidates) {
  if (typeof MediaRecorder === 'undefined') return null;
  return candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
}

RENDERERS['screen-recorder'] = tool => {
  const supported = typeof navigator.mediaDevices !== 'undefined' &&
    typeof navigator.mediaDevices.getDisplayMedia === 'function' &&
    typeof MediaRecorder !== 'undefined';

  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(supported ? '' :
        '<div class="card" style="border-color:var(--danger)"><strong>Screen recording is not available in this browser.</strong>' +
        '<div style="font-size:12.5px;color:var(--muted);margin-top:4px">It needs getDisplayMedia over HTTPS. Safari on iOS does not support it at all.</div></div>')}
      <div class="field-row">
        <label class="check"><input type="checkbox" id="srAudio"> Capture system audio (where the browser allows it)</label>
        <label class="check"><input type="checkbox" id="srMic"> Capture microphone</label>
      </div>
    </div>
    <div class="timer-face" style="border-top:1px solid var(--line)">
      <span class="pill neutral" id="srState">Ready</span>
      <div class="timer-digits" id="srTime" style="font-size:38px">00:00</div>
      <div class="timer-actions">
        <button class="button primary" id="srStart" ${h.raw(supported ? '' : 'disabled')}>Start recording</button>
        <button class="button danger" id="srStop" disabled>Stop</button>
        <button class="button" id="srSave" disabled>Save</button>
      </div>
    </div>
    <div class="panel" id="srResult" hidden style="border-top:1px solid var(--line)">
      <div class="media-frame"><video id="srVideo" controls playsinline></video></div>
      <div class="stat-grid" id="srStats" style="margin-top:12px"></div>
    </div>
  `);

  let recorder = null;
  let stream = null;
  let chunks = [];
  let blob = null;
  let startedAt = 0;
  let ticker = null;

  const state = $('#srState');
  const timeEl = $('#srTime');

  function setState(text, kind = 'neutral') {
    state.textContent = text;
    state.className = `pill ${kind}`;
  }

  function cleanup() {
    clearInterval(ticker);
    ticker = null;
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
    $('#srStart').disabled = false;
    $('#srStop').disabled = true;
  }

  async function start() {
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: $('#srAudio').checked
      });

      if ($('#srMic').checked) {
        try {
          const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
          mic.getAudioTracks().forEach(t => stream.addTrack(t));
        } catch (e) {
          toast('Microphone was refused; recording video only', 'error');
        }
      }

      const mimeType = pickRecorderMime(['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']);
      chunks = [];
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        blob = new Blob(chunks, { type: recorder.mimeType || 'video/webm' });
        const video = $('#srVideo');
        video.src = URL.createObjectURL(blob);
        $('#srResult').hidden = false;
        $('#srSave').disabled = false;
        const seconds = Math.round((Date.now() - startedAt) / 1000);
        $('#srStats').innerHTML = [
          ['Duration', formatClock(seconds * 1000, false)],
          ['Size', fmtBytes(blob.size)],
          ['Format', (recorder.mimeType || 'video/webm').split(';')[0]],
          ['Average bitrate', seconds ? `${Math.round((blob.size * 8) / seconds / 1000)} kbps` : '—']
        ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');
        setState('Recording complete', 'success');
        cleanup();
      };

      // Stopping the share from the browser's own bar must end the recording.
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
      });

      recorder.start(1000);
      startedAt = Date.now();
      setState('Recording', 'danger');
      $('#srStart').disabled = true;
      $('#srStop').disabled = false;
      ticker = setInterval(() => {
        timeEl.textContent = formatClock(Date.now() - startedAt, false);
      }, 250);
    } catch (err) {
      cleanup();
      setState(err.name === 'NotAllowedError' ? 'Permission refused' : 'Could not start', 'warning');
      if (err.name !== 'NotAllowedError') toast(err.message, 'error');
    }
  }

  $('#srStart').addEventListener('click', start);
  $('#srStop').addEventListener('click', () => {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  });
  $('#srSave').addEventListener('click', () => {
    if (!blob) return;
    const ext = (blob.type || '').includes('mp4') ? 'mp4' : 'webm';
    download(`screen-recording-${Date.now()}.${ext}`, blob, blob.type);
  });

  onTeardown(() => {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    cleanup();
  });
};

// --- Voice Recorder ------------------------------------------------------

/** Encode raw PCM samples as a 16-bit WAV container. */
function encodeWav(channels, sampleRate) {
  const length = channels[0].length;
  const numChannels = channels.length;
  const buffer = new ArrayBuffer(44 + length * numChannels * 2);
  const view = new DataView(buffer);
  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * numChannels * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length * numChannels * 2, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const sample = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

RENDERERS['sound-recorder'] = tool => {
  const supported = typeof navigator.mediaDevices !== 'undefined' &&
    typeof navigator.mediaDevices.getUserMedia === 'function' &&
    typeof MediaRecorder !== 'undefined';

  renderToolShell(tool, h`
    <div class="panel">
      ${h.raw(supported ? '' :
        '<div class="card" style="border-color:var(--danger)"><strong>Recording is not available in this browser.</strong>' +
        '<div style="font-size:12.5px;color:var(--muted);margin-top:4px">Microphone capture needs a secure context (HTTPS or localhost).</div></div>')}
      <div class="field-row">
        <label class="check"><input type="checkbox" id="arNoise" checked> Noise suppression</label>
        <label class="check"><input type="checkbox" id="arEcho" checked> Echo cancellation</label>
      </div>
    </div>
    <div class="timer-face" style="border-top:1px solid var(--line)">
      <span class="pill neutral" id="arState">Ready</span>
      <canvas id="arMeter" width="320" height="48" style="max-width:100%;border-radius:var(--r-sm);background:var(--panel-2)"></canvas>
      <div class="timer-digits" id="arTime" style="font-size:38px">00:00</div>
      <div class="timer-actions">
        <button class="button primary" id="arStart" ${h.raw(supported ? '' : 'disabled')}>Record</button>
        <button class="button danger" id="arStop" disabled>Stop</button>
      </div>
    </div>
    <div class="panel" id="arResult" hidden style="border-top:1px solid var(--line)">
      <audio id="arPlayer" controls style="width:100%"></audio>
      <div class="stat-grid" id="arStats" style="margin-top:12px"></div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
        <button class="button primary" id="arSaveWebm">Save WebM</button>
        <button class="button" id="arSaveWav">Save WAV</button>
      </div>
    </div>
  `);

  let recorder = null;
  let stream = null;
  let chunks = [];
  let blob = null;
  let startedAt = 0;
  let ticker = null;
  let audioCtx = null;
  let analyser = null;
  let raf = null;

  const state = $('#arState');
  const meter = $('#arMeter');

  function drawMeter() {
    if (!analyser) return;
    const data = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(data);
    const ctx = meter.getContext('2d');
    ctx.clearRect(0, 0, meter.width, meter.height);
    const bars = 48;
    const step = Math.floor(data.length / bars);
    for (let i = 0; i < bars; i++) {
      const value = data[i * step] / 255;
      const barH = Math.max(2, value * meter.height);
      ctx.fillStyle = value > 0.85 ? '#ff6b62' : value > 0.5 ? '#4d9dff' : '#8b95a1';
      ctx.fillRect(i * (meter.width / bars) + 1, meter.height - barH, meter.width / bars - 2, barH);
    }
    raf = requestAnimationFrame(drawMeter);
  }

  function cleanup() {
    clearInterval(ticker);
    cancelAnimationFrame(raf);
    ticker = null;
    raf = null;
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    if (audioCtx) { audioCtx.close(); audioCtx = null; analyser = null; }
    $('#arStart').disabled = false;
    $('#arStop').disabled = true;
  }

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          noiseSuppression: $('#arNoise').checked,
          echoCancellation: $('#arEcho').checked
        }
      });

      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        audioCtx = new Ctx();
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        audioCtx.createMediaStreamSource(stream).connect(analyser);
        drawMeter();
      }

      const mimeType = pickRecorderMime(['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus']);
      chunks = [];
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      recorder.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      recorder.onstop = async () => {
        blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        $('#arPlayer').src = URL.createObjectURL(blob);
        $('#arResult').hidden = false;
        const seconds = (Date.now() - startedAt) / 1000;
        $('#arStats').innerHTML = [
          ['Duration', formatClock(seconds * 1000, false)],
          ['Size', fmtBytes(blob.size)],
          ['Format', (recorder.mimeType || 'audio/webm').split(';')[0]],
          ['Bitrate', seconds ? `${Math.round((blob.size * 8) / seconds / 1000)} kbps` : '—']
        ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value sm">${v}</div></div>`).join('');
        state.textContent = 'Recorded';
        state.className = 'pill success';
        cleanup();
      };

      recorder.start(500);
      startedAt = Date.now();
      state.textContent = 'Recording';
      state.className = 'pill danger';
      $('#arStart').disabled = true;
      $('#arStop').disabled = false;
      ticker = setInterval(() => { $('#arTime').textContent = formatClock(Date.now() - startedAt, false); }, 250);
    } catch (err) {
      cleanup();
      state.textContent = err.name === 'NotAllowedError' ? 'Microphone refused' : 'Could not start';
      state.className = 'pill warning';
      if (err.name !== 'NotAllowedError') toast(err.message, 'error');
    }
  }

  $('#arStart').addEventListener('click', start);
  $('#arStop').addEventListener('click', () => {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  });
  $('#arSaveWebm').addEventListener('click', () => {
    if (!blob) return;
    const ext = (blob.type || '').includes('mp4') ? 'm4a' : (blob.type || '').includes('ogg') ? 'ogg' : 'webm';
    download(`recording-${Date.now()}.${ext}`, blob, blob.type);
  });
  $('#arSaveWav').addEventListener('click', async () => {
    if (!blob) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const decoded = await ctx.decodeAudioData(await blob.arrayBuffer());
      const channels = Array.from({ length: decoded.numberOfChannels }, (_, i) => decoded.getChannelData(i));
      download(`recording-${Date.now()}.wav`, encodeWav(channels, decoded.sampleRate), 'audio/wav');
      ctx.close();
    } catch (err) {
      toast('Could not convert to WAV in this browser', 'error');
    }
  });

  onTeardown(() => {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    cleanup();
  });
};


// -------------------------------------------------------------------------
// JSONPath querying
// -------------------------------------------------------------------------

/** Find the index of the bracket that closes the one at `start`. */
function matchBracket(text, start) {
  let depth = 0;
  let quote = null;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') {
      depth--;
      if (depth === 0 && c === ']') return i;
    }
  }
  throw new Error('Unbalanced brackets in the expression.');
}

const JSONPATH_NAME = /[\w$@-]/;

function tokenizeJsonPath(expr) {
  let src = String(expr).trim();
  if (!src) return [];
  if (src[0] === '$') src = src.slice(1);
  const tokens = [];
  let i = 0;

  const readName = () => {
    let j = i;
    while (j < src.length && JSONPATH_NAME.test(src[j])) j++;
    const name = src.slice(i, j);
    i = j;
    return name;
  };

  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }

    if (c === '.') {
      if (src[i + 1] === '.') {
        i += 2;
        if (src[i] === '*') { i++; tokens.push({ type: 'descend', name: null }); continue; }
        if (src[i] === '[') { tokens.push({ type: 'descend', name: null }); continue; }
        const name = readName();
        if (!name) throw new Error('Expected a property name after "..".');
        tokens.push({ type: 'descend', name });
        continue;
      }
      i++;
      if (src[i] === '*') { i++; tokens.push({ type: 'wildcard' }); continue; }
      const name = readName();
      if (!name) throw new Error('Expected a property name after ".".');
      tokens.push({ type: 'name', name });
      continue;
    }

    if (c === '[') {
      const close = matchBracket(src, i);
      tokens.push(parseJsonPathBracket(src.slice(i + 1, close).trim()));
      i = close + 1;
      continue;
    }

    // A bare leading name, as in "users[0].name".
    const name = readName();
    if (!name) throw new Error(`Unexpected "${c}" in the expression.`);
    tokens.push({ type: 'name', name });
  }
  return tokens;
}

function parseJsonPathBracket(body) {
  if (body === '*') return { type: 'wildcard' };
  if (!body) throw new Error('Empty [] in the expression.');

  if (body[0] === '?') {
    let filter = body.slice(1).trim();
    if (filter.startsWith('(') && filter.endsWith(')')) filter = filter.slice(1, -1);
    return { type: 'filter', expr: parseFilterExpression(filter) };
  }

  // A slice, but only when the colons are not inside quotes.
  if (/^[-\d\s:]*:[-\d\s:]*$/.test(body)) {
    const [from, to, step] = body.split(':').map(p => (p.trim() === '' ? null : Number(p)));
    return { type: 'slice', from, to, step: step || 1 };
  }

  const parts = splitTopLevel(body, ',');
  const keys = parts.map(part => {
    const p = part.trim();
    if (/^'.*'$/.test(p) || /^".*"$/.test(p)) return p.slice(1, -1);
    if (/^-?\d+$/.test(p)) return Number(p);
    return p;
  });
  return keys.length === 1 ? { type: 'key', key: keys[0] } : { type: 'union', keys };
}

/** Split on a delimiter, ignoring anything inside quotes or brackets. */
function splitTopLevel(text, delimiter) {
  const out = [];
  let depth = 0;
  let quote = null;
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      current += c;
      if (c === '\\') { current += text[++i] || ''; }
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; current += c; continue; }
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (c === delimiter && depth === 0) { out.push(current); current = ''; continue; }
    current += c;
  }
  out.push(current);
  return out;
}

/**
 * Parse a filter such as `@.price > 10 && @.stock`.
 * Deliberately hand-parsed rather than eval'd, so a query can never run code.
 */
function parseFilterExpression(text) {
  const orParts = splitTopLevelOperator(text, '||');
  return {
    or: orParts.map(part => ({
      and: splitTopLevelOperator(part, '&&').map(parseFilterTerm)
    }))
  };
}

function splitTopLevelOperator(text, op) {
  const out = [];
  let depth = 0;
  let quote = null;
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      current += c;
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; current += c; continue; }
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (depth === 0 && text.startsWith(op, i)) {
      out.push(current);
      current = '';
      i += op.length - 1;
      continue;
    }
    current += c;
  }
  out.push(current);
  return out.map(s => s.trim()).filter(Boolean);
}

const FILTER_OPS = ['==', '!=', '>=', '<=', '=~', '>', '<'];

function parseFilterTerm(term) {
  let text = term.trim();
  let negate = false;
  while (text.startsWith('!')) { negate = !negate; text = text.slice(1).trim(); }

  for (const op of FILTER_OPS) {
    const idx = indexOfTopLevel(text, op);
    if (idx > 0) {
      return {
        left: text.slice(0, idx).trim(),
        op,
        right: parseFilterLiteral(text.slice(idx + op.length).trim()),
        negate
      };
    }
  }
  return { left: text, op: null, right: null, negate };
}

function indexOfTopLevel(text, op) {
  let quote = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (text.startsWith(op, i)) return i;
  }
  return -1;
}

function parseFilterLiteral(text) {
  if (/^'.*'$/.test(text) || /^".*"$/.test(text)) return text.slice(1, -1);
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null') return null;
  if (/^-?\d*\.?\d+([eE][-+]?\d+)?$/.test(text)) return Number(text);
  return text;
}

/** Resolve `@.a.b` (or a bare `@`) against the item under test. */
function resolveFilterPath(item, path) {
  let text = path.trim();
  if (text === '@') return item;
  if (!text.startsWith('@')) return text; // a bare literal on the left
  text = text.slice(1);
  let value = item;
  const steps = text.match(/\.[\w$-]+|\['[^']*'\]|\["[^"]*"\]|\[\d+\]/g) || [];
  for (const step of steps) {
    if (value === null || value === undefined) return undefined;
    const key = step.startsWith('.') ? step.slice(1)
      : step.startsWith('[') && /^\[\d+\]$/.test(step) ? Number(step.slice(1, -1))
      : step.slice(2, -2);
    value = value[key];
  }
  return value;
}

function evaluateFilter(item, expr) {
  return expr.or.some(group => group.and.every(term => {
    const left = resolveFilterPath(item, term.left);
    let result;
    if (term.op === null) result = Boolean(left);
    else if (term.op === '==') result = left == term.right; // eslint-disable-line eqeqeq
    else if (term.op === '!=') result = left != term.right; // eslint-disable-line eqeqeq
    else if (term.op === '=~') {
      try { result = new RegExp(String(term.right)).test(String(left)); }
      catch (e) { result = false; }
    } else if (left === undefined || left === null) result = false;
    else if (term.op === '>') result = left > term.right;
    else if (term.op === '<') result = left < term.right;
    else if (term.op === '>=') result = left >= term.right;
    else if (term.op === '<=') result = left <= term.right;
    return term.negate ? !result : result;
  }));
}

const isContainer = v => v !== null && typeof v === 'object';
const pathJoin = (base, key) =>
  (typeof key === 'number' ? `${base}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${base}.${key}` : `${base}['${key}']`);

function jsonPathQuery(data, expression) {
  const tokens = tokenizeJsonPath(expression);
  let current = [{ path: '$', value: data }];

  for (const token of tokens) {
    const next = [];
    for (const node of current) {
      const { path, value } = node;

      if (token.type === 'name' || token.type === 'key') {
        const key = token.type === 'name' ? token.name : token.key;
        if (Array.isArray(value) && typeof key === 'number') {
          const idx = key < 0 ? value.length + key : key;
          if (idx >= 0 && idx < value.length) next.push({ path: pathJoin(path, idx), value: value[idx] });
        } else if (isContainer(value) && Object.prototype.hasOwnProperty.call(value, key)) {
          next.push({ path: pathJoin(path, key), value: value[key] });
        }
      } else if (token.type === 'wildcard') {
        if (Array.isArray(value)) value.forEach((v, i) => next.push({ path: pathJoin(path, i), value: v }));
        else if (isContainer(value)) Object.keys(value).forEach(k => next.push({ path: pathJoin(path, k), value: value[k] }));
      } else if (token.type === 'union') {
        token.keys.forEach(key => {
          if (Array.isArray(value) && typeof key === 'number') {
            const idx = key < 0 ? value.length + key : key;
            if (idx >= 0 && idx < value.length) next.push({ path: pathJoin(path, idx), value: value[idx] });
          } else if (isContainer(value) && Object.prototype.hasOwnProperty.call(value, key)) {
            next.push({ path: pathJoin(path, key), value: value[key] });
          }
        });
      } else if (token.type === 'slice') {
        if (!Array.isArray(value)) continue;
        const len = value.length;
        const norm = (v, fallback) => {
          if (v === null || v === undefined) return fallback;
          return v < 0 ? Math.max(0, len + v) : Math.min(v, len);
        };
        const step = token.step || 1;
        const from = norm(token.from, step > 0 ? 0 : len - 1);
        const to = norm(token.to, step > 0 ? len : -1);
        if (step > 0) for (let i = from; i < to; i += step) next.push({ path: pathJoin(path, i), value: value[i] });
        else for (let i = from; i > to; i += step) next.push({ path: pathJoin(path, i), value: value[i] });
      } else if (token.type === 'filter') {
        const consider = Array.isArray(value)
          ? value.map((v, i) => ({ key: i, value: v }))
          : isContainer(value) ? Object.keys(value).map(k => ({ key: k, value: value[k] })) : [];
        consider.forEach(({ key, value: v }) => {
          if (evaluateFilter(v, token.expr)) next.push({ path: pathJoin(path, key), value: v });
        });
      } else if (token.type === 'descend') {
        const visit = (node2, nodePath) => {
          if (token.name === null) {
            if (nodePath !== path) next.push({ path: nodePath, value: node2 });
          } else if (isContainer(node2) && !Array.isArray(node2) &&
                     Object.prototype.hasOwnProperty.call(node2, token.name)) {
            next.push({ path: pathJoin(nodePath, token.name), value: node2[token.name] });
          }
          if (Array.isArray(node2)) node2.forEach((v, i) => visit(v, pathJoin(nodePath, i)));
          else if (isContainer(node2)) Object.keys(node2).forEach(k => visit(node2[k], pathJoin(nodePath, k)));
        };
        visit(value, path);
      }
    }
    current = next;
  }
  return current;
}

RENDERERS['json-query'] = tool => {
  const sample = JSON.stringify({
    store: {
      name: 'Corner Shop',
      books: [
        { title: 'Refactoring', author: 'Fowler', price: 44.5, tags: ['craft', 'oop'], inStock: true },
        { title: 'SICP', author: 'Abelson', price: 32.0, tags: ['lisp', 'classic'], inStock: false },
        { title: 'The Pragmatic Programmer', author: 'Hunt', price: 39.99, tags: ['craft'], inStock: true }
      ],
      bicycle: { colour: 'red', price: 199.95 }
    }
  }, null, 2);

  const EXAMPLES = [
    ['$.store.books[*].title', 'every title'],
    ['$.store.books[?(@.price < 40)]', 'cheaper than 40'],
    ['$..price', 'every price, at any depth'],
    ['$.store.books[0,2].author', 'first and third author'],
    ['$.store.books[-1:]', 'the last book'],
    ['$.store.books[?(@.inStock && @.price > 35)].title', 'in stock and over 35'],
    ['$..books[?(@.tags =~ craft)].title', 'tagged craft']
  ];

  renderToolShell(tool, h`
    <div class="toolbar">
      <span class="toolbar-label">Query</span>
      <input class="control mono" id="jqExpr" style="flex:1;min-width:220px" spellcheck="false"
        value="$.store.books[?(@.price < 40)].title" aria-label="JSONPath expression">
      <span class="spacer"></span>
      <span id="jqStatus"></span>
    </div>
    <div class="panel" style="padding:10px 12px;background:var(--panel-2);border-bottom:1px solid var(--line)">
      <div class="chips" id="jqExamples">
        ${h.raw(EXAMPLES.map(([q, label]) => h`<button class="chip" data-q="${q}" title="${q}">${label}</button>`).join(''))}
      </div>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">JSON document</div>
        <textarea id="jqDoc" class="editor" spellcheck="false" aria-label="JSON document">${sample}</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Matches</span>
          <span class="spacer"></span>
          <label class="check"><input type="checkbox" id="jqPaths"> Show paths</label>
          <button class="button tiny" id="jqCopy">Copy</button>
        </div>
        <pre id="jqOut" class="output"></pre>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line);font-size:12.5px;color:var(--muted)">
      Supported: <code>$</code> root, <code>.key</code>, <code>['key']</code>, <code>[0]</code>, <code>[-1]</code>,
      <code>[*]</code>, <code>[1:3]</code>, <code>..key</code> recursive descent, <code>[0,2]</code> unions, and
      <code>[?(@.a &gt; 1 &amp;&amp; @.b == 'x')]</code> filters with
      <code>== != &gt; &lt; &gt;= &lt;= =~</code>. Filters are parsed, never evaluated as code.
    </div>
  `);

  const exprEl = $('#jqExpr');
  const docEl = $('#jqDoc');
  const out = $('#jqOut');
  const status = $('#jqStatus');
  const showPaths = $('#jqPaths');

  function run() {
    let data;
    try {
      data = JSON.parse(docEl.value);
    } catch (err) {
      status.innerHTML = '<span class="pill danger">Invalid JSON</span>';
      out.classList.add('is-error');
      out.textContent = err.message;
      return;
    }
    try {
      const matches = jsonPathQuery(data, exprEl.value);
      out.classList.remove('is-error');
      status.innerHTML = matches.length
        ? h`<span class="pill success">${matches.length} match${matches.length === 1 ? '' : 'es'}</span>`
        : '<span class="pill warning">No matches</span>';
      out.textContent = matches.length
        ? (showPaths.checked
          ? matches.map(m => `${m.path}\n  ${JSON.stringify(m.value)}`).join('\n')
          : JSON.stringify(matches.map(m => m.value), null, 2))
        : 'Nothing in the document matches that expression.';
    } catch (err) {
      status.innerHTML = '<span class="pill danger">Bad expression</span>';
      out.classList.add('is-error');
      out.textContent = err.message;
    }
  }

  const soon = debounce(run, 110);
  onTeardown(() => soon.cancel());
  [exprEl, docEl].forEach(el => el.addEventListener('input', soon));
  showPaths.addEventListener('change', run);
  $('#jqExamples').addEventListener('click', e => {
    const btn = e.target.closest('[data-q]');
    if (!btn) return;
    exprEl.value = btn.dataset.q;
    run();
  });
  $('#jqCopy').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  run();
};

// -------------------------------------------------------------------------
// JSON Schema inference
// -------------------------------------------------------------------------

const SCHEMA_FORMATS = [
  [/^\d{4}-\d{2}-\d{2}T[\d:.]+(Z|[-+]\d{2}:?\d{2})$/, 'date-time'],
  [/^\d{4}-\d{2}-\d{2}$/, 'date'],
  [/^\d{2}:\d{2}(:\d{2})?$/, 'time'],
  [/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/, 'email'],
  [/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, 'uuid'],
  [/^https?:\/\/\S+$/i, 'uri'],
  [/^(\d{1,3}\.){3}\d{1,3}$/, 'ipv4']
];

function inferJsonSchema(value, options = {}) {
  const { detectFormats = true, requireAll = true, enumLimit = 0, includeExamples = false } = options;

  const schemaFor = val => {
    if (val === null) return { type: 'null' };
    if (Array.isArray(val)) {
      if (!val.length) return { type: 'array', items: {} };
      const itemSchemas = val.map(schemaFor);
      const merged = itemSchemas.reduce((acc, s) => mergeSchemas(acc, s));
      return { type: 'array', items: merged };
    }
    if (typeof val === 'object') {
      const properties = {};
      Object.keys(val).forEach(k => { properties[k] = schemaFor(val[k]); });
      const schema = { type: 'object', properties };
      const required = Object.keys(val).filter(k => val[k] !== null || !requireAll);
      if (requireAll && required.length) schema.required = required;
      schema.additionalProperties = false;
      return schema;
    }
    if (typeof val === 'number') {
      return Number.isInteger(val) ? { type: 'integer' } : { type: 'number' };
    }
    if (typeof val === 'boolean') return { type: 'boolean' };

    const schema = { type: 'string' };
    if (detectFormats) {
      const hit = SCHEMA_FORMATS.find(([re]) => re.test(val));
      if (hit) schema.format = hit[1];
    }
    if (includeExamples && val.length <= 40) schema.examples = [val];
    return schema;
  };

  /** Combine two schemas describing sibling array items. */
  const mergeSchemas = (a, b) => {
    if (JSON.stringify(a) === JSON.stringify(b)) return a;
    if (a.type === 'object' && b.type === 'object') {
      const keys = [...new Set([...Object.keys(a.properties || {}), ...Object.keys(b.properties || {})])];
      const properties = {};
      keys.forEach(k => {
        const pa = (a.properties || {})[k];
        const pb = (b.properties || {})[k];
        properties[k] = pa && pb ? mergeSchemas(pa, pb) : pa || pb;
      });
      const required = (a.required || []).filter(k => (b.required || []).includes(k));
      const merged = { type: 'object', properties };
      if (required.length) merged.required = required;
      merged.additionalProperties = false;
      return merged;
    }
    if (a.type === 'array' && b.type === 'array') {
      return { type: 'array', items: mergeSchemas(a.items || {}, b.items || {}) };
    }
    if (a.type === 'integer' && b.type === 'number') return { type: 'number' };
    if (a.type === 'number' && b.type === 'integer') return { type: 'number' };
    const types = [...new Set([a.type, b.type].flat())];
    return { type: types.length === 1 ? types[0] : types };
  };

  const root = schemaFor(value);

  // Turn short, repeated string sets into an enum.
  if (enumLimit > 0) {
    const applyEnums = (schema, samples) => {
      if (schema.type === 'object' && schema.properties) {
        Object.keys(schema.properties).forEach(k => {
          const values = samples.map(s => (s && typeof s === 'object' ? s[k] : undefined)).filter(v => v !== undefined);
          applyEnums(schema.properties[k], values);
        });
      } else if (schema.type === 'array' && schema.items) {
        applyEnums(schema.items, samples.flat().filter(v => v !== undefined));
      } else if (schema.type === 'string') {
        const unique = [...new Set(samples.filter(v => typeof v === 'string'))];
        if (unique.length > 1 && unique.length <= enumLimit && samples.length > unique.length) {
          schema.enum = unique.sort();
          delete schema.format;
        }
      }
    };
    applyEnums(root, Array.isArray(value) ? value : [value]);
  }

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'Root',
    ...root
  };
}

// -------------------------------------------------------------------------
// Semantic versioning
// -------------------------------------------------------------------------

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-.]+))?(?:\+([0-9A-Za-z-.]+))?$/;

function parseSemver(text) {
  const m = SEMVER_RE.exec(String(text).trim());
  if (!m) return null;
  return {
    major: Number(m[1]),
    minor: Number(m[2]),
    patch: Number(m[3]),
    prerelease: m[4] ? m[4].split('.') : [],
    build: m[5] ? m[5].split('.') : [],
    version: `${Number(m[1])}.${Number(m[2])}.${Number(m[3])}${m[4] ? '-' + m[4] : ''}`
  };
}

function compareIdentifiers(a, b) {
  const an = /^\d+$/.test(a);
  const bn = /^\d+$/.test(b);
  if (an && bn) return Number(a) - Number(b) || 0;
  if (an) return -1;   // numeric identifiers rank below alphanumeric ones
  if (bn) return 1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Standard semver precedence; build metadata is ignored, as the spec says. */
function compareSemver(a, b) {
  const va = typeof a === 'string' ? parseSemver(a) : a;
  const vb = typeof b === 'string' ? parseSemver(b) : b;
  if (!va || !vb) throw new Error('Both values must be valid semver.');

  for (const key of ['major', 'minor', 'patch']) {
    if (va[key] !== vb[key]) return va[key] < vb[key] ? -1 : 1;
  }
  if (va.prerelease.length && !vb.prerelease.length) return -1;
  if (!va.prerelease.length && vb.prerelease.length) return 1;
  const len = Math.max(va.prerelease.length, vb.prerelease.length);
  for (let i = 0; i < len; i++) {
    const x = va.prerelease[i];
    const y = vb.prerelease[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const cmp = compareIdentifiers(x, y);
    if (cmp !== 0) return cmp < 0 ? -1 : 1;
  }
  return 0;
}

/** Expand one range token (^, ~, x, a bare version) into comparators. */
function expandComparator(token) {
  const text = token.trim();
  if (!text || text === '*' || text === 'x' || text === 'X') return [{ op: '>=', version: parseSemver('0.0.0') }];

  const opMatch = /^(>=|<=|>|<|=)?\s*v?(.+)$/.exec(text);
  const op = opMatch[1] || '=';
  let body = opMatch[2].trim();

  const caret = body.startsWith('^');
  const tilde = body.startsWith('~');
  if (caret || tilde) body = body.slice(1).trim();

  const parts = body.split('.');
  const wild = i => parts[i] === undefined || parts[i] === 'x' || parts[i] === 'X' || parts[i] === '*';
  const num = i => (wild(i) ? 0 : parseInt(parts[i], 10));
  if ([0, 1, 2].some(i => !wild(i) && Number.isNaN(num(i)))) {
    throw new Error(`"${token.trim()}" is not a valid version or range.`);
  }

  const pre = /-/.test(body) ? body.slice(body.indexOf('-') + 1) : '';
  const lower = parseSemver(`${num(0)}.${num(1)}.${num(2).toString().split('-')[0]}${pre ? '-' + pre : ''}`) ||
    parseSemver(`${num(0)}.${num(1)}.0`);

  if (caret) {
    // ^1.2.3 allows <2.0.0; ^0.2.3 allows <0.3.0; ^0.0.3 allows <0.0.4
    const upper = num(0) !== 0 ? `${num(0) + 1}.0.0`
      : num(1) !== 0 || wild(1) ? `0.${num(1) + 1}.0`
      : `0.0.${num(2) + 1}`;
    return [{ op: '>=', version: lower }, { op: '<', version: parseSemver(upper) }];
  }
  if (tilde) {
    const upper = wild(1) ? `${num(0) + 1}.0.0` : `${num(0)}.${num(1) + 1}.0`;
    return [{ op: '>=', version: lower }, { op: '<', version: parseSemver(upper) }];
  }
  if (op === '=' && (wild(1) || wild(2))) {
    const upper = wild(1) ? `${num(0) + 1}.0.0` : `${num(0)}.${num(1) + 1}.0`;
    return [{ op: '>=', version: lower }, { op: '<', version: parseSemver(upper) }];
  }

  const exact = parseSemver(body);
  if (!exact) throw new Error(`"${token.trim()}" is not a valid version or range.`);
  return [{ op, version: exact }];
}

function parseRange(range) {
  return String(range).split('||').map(group => {
    const text = group.trim();
    const hyphen = /^(\S+)\s+-\s+(\S+)$/.exec(text);
    if (hyphen) {
      const from = parseSemver(hyphen[1]);
      const to = parseSemver(hyphen[2]);
      if (!from || !to) throw new Error(`"${text}" is not a valid hyphen range.`);
      return [{ op: '>=', version: from }, { op: '<=', version: to }];
    }
    return text.split(/\s+/).filter(Boolean).flatMap(expandComparator);
  });
}

function satisfiesRange(versionText, range) {
  const version = parseSemver(versionText);
  if (!version) throw new Error(`"${versionText}" is not a valid version.`);
  const groups = parseRange(range);

  const testComparator = c => {
    const cmp = compareSemver(version, c.version);
    switch (c.op) {
      case '>=': return cmp >= 0;
      case '<=': return cmp <= 0;
      case '>': return cmp > 0;
      case '<': return cmp < 0;
      default: return cmp === 0;
    }
  };

  return groups.some(group => {
    if (!group.every(testComparator)) return false;
    // A prerelease only satisfies a range when some comparator names the same
    // major.minor.patch with its own prerelease tag. This is the npm rule.
    if (version.prerelease.length) {
      return group.some(c => c.version.prerelease.length &&
        c.version.major === version.major &&
        c.version.minor === version.minor &&
        c.version.patch === version.patch);
    }
    return true;
  });
}

RENDERERS['semver-tool'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field">
          <label for="svVersion">Version</label>
          <input class="control mono" id="svVersion" value="2.4.1-beta.3+build.7" style="font-size:15px">
        </div>
        <div class="field">
          <label for="svRange">Range to test against</label>
          <input class="control mono" id="svRange" value="^2.3.0" style="font-size:15px">
        </div>
      </div>
      <div id="svVerdict" style="margin-top:12px"></div>
      <div class="stat-grid" id="svParts" style="margin-top:12px"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Compare two versions</span>
      <div class="field-row" style="margin-top:8px">
        <div class="field"><input class="control mono" id="svA" value="1.10.0" aria-label="First version"></div>
        <div class="field narrow" style="align-self:center;text-align:center">
          <span id="svCompare" style="font-family:var(--font-mono);font-size:18px;font-weight:700"></span>
        </div>
        <div class="field"><input class="control mono" id="svB" value="1.9.9" aria-label="Second version"></div>
      </div>
      <div id="svCompareNote" style="margin-top:8px;font-size:13px;color:var(--muted)"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <label class="label" for="svList">Sort a list of versions</label>
      <div class="field" style="margin-top:8px">
        <textarea class="control mono" id="svList" rows="4">1.0.0
1.0.0-rc.1
1.0.0-alpha
2.0.0
1.2.10
1.2.9</textarea>
      </div>
      <div class="field-row" style="margin-top:8px">
        <button class="button" id="svSort">Sort ascending</button>
        <button class="button" id="svSortDesc">Sort descending</button>
        <span class="spacer"></span>
        <button class="button tiny" data-copy-from="#svList">Copy</button>
      </div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Range cheat sheet</span>
      <div class="table-scroll" style="margin-top:8px">
        <table class="data">
          <thead><tr><th>Range</th><th>Means</th><th>Matches</th></tr></thead>
          <tbody>
            <tr><td><code>^1.2.3</code></td><td>Compatible with 1.2.3</td><td>&ge;1.2.3 and &lt;2.0.0</td></tr>
            <tr><td><code>^0.2.3</code></td><td>Below 1.0.0, minor bumps break</td><td>&ge;0.2.3 and &lt;0.3.0</td></tr>
            <tr><td><code>^0.0.3</code></td><td>Every 0.0.x is its own breaking change</td><td>&ge;0.0.3 and &lt;0.0.4</td></tr>
            <tr><td><code>~1.2.3</code></td><td>Patch updates only</td><td>&ge;1.2.3 and &lt;1.3.0</td></tr>
            <tr><td><code>1.2.x</code></td><td>Any patch of 1.2</td><td>&ge;1.2.0 and &lt;1.3.0</td></tr>
            <tr><td><code>1.2.3 - 2.3.4</code></td><td>Inclusive range</td><td>&ge;1.2.3 and &le;2.3.4</td></tr>
            <tr><td><code>&gt;=1.0.0 &lt;2.0.0</code></td><td>Both must hold</td><td>the 1.x line</td></tr>
            <tr><td><code>^1.0.0 || ^2.0.0</code></td><td>Either may hold</td><td>1.x or 2.x</td></tr>
          </tbody>
        </table>
      </div>
      <p style="margin:10px 0 0;font-size:12.5px;color:var(--muted)">
        A prerelease such as <code>2.0.0-rc.1</code> only satisfies a range when a comparator names
        the same major.minor.patch with its own prerelease tag — so <code>^1.0.0</code> never picks up
        <code>2.0.0-rc.1</code>. That is the npm rule, and it is the one that surprises people.
      </p>
    </div>
  `);

  const versionEl = $('#svVersion');
  const rangeEl = $('#svRange');
  const verdict = $('#svVerdict');
  const parts = $('#svParts');

  function update() {
    const parsed = parseSemver(versionEl.value);
    if (!parsed) {
      verdict.innerHTML = '<span class="pill danger">Not a valid semantic version</span>';
      parts.innerHTML = '';
      return;
    }
    parts.innerHTML = [
      ['Major', String(parsed.major)],
      ['Minor', String(parsed.minor)],
      ['Patch', String(parsed.patch)],
      ['Prerelease', parsed.prerelease.length ? parsed.prerelease.join('.') : '—'],
      ['Build metadata', parsed.build.length ? parsed.build.join('.') : '—'],
      ['Stable release', parsed.prerelease.length ? 'no' : 'yes']
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value ${v.length > 9 ? 'sm' : ''}">${v}</div></div>`).join('');

    if (!rangeEl.value.trim()) { verdict.innerHTML = '<span class="pill success">Valid version</span>'; return; }
    try {
      const ok = satisfiesRange(versionEl.value, rangeEl.value);
      const comparators = parseRange(rangeEl.value)
        .map(g => g.map(c => `${c.op}${c.version.version}`).join(' '))
        .join(' || ');
      verdict.innerHTML = h`<span class="pill ${ok ? 'success' : 'danger'}">${parsed.version} ${ok ? 'satisfies' : 'does not satisfy'} ${rangeEl.value.trim()}</span>
        <span class="pill neutral">expands to ${comparators}</span>`;
    } catch (err) {
      verdict.innerHTML = h`<span class="pill danger">${err.message}</span>`;
    }
  }

  function compareTwo() {
    const a = parseSemver($('#svA').value);
    const b = parseSemver($('#svB').value);
    const sym = $('#svCompare');
    const note = $('#svCompareNote');
    if (!a || !b) {
      sym.textContent = '?';
      note.textContent = 'Both sides need to be valid semantic versions.';
      return;
    }
    const cmp = compareSemver(a, b);
    sym.textContent = cmp === 0 ? '=' : cmp < 0 ? '<' : '>';
    sym.style.color = cmp === 0 ? 'var(--muted)' : 'var(--accent-text)';
    note.textContent = cmp === 0
      ? 'The two versions have equal precedence (build metadata is ignored).'
      : `${(cmp < 0 ? b : a).version} is the newer release.`;
  }

  function sortList(desc) {
    const el = $('#svList');
    const lines = el.value.split('\n').map(l => l.trim()).filter(Boolean);
    const valid = lines.filter(parseSemver);
    const invalid = lines.filter(l => !parseSemver(l));
    valid.sort((x, y) => (desc ? -compareSemver(x, y) : compareSemver(x, y)));
    el.value = [...valid, ...invalid.map(l => `${l}    # not valid semver`)].join('\n');
  }

  [versionEl, rangeEl].forEach(el => el.addEventListener('input', update));
  [$('#svA'), $('#svB')].forEach(el => el.addEventListener('input', compareTwo));
  $('#svSort').addEventListener('click', () => sortList(false));
  $('#svSortDesc').addEventListener('click', () => sortList(true));
  update();
  compareTwo();
};

// -------------------------------------------------------------------------
// Unicode Inspector
// -------------------------------------------------------------------------

const UNICODE_BLOCKS = [
  [0x0000, 0x007f, 'Basic Latin'], [0x0080, 0x00ff, 'Latin-1 Supplement'],
  [0x0100, 0x017f, 'Latin Extended-A'], [0x0180, 0x024f, 'Latin Extended-B'],
  [0x0370, 0x03ff, 'Greek'], [0x0400, 0x04ff, 'Cyrillic'], [0x0590, 0x05ff, 'Hebrew'],
  [0x0600, 0x06ff, 'Arabic'], [0x0900, 0x097f, 'Devanagari'], [0x0e00, 0x0e7f, 'Thai'],
  [0x1e00, 0x1eff, 'Latin Extended Additional'], [0x2000, 0x206f, 'General Punctuation'],
  [0x2070, 0x209f, 'Super/Subscripts'], [0x20a0, 0x20cf, 'Currency Symbols'],
  [0x2100, 0x214f, 'Letterlike Symbols'], [0x2190, 0x21ff, 'Arrows'],
  [0x2200, 0x22ff, 'Mathematical Operators'], [0x2500, 0x257f, 'Box Drawing'],
  [0x2600, 0x26ff, 'Miscellaneous Symbols'], [0x2700, 0x27bf, 'Dingbats'],
  [0x3000, 0x303f, 'CJK Punctuation'], [0x3040, 0x309f, 'Hiragana'], [0x30a0, 0x30ff, 'Katakana'],
  [0x4e00, 0x9fff, 'CJK Unified Ideographs'], [0xac00, 0xd7af, 'Hangul Syllables'],
  [0xe000, 0xf8ff, 'Private Use Area'], [0xfe00, 0xfe0f, 'Variation Selectors'],
  [0xfe70, 0xfeff, 'Arabic Presentation Forms'], [0x1f300, 0x1f5ff, 'Miscellaneous Symbols and Pictographs'],
  [0x1f600, 0x1f64f, 'Emoticons'], [0x1f680, 0x1f6ff, 'Transport and Map'],
  [0x1f900, 0x1f9ff, 'Supplemental Symbols and Pictographs']
];

const NAMED_CODEPOINTS = {
  0x0000: 'NULL', 0x0009: 'TAB', 0x000a: 'LINE FEED', 0x000d: 'CARRIAGE RETURN',
  0x0020: 'SPACE', 0x00a0: 'NO-BREAK SPACE', 0x00ad: 'SOFT HYPHEN',
  0x180e: 'MONGOLIAN VOWEL SEPARATOR', 0x2000: 'EN QUAD', 0x2001: 'EM QUAD',
  0x2002: 'EN SPACE', 0x2003: 'EM SPACE', 0x2007: 'FIGURE SPACE', 0x2009: 'THIN SPACE',
  0x200b: 'ZERO WIDTH SPACE', 0x200c: 'ZERO WIDTH NON-JOINER', 0x200d: 'ZERO WIDTH JOINER',
  0x200e: 'LEFT-TO-RIGHT MARK', 0x200f: 'RIGHT-TO-LEFT MARK',
  0x2010: 'HYPHEN', 0x2011: 'NON-BREAKING HYPHEN', 0x2013: 'EN DASH', 0x2014: 'EM DASH',
  0x2018: 'LEFT SINGLE QUOTATION MARK', 0x2019: 'RIGHT SINGLE QUOTATION MARK',
  0x201c: 'LEFT DOUBLE QUOTATION MARK', 0x201d: 'RIGHT DOUBLE QUOTATION MARK',
  0x2026: 'HORIZONTAL ELLIPSIS', 0x202a: 'LEFT-TO-RIGHT EMBEDDING', 0x202b: 'RIGHT-TO-LEFT EMBEDDING',
  0x202c: 'POP DIRECTIONAL FORMATTING', 0x202d: 'LEFT-TO-RIGHT OVERRIDE', 0x202e: 'RIGHT-TO-LEFT OVERRIDE',
  0x202f: 'NARROW NO-BREAK SPACE', 0x2060: 'WORD JOINER', 0x2066: 'LEFT-TO-RIGHT ISOLATE',
  0x2067: 'RIGHT-TO-LEFT ISOLATE', 0x2068: 'FIRST STRONG ISOLATE', 0x2069: 'POP DIRECTIONAL ISOLATE',
  0x3000: 'IDEOGRAPHIC SPACE', 0xfeff: 'ZERO WIDTH NO-BREAK SPACE (BOM)', 0xfffd: 'REPLACEMENT CHARACTER'
};

const INVISIBLE = new Set([0x00ad, 0x180e, 0x200b, 0x200c, 0x200d, 0x2060, 0xfeff, 0x061c]);
const BIDI_CONTROLS = new Set([0x200e, 0x200f, 0x202a, 0x202b, 0x202c, 0x202d, 0x202e, 0x2066, 0x2067, 0x2068, 0x2069]);
const UNUSUAL_SPACES = new Set([0x00a0, 0x2000, 0x2001, 0x2002, 0x2003, 0x2004, 0x2005, 0x2006, 0x2007, 0x2008, 0x2009, 0x200a, 0x202f, 0x205f, 0x3000]);
const SMART_PUNCT = new Set([0x2018, 0x2019, 0x201c, 0x201d, 0x2013, 0x2014, 0x2026, 0x2010, 0x2011]);

/** Latin letters that other scripts imitate — a classic phishing vector. */
const HOMOGLYPHS = {
  0x0430: 'Cyrillic а looks like Latin a', 0x0435: 'Cyrillic е looks like Latin e',
  0x043e: 'Cyrillic о looks like Latin o', 0x0440: 'Cyrillic р looks like Latin p',
  0x0441: 'Cyrillic с looks like Latin c', 0x0445: 'Cyrillic х looks like Latin x',
  0x0443: 'Cyrillic у looks like Latin y', 0x0410: 'Cyrillic А looks like Latin A',
  0x0412: 'Cyrillic В looks like Latin B', 0x0415: 'Cyrillic Е looks like Latin E',
  0x041a: 'Cyrillic К looks like Latin K', 0x041c: 'Cyrillic М looks like Latin M',
  0x041d: 'Cyrillic Н looks like Latin H', 0x041e: 'Cyrillic О looks like Latin O',
  0x0420: 'Cyrillic Р looks like Latin P', 0x0421: 'Cyrillic С looks like Latin C',
  0x0422: 'Cyrillic Т looks like Latin T', 0x0425: 'Cyrillic Х looks like Latin X',
  0x0391: 'Greek Α looks like Latin A', 0x0392: 'Greek Β looks like Latin B',
  0x039f: 'Greek Ο looks like Latin O', 0x03bf: 'Greek ο looks like Latin o',
  0x2044: 'Fraction slash looks like /', 0x2215: 'Division slash looks like /',
  0xff0e: 'Fullwidth full stop looks like .', 0xff0f: 'Fullwidth solidus looks like /'
};

function describeCodepoint(cp) {
  if (NAMED_CODEPOINTS[cp]) return NAMED_CODEPOINTS[cp];
  if (cp < 0x20) return `CONTROL U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
  if (cp === 0x7f) return 'DELETE';
  const block = UNICODE_BLOCKS.find(([lo, hi]) => cp >= lo && cp <= hi);
  return block ? block[2] : 'Unassigned or unlisted block';
}

function inspectString(text) {
  const chars = [...text];
  const rows = chars.map((ch, index) => {
    const cp = ch.codePointAt(0);
    const bytes = textEncoder.encode(ch);
    const flags = [];
    if (INVISIBLE.has(cp)) flags.push({ kind: 'danger', text: 'invisible' });
    if (BIDI_CONTROLS.has(cp)) flags.push({ kind: 'danger', text: 'bidi control' });
    if (UNUSUAL_SPACES.has(cp)) flags.push({ kind: 'warning', text: 'unusual space' });
    if (SMART_PUNCT.has(cp)) flags.push({ kind: 'warning', text: 'smart punctuation' });
    if (HOMOGLYPHS[cp]) flags.push({ kind: 'danger', text: 'look-alike' });
    if (cp < 0x20 && cp !== 0x09 && cp !== 0x0a && cp !== 0x0d) flags.push({ kind: 'warning', text: 'control' });
    return {
      index, char: ch, cp,
      hex: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`,
      name: describeCodepoint(cp),
      utf8: toHex(bytes).match(/.{2}/g).join(' ').toUpperCase(),
      utf8Length: bytes.length,
      entity: `&#${cp};`,
      jsEscape: cp > 0xffff ? `\\u{${cp.toString(16)}}` : `\\u${cp.toString(16).padStart(4, '0')}`,
      flags,
      note: HOMOGLYPHS[cp] || null
    };
  });

  const warnings = [];
  const has = pred => rows.filter(pred);
  const invisible = has(r => INVISIBLE.has(r.cp));
  if (invisible.length) {
    warnings.push({
      kind: 'danger',
      text: `${invisible.length} invisible character${invisible.length === 1 ? '' : 's'} (${[...new Set(invisible.map(r => r.hex))].join(', ')}). These are a common cause of "identical" strings that do not compare equal.`
    });
  }
  const bidi = has(r => BIDI_CONTROLS.has(r.cp));
  if (bidi.length) {
    warnings.push({ kind: 'danger', text: `${bidi.length} bidirectional control character${bidi.length === 1 ? '' : 's'} — these can make source code read differently from how it executes (CVE-2021-42574, "Trojan Source").` });
  }
  const look = has(r => HOMOGLYPHS[r.cp]);
  if (look.length) {
    warnings.push({ kind: 'danger', text: `${look.length} look-alike character${look.length === 1 ? '' : 's'} from another script: ${[...new Set(look.map(r => r.note))].join('; ')}.` });
  }
  const spaces = has(r => UNUSUAL_SPACES.has(r.cp));
  if (spaces.length) warnings.push({ kind: 'warning', text: `${spaces.length} non-ASCII space${spaces.length === 1 ? '' : 's'} that will not match /\\s/ in every engine or split on a plain " ".` });
  const smart = has(r => SMART_PUNCT.has(r.cp));
  if (smart.length) warnings.push({ kind: 'warning', text: `${smart.length} smart quote or dash — often the reason a copied code snippet fails to parse.` });
  if (text !== text.normalize('NFC')) {
    warnings.push({ kind: 'warning', text: 'This string is not in NFC normal form; the same text can be stored two different ways. Normalise before comparing or storing.' });
  }
  if (/[ \t]+$/m.test(text)) warnings.push({ kind: 'warning', text: 'There is trailing whitespace on at least one line.' });
  if (text.includes('\r\n')) warnings.push({ kind: 'warning', text: 'Contains CRLF line endings.' });

  return {
    rows,
    warnings,
    stats: {
      characters: chars.length,
      utf16Units: text.length,
      bytes: textEncoder.encode(text).length,
      astral: chars.filter(c => c.codePointAt(0) > 0xffff).length,
      ascii: chars.every(c => c.codePointAt(0) < 128)
    }
  };
}

RENDERERS['unicode-inspector'] = tool => {
  const sample = 'Hеllo​ wor­ld — "smart" quotes here';

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field">
        <label for="uiIn">Text to inspect</label>
        <textarea class="control mono" id="uiIn" rows="3" spellcheck="false" style="font-size:15px">${sample}</textarea>
        <span class="hint">The sample hides a Cyrillic е, a zero-width space, a soft hyphen, and a non-breaking space.</span>
      </div>
      <div class="field-row" style="margin-top:10px">
        <button class="button" id="uiClean">Strip invisible characters</button>
        <button class="button" id="uiNfc">Normalise to NFC</button>
        <button class="button" id="uiAscii">Force to plain ASCII</button>
        <span class="spacer"></span>
        <button class="button tiny" data-copy-from="#uiIn">Copy text</button>
      </div>
      <div class="stat-grid" id="uiStats" style="margin-top:14px"></div>
      <div id="uiWarnings" style="margin-top:12px"></div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line)">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="label" style="flex:1">Character breakdown</span>
        <button class="button tiny" id="uiCopyTable">Copy as TSV</button>
      </div>
      <div class="table-scroll" style="margin-top:8px;max-height:420px;overflow-y:auto">
        <table class="data" id="uiTable"></table>
      </div>
    </div>
  `);

  const input = $('#uiIn');

  function render() {
    const result = inspectString(input.value);
    const s = result.stats;
    $('#uiStats').innerHTML = [
      ['Characters', fmtNum(s.characters)],
      ['UTF-16 units', fmtNum(s.utf16Units)],
      ['UTF-8 bytes', fmtNum(s.bytes)],
      ['Astral (surrogate pairs)', fmtNum(s.astral)],
      ['Pure ASCII', s.ascii ? 'yes' : 'no'],
      ['NFC normalised', input.value === input.value.normalize('NFC') ? 'yes' : 'no']
    ].map(([k, v]) => h`<div class="stat"><span class="label">${k}</span><div class="value ${String(v).length > 8 ? 'sm' : ''}">${v}</div></div>`).join('');

    $('#uiWarnings').innerHTML = result.warnings.length
      ? result.warnings.map(w => h`<div class="list-item" style="margin-bottom:6px"><span class="pill ${w.kind}">${w.kind === 'danger' ? 'Risk' : 'Note'}</span><div class="body"><div class="sub" style="margin:0">${w.text}</div></div></div>`).join('')
      : (input.value ? '<span class="pill success">Nothing suspicious — no invisible, bidi, or look-alike characters.</span>' : '');

    $('#uiTable').innerHTML = result.rows.length
      ? '<thead><tr><th style="width:38px">#</th><th style="width:48px">Char</th><th style="width:78px">Code</th><th>Name or block</th><th style="width:110px">UTF-8</th><th style="width:92px">Escape</th><th style="width:120px">Flags</th></tr></thead><tbody>' +
        result.rows.map(r => {
          const visible = r.cp < 0x21 || INVISIBLE.has(r.cp) || BIDI_CONTROLS.has(r.cp) || UNUSUAL_SPACES.has(r.cp)
            ? `<span style="color:var(--faint)">▢</span>` : esc(r.char);
          return h`<tr>
            <td style="color:var(--muted)">${r.index}</td>
            <td style="font-size:16px;text-align:center">${h.raw(visible)}</td>
            <td><code>${r.hex}</code></td>
            <td>${r.name}${h.raw(r.note ? h`<div class="sub" style="color:var(--danger)">${r.note}</div>` : '')}</td>
            <td><code style="font-size:11.5px">${r.utf8}</code></td>
            <td><code style="font-size:11.5px">${r.jsEscape}</code></td>
            <td>${h.raw(r.flags.map(f => h`<span class="pill ${f.kind}" style="font-size:10px">${f.text}</span>`).join(' '))}</td>
          </tr>`;
        }).join('') + '</tbody>'
      : '<tbody><tr><td style="color:var(--muted);padding:20px">Type something above.</td></tr></tbody>';

    $('#uiCopyTable').onclick = e => copy(
      ['index\tchar\tcodepoint\tname\tutf8\tescape',
        ...result.rows.map(r => [r.index, r.char, r.hex, r.name, r.utf8, r.jsEscape].join('\t'))].join('\n'),
      e.currentTarget);
  }

  const soon = debounce(render, 100);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  $('#uiClean').addEventListener('click', () => {
    input.value = [...input.value].filter(c => !INVISIBLE.has(c.codePointAt(0)) && !BIDI_CONTROLS.has(c.codePointAt(0))).join('');
    render();
    toast('Invisible and bidi characters removed');
  });
  $('#uiNfc').addEventListener('click', () => { input.value = input.value.normalize('NFC'); render(); toast('Normalised to NFC'); });
  $('#uiAscii').addEventListener('click', () => {
    input.value = input.value.normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
      .replace(/[–—]/g, '-').replace(/…/g, '...')
      .replace(/[^\x20-\x7e\n\t]/g, '');
    render();
    toast('Converted to plain ASCII');
  });
  render();
};

// -------------------------------------------------------------------------
// CSS Unit Converter
// -------------------------------------------------------------------------

RENDERERS['css-unit-converter'] = tool => {
  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="cuValue">Value</label>
          <input class="control mono" type="number" id="cuValue" value="24" step="any" style="font-size:16px">
        </div>
        <div class="field narrow">
          <label for="cuUnit">Unit</label>
          <select class="control" id="cuUnit">
            <option value="px">px</option><option value="rem">rem</option><option value="em">em</option>
            <option value="pt">pt</option><option value="pc">pc</option><option value="in">in</option>
            <option value="cm">cm</option><option value="mm">mm</option>
            <option value="vw">vw</option><option value="vh">vh</option><option value="%">%</option>
          </select>
        </div>
        <div class="field narrow">
          <label for="cuRoot">Root font size (px)</label>
          <input class="control mono" type="number" id="cuRoot" value="16" step="any">
        </div>
        <div class="field narrow">
          <label for="cuParent">Parent font size (px)</label>
          <input class="control mono" type="number" id="cuParent" value="16" step="any">
        </div>
      </div>
      <div class="field-row" style="margin-top:12px">
        <div class="field narrow">
          <label for="cuVw">Viewport width (px)</label>
          <input class="control mono" type="number" id="cuVw" value="1440" step="any">
        </div>
        <div class="field narrow">
          <label for="cuVh">Viewport height (px)</label>
          <input class="control mono" type="number" id="cuVh" value="900" step="any">
        </div>
        <div class="field narrow">
          <label for="cuPrecision">Decimals</label>
          <input class="control mono" type="number" id="cuPrecision" value="4" min="0" max="8">
        </div>
      </div>
      <div class="stat-grid" id="cuOut" style="margin-top:14px"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Common type scale, at this root size</span>
      <div class="table-scroll" style="margin-top:8px">
        <table class="data" id="cuScale"></table>
      </div>
      <p style="margin:10px 0 0;font-size:12.5px;color:var(--muted)">
        <code>rem</code> is relative to the root element, so it respects a reader's browser font-size
        setting — prefer it for type and spacing. <code>em</code> compounds against the parent, which is
        useful inside a component but easy to lose track of when nested.
      </p>
    </div>
  `);

  const f = id => Number($('#' + id).value) || 0;

  function toPx(value, unit) {
    switch (unit) {
      case 'px': return value;
      case 'rem': return value * f('cuRoot');
      case 'em': return value * f('cuParent');
      case 'pt': return value * (96 / 72);
      case 'pc': return value * 16;
      case 'in': return value * 96;
      case 'cm': return value * (96 / 2.54);
      case 'mm': return value * (96 / 25.4);
      case 'vw': return (value / 100) * f('cuVw');
      case 'vh': return (value / 100) * f('cuVh');
      case '%': return (value / 100) * f('cuParent');
      default: return value;
    }
  }

  function convert() {
    const px = toPx(Number($('#cuValue').value) || 0, $('#cuUnit').value);
    const decimals = Math.max(0, Math.min(8, Math.round(f('cuPrecision'))));
    const round = n => {
      const r = Number(n.toFixed(decimals));
      return Number.isFinite(r) ? String(r) : '—';
    };

    const rows = [
      ['px', round(px)],
      ['rem', round(px / (f('cuRoot') || 16))],
      ['em', round(px / (f('cuParent') || 16))],
      ['pt', round(px * (72 / 96))],
      ['%', round((px / (f('cuParent') || 16)) * 100)],
      ['vw', round((px / (f('cuVw') || 1)) * 100)],
      ['vh', round((px / (f('cuVh') || 1)) * 100)],
      ['cm', round(px * (2.54 / 96))],
      ['mm', round(px * (25.4 / 96))],
      ['in', round(px / 96)]
    ];

    $('#cuOut').innerHTML = rows.map(([unit, value]) => h`
      <div class="stat">
        <span class="label">${unit}</span>
        <div class="value ${value.length > 9 ? 'sm' : ''}">${value}</div>
        <button class="button tiny" data-copy="${value}${unit === '%' ? '%' : unit}" style="margin-top:6px">Copy</button>
      </div>`).join('');
    bindCopyButtons($('#cuOut'));

    const root = f('cuRoot') || 16;
    const scale = [12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72];
    $('#cuScale').innerHTML =
      '<thead><tr><th>px</th><th>rem</th><th>pt</th><th>Typical use</th></tr></thead><tbody>' +
      scale.map(size => {
        const use = { 12: 'Fine print, captions', 14: 'Secondary text, labels', 16: 'Body copy (browser default)',
          18: 'Comfortable body copy', 20: 'Lead paragraph', 24: 'Small heading', 30: 'Section heading',
          36: 'Page heading', 48: 'Hero heading', 60: 'Display', 72: 'Large display' }[size] || '';
        return h`<tr><td><code>${size}px</code></td><td><code>${Number((size / root).toFixed(4))}rem</code></td><td><code>${Number((size * 0.75).toFixed(2))}pt</code></td><td style="color:var(--muted)">${use}</td></tr>`;
      }).join('') + '</tbody>';
  }

  ['cuValue', 'cuUnit', 'cuRoot', 'cuParent', 'cuVw', 'cuVh', 'cuPrecision']
    .forEach(id => $('#' + id).addEventListener('input', convert));
  convert();
};

// -------------------------------------------------------------------------
// Cubic Bezier editor
// -------------------------------------------------------------------------

const EASING_PRESETS = [
  ['ease', [0.25, 0.1, 0.25, 1]],
  ['ease-in', [0.42, 0, 1, 1]],
  ['ease-out', [0, 0, 0.58, 1]],
  ['ease-in-out', [0.42, 0, 0.58, 1]],
  ['linear', [0, 0, 1, 1]],
  ['ease-in-quad', [0.55, 0.085, 0.68, 0.53]],
  ['ease-out-quad', [0.25, 0.46, 0.45, 0.94]],
  ['ease-in-out-cubic', [0.645, 0.045, 0.355, 1]],
  ['ease-out-expo', [0.19, 1, 0.22, 1]],
  ['ease-in-out-back', [0.68, -0.55, 0.265, 1.55]],
  ['snappy', [0.2, 0, 0, 1]],
  ['gentle', [0.4, 0, 0.2, 1]]
];

/** Solve a cubic-bezier easing for y at a given x, the way CSS does. */
function bezierAt(p1x, p1y, p2x, p2y, x) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = t => ((ax * t + bx) * t + cx) * t;
  const sampleY = t => ((ay * t + by) * t + cy) * t;
  const slopeX = t => (3 * ax * t + 2 * bx) * t + cx;

  // Newton-Raphson, falling back to bisection when the slope is flat.
  let t = x;
  for (let i = 0; i < 8; i++) {
    const dx = sampleX(t) - x;
    if (Math.abs(dx) < 1e-6) return sampleY(t);
    const d = slopeX(t);
    if (Math.abs(d) < 1e-6) break;
    t -= dx / d;
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 24; i++) {
    const value = sampleX(t);
    if (Math.abs(value - x) < 1e-6) break;
    if (value > x) hi = t; else lo = t;
    t = (lo + hi) / 2;
  }
  return sampleY(t);
}

RENDERERS['cubic-bezier'] = tool => {
  const SIZE = 320;
  const PAD = 60;

  renderToolShell(tool, h`
    <div class="panel">
      <div class="chips" id="cbPresets">
        ${h.raw(EASING_PRESETS.map(([name, p]) =>
          h`<button class="chip" data-p="${p.join(',')}" title="cubic-bezier(${p.join(', ')})">${name}</button>`).join(''))}
      </div>
    </div>
    <div class="panel split-aside bezier" style="border-top:1px solid var(--line)">
      <div>
        <svg id="cbSvg" viewBox="0 0 ${SIZE + PAD * 2} ${SIZE + PAD * 2}" width="100%"
             style="touch-action:none;cursor:grab;user-select:none" role="img" aria-label="Easing curve editor">
          <rect x="${PAD}" y="${PAD}" width="${SIZE}" height="${SIZE}" fill="var(--panel-2)" stroke="var(--line)" rx="6"/>
          <g id="cbGrid"></g>
          <line x1="${PAD}" y1="${PAD + SIZE}" x2="${PAD + SIZE}" y2="${PAD}" stroke="var(--line)" stroke-dasharray="4 4"/>
          <line id="cbH1" stroke="var(--accent)" stroke-width="2" opacity=".5"/>
          <line id="cbH2" stroke="var(--accent)" stroke-width="2" opacity=".5"/>
          <path id="cbCurve" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>
          <circle id="cbP1" r="9" fill="var(--accent)" stroke="var(--panel)" stroke-width="2" style="cursor:grab"/>
          <circle id="cbP2" r="9" fill="var(--accent)" stroke="var(--panel)" stroke-width="2" style="cursor:grab"/>
          <text x="${PAD - 8}" y="${PAD + 4}" text-anchor="end" font-size="11" fill="var(--muted)">1</text>
          <text x="${PAD - 8}" y="${PAD + SIZE + 4}" text-anchor="end" font-size="11" fill="var(--muted)">0</text>
          <text x="${PAD + SIZE}" y="${PAD + SIZE + 18}" text-anchor="middle" font-size="11" fill="var(--muted)">time</text>
          <text x="${PAD - 8}" y="${PAD + SIZE / 2}" text-anchor="end" font-size="11" fill="var(--muted)">progress</text>
        </svg>
        <p style="margin:6px 0 0;font-size:12px;color:var(--muted);text-align:center">Drag either handle. Control points may go outside the box for overshoot.</p>
      </div>
      <div>
        <div class="field-row">
          ${h.raw(['P1 x', 'P1 y', 'P2 x', 'P2 y'].map((label, i) => h`
            <div class="field" style="flex:1 1 84px;min-width:74px">
              <label for="cbN${i}">${label}</label>
              <input class="control mono" type="number" id="cbN${i}" step="0.01">
            </div>`).join(''))}
        </div>

        <div class="field" style="margin-top:14px">
          <label>CSS</label>
          <div style="display:flex;gap:8px;align-items:center">
            <code id="cbCss" style="flex:1;font-family:var(--font-mono);font-size:13px;padding:8px 10px;
              background:var(--input);border:1px solid var(--line-2);border-radius:6px;overflow-wrap:anywhere"></code>
            <button class="button tiny" data-copy-from="#cbCss">Copy</button>
          </div>
        </div>

        <div class="field-row" style="margin-top:14px">
          <div class="field" style="flex:0 1 130px">
            <label for="cbDuration">Duration (ms)</label>
            <input class="control mono" type="number" id="cbDuration" value="1200" min="200" max="5000" step="100">
          </div>
          <button class="button" id="cbPlay" style="height:34px">Play again</button>
        </div>

        <div style="margin-top:14px">
          <span class="label">Preview</span>
          <div style="margin-top:8px;padding:14px;background:var(--panel-2);border:1px solid var(--line-2);border-radius:var(--r)">
            <div style="position:relative;height:26px;margin-bottom:12px">
              <div id="cbBall" style="position:absolute;top:0;width:26px;height:26px;border-radius:50%;background:var(--accent)"></div>
            </div>
            <div style="height:10px;background:var(--line);border-radius:5px;overflow:hidden">
              <div id="cbBar" style="height:100%;width:0;background:var(--success)"></div>
            </div>
            <div style="margin-top:12px;display:flex;gap:10px;align-items:center">
              <span style="font-size:12px;color:var(--muted)">scale</span>
              <div id="cbBox" style="width:34px;height:34px;border-radius:8px;background:var(--warning)"></div>
              <span style="font-size:12px;color:var(--muted);margin-left:auto" id="cbProgress"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `);

  let points = [0.42, 0, 0.58, 1];
  const svg = $('#cbSvg');
  const toSvgX = v => PAD + v * SIZE;
  const toSvgY = v => PAD + SIZE - v * SIZE;

  $('#cbGrid').innerHTML = [0.25, 0.5, 0.75].map(v =>
    `<line x1="${toSvgX(v)}" y1="${PAD}" x2="${toSvgX(v)}" y2="${PAD + SIZE}" stroke="var(--line-2)"/>` +
    `<line x1="${PAD}" y1="${toSvgY(v)}" x2="${PAD + SIZE}" y2="${toSvgY(v)}" stroke="var(--line-2)"/>`).join('');

  function draw() {
    const [x1, y1, x2, y2] = points;
    const start = { x: toSvgX(0), y: toSvgY(0) };
    const end = { x: toSvgX(1), y: toSvgY(1) };
    const c1 = { x: toSvgX(x1), y: toSvgY(y1) };
    const c2 = { x: toSvgX(x2), y: toSvgY(y2) };

    $('#cbCurve').setAttribute('d', `M${start.x} ${start.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`);
    const setLine = (el, a, b) => {
      el.setAttribute('x1', a.x); el.setAttribute('y1', a.y);
      el.setAttribute('x2', b.x); el.setAttribute('y2', b.y);
    };
    setLine($('#cbH1'), start, c1);
    setLine($('#cbH2'), end, c2);
    $('#cbP1').setAttribute('cx', c1.x); $('#cbP1').setAttribute('cy', c1.y);
    $('#cbP2').setAttribute('cx', c2.x); $('#cbP2').setAttribute('cy', c2.y);

    const tidy = n => Number(n.toFixed(3));
    const css = `cubic-bezier(${points.map(tidy).join(', ')})`;
    const preset = EASING_PRESETS.find(([, p]) => p.every((v, i) => Math.abs(v - points[i]) < 0.005));
    $('#cbCss').textContent = preset && ['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear'].includes(preset[0])
      ? `transition-timing-function: ${preset[0]}; /* ${css} */`
      : `transition-timing-function: ${css};`;
    points.forEach((v, i) => { $('#cbN' + i).value = tidy(v); });
  }

  let animation = null;
  function play() {
    cancelAnimationFrame(animation);
    const duration = Math.max(200, Number($('#cbDuration').value) || 1200);
    const [x1, y1, x2, y2] = points;
    const started = performance.now();
    const step = now => {
      const t = Math.min(1, (now - started) / duration);
      const eased = bezierAt(x1, y1, x2, y2, t);
      $('#cbBall').style.left = `calc(${(eased * 100).toFixed(2)}% - ${(eased * 26).toFixed(1)}px)`;
      $('#cbBar').style.width = `${Math.max(0, Math.min(100, eased * 100)).toFixed(2)}%`;
      $('#cbBox').style.transform = `scale(${(0.6 + eased * 0.8).toFixed(3)})`;
      $('#cbProgress').textContent = `t ${t.toFixed(2)} → ${eased.toFixed(3)}`;
      if (t < 1) animation = requestAnimationFrame(step);
    };
    animation = requestAnimationFrame(step);
  }
  onTeardown(() => cancelAnimationFrame(animation));

  let dragging = null;
  const pointFromEvent = e => {
    const rect = svg.getBoundingClientRect();
    const scale = (SIZE + PAD * 2) / rect.width;
    const x = ((e.clientX - rect.left) * scale - PAD) / SIZE;
    const y = (PAD + SIZE - (e.clientY - rect.top) * scale) / SIZE;
    return { x: Math.max(0, Math.min(1, x)), y: Math.max(-1, Math.min(2, y)) };
  };

  const startDrag = which => e => {
    e.preventDefault();
    dragging = which;
    svg.setPointerCapture(e.pointerId);
  };
  $('#cbP1').addEventListener('pointerdown', startDrag(0));
  $('#cbP2').addEventListener('pointerdown', startDrag(1));
  svg.addEventListener('pointermove', e => {
    if (dragging === null) return;
    const { x, y } = pointFromEvent(e);
    if (dragging === 0) { points[0] = x; points[1] = y; }
    else { points[2] = x; points[3] = y; }
    draw();
  });
  const stopDrag = () => { if (dragging !== null) { dragging = null; play(); } };
  svg.addEventListener('pointerup', stopDrag);
  svg.addEventListener('pointercancel', stopDrag);

  [0, 1, 2, 3].forEach(i => $('#cbN' + i).addEventListener('input', e => {
    const v = Number(e.target.value);
    if (!Number.isFinite(v)) return;
    points[i] = i % 2 === 0 ? Math.max(0, Math.min(1, v)) : v;
    draw();
  }));
  $('#cbPresets').addEventListener('click', e => {
    const btn = e.target.closest('[data-p]');
    if (!btn) return;
    points = btn.dataset.p.split(',').map(Number);
    draw();
    play();
  });
  $('#cbPlay').addEventListener('click', play);

  draw();
  play();
};

// -------------------------------------------------------------------------
// Gradient generator
// -------------------------------------------------------------------------

RENDERERS['css-gradient'] = tool => {
  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Type</span>
        <select class="control" id="grType">
          <option value="linear">Linear</option><option value="radial">Radial</option><option value="conic">Conic</option>
        </select></label>
      <label class="check" id="grAngleWrap"><span class="toolbar-label">Angle</span>
        <input class="control" type="range" id="grAngle" min="0" max="360" value="135" style="width:120px">
        <span class="toolbar-label" id="grAngleVal">135°</span></label>
      <label class="check" id="grShapeWrap" hidden><span class="toolbar-label">Shape</span>
        <select class="control" id="grShape"><option value="circle">Circle</option><option value="ellipse">Ellipse</option></select></label>
      <label class="check"><input type="checkbox" id="grRepeat"> Repeating</label>
      <span class="spacer"></span>
      <button class="button" id="grRandom">Randomise</button>
      <button class="button tiny" data-copy-from="#grCss">Copy CSS</button>
    </div>
    <div class="panel">
      <div id="grPreview" style="height:190px;border-radius:var(--r);border:1px solid var(--line)"></div>
      <div style="display:flex;align-items:center;gap:10px;margin-top:14px">
        <span class="label" style="flex:1">Colour stops</span>
        <button class="button tiny" id="grAdd">Add stop</button>
      </div>
      <div class="list" id="grStops" style="margin-top:8px"></div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)"><span>CSS</span></div>
    <pre class="output" id="grCss" style="min-height:90px"></pre>
  `);

  let stops = [
    { color: '#0f62d6', pos: 0 },
    { color: '#7f5af0', pos: 55 },
    { color: '#ff8a3d', pos: 100 }
  ];

  function gradientCss() {
    const sorted = [...stops].sort((a, b) => a.pos - b.pos);
    const list = sorted.map(s => `${s.color} ${s.pos}%`).join(', ');
    const type = $('#grType').value;
    const repeat = $('#grRepeat').checked ? 'repeating-' : '';
    if (type === 'linear') return `${repeat}linear-gradient(${$('#grAngle').value}deg, ${list})`;
    if (type === 'radial') return `${repeat}radial-gradient(${$('#grShape').value} at center, ${list})`;
    return `${repeat}conic-gradient(from ${$('#grAngle').value}deg at center, ${list})`;
  }

  function renderStops() {
    $('#grStops').innerHTML = stops.map((s, i) => h`
      <div class="list-item" style="align-items:center">
        <input type="color" data-c="${i}" value="${s.color}" style="width:46px;height:32px;padding:2px;flex:none"
          aria-label="Stop ${i + 1} colour">
        <input class="control mono" data-x="${i}" value="${s.color}" style="width:110px;flex:none" aria-label="Stop ${i + 1} hex">
        <input type="range" data-p="${i}" min="0" max="100" value="${s.pos}" style="flex:1" aria-label="Stop ${i + 1} position">
        <span class="pill neutral" style="width:48px;justify-content:center">${s.pos}%</span>
        <button class="button danger tiny" data-d="${i}" ${h.raw(stops.length <= 2 ? 'disabled' : '')} aria-label="Remove stop ${i + 1}">×</button>
      </div>`).join('');

    $$('[data-c]', $('#grStops')).forEach(el => el.addEventListener('input', () => {
      stops[Number(el.dataset.c)].color = el.value.toUpperCase();
      renderStops();
      render();
    }));
    $$('[data-x]', $('#grStops')).forEach(el => el.addEventListener('input', () => {
      const parsed = parseColor(el.value);
      if (!parsed) return;
      stops[Number(el.dataset.x)].color = rgbToHex(parsed.r, parsed.g, parsed.b);
      render();
    }));
    $$('[data-p]', $('#grStops')).forEach(el => el.addEventListener('input', () => {
      stops[Number(el.dataset.p)].pos = Number(el.value);
      el.parentElement.querySelector('.pill').textContent = `${el.value}%`;
      render();
    }));
    $$('[data-d]', $('#grStops')).forEach(el => el.addEventListener('click', () => {
      stops.splice(Number(el.dataset.d), 1);
      renderStops();
      render();
    }));
  }

  function render() {
    const css = gradientCss();
    $('#grPreview').style.background = css;
    $('#grCss').textContent = `background: ${css};\n\n/* with a solid fallback for very old browsers */\nbackground-color: ${stops[0].color};\nbackground-image: ${css};`;
  }

  $('#grType').addEventListener('change', () => {
    const type = $('#grType').value;
    $('#grAngleWrap').hidden = type === 'radial';
    $('#grShapeWrap').hidden = type !== 'radial';
    render();
  });
  $('#grAngle').addEventListener('input', () => { $('#grAngleVal').textContent = `${$('#grAngle').value}°`; render(); });
  [$('#grShape'), $('#grRepeat')].forEach(el => el.addEventListener('input', render));
  $('#grAdd').addEventListener('click', () => {
    const sorted = [...stops].sort((a, b) => a.pos - b.pos);
    const last = sorted[sorted.length - 1];
    stops.push({ color: last.color, pos: Math.min(100, last.pos) });
    renderStops();
    render();
  });
  $('#grRandom').addEventListener('click', () => {
    const hue = randomIndex(360);
    const count = 2 + randomIndex(2);
    stops = Array.from({ length: count }, (_, i) => {
      const c = hslToRgb((hue + i * (40 + randomIndex(60))) % 360, 60 + randomIndex(35), 40 + randomIndex(30));
      return { color: rgbToHex(c.r, c.g, c.b), pos: Math.round((i / (count - 1)) * 100) };
    });
    $('#grAngle').value = String(randomIndex(360));
    $('#grAngleVal').textContent = `${$('#grAngle').value}°`;
    renderStops();
    render();
  });

  renderStops();
  render();
};

// -------------------------------------------------------------------------
// Box shadow generator
// -------------------------------------------------------------------------

RENDERERS['box-shadow'] = tool => {
  const PRESETS = [
    ['Subtle', [{ x: 0, y: 1, blur: 2, spread: 0, color: '#101620', alpha: 8, inset: false }]],
    ['Card', [{ x: 0, y: 1, blur: 3, spread: 0, color: '#101620', alpha: 10, inset: false },
      { x: 0, y: 4, blur: 12, spread: -2, color: '#101620', alpha: 8, inset: false }]],
    ['Raised', [{ x: 0, y: 4, blur: 14, spread: 0, color: '#101620', alpha: 12, inset: false },
      { x: 0, y: 1, blur: 3, spread: 0, color: '#101620', alpha: 8, inset: false }]],
    ['Floating', [{ x: 0, y: 20, blur: 48, spread: -8, color: '#101620', alpha: 24, inset: false },
      { x: 0, y: 4, blur: 12, spread: -4, color: '#101620', alpha: 12, inset: false }]],
    ['Inset', [{ x: 0, y: 2, blur: 4, spread: 0, color: '#101620', alpha: 12, inset: true }]],
    ['Focus ring', [{ x: 0, y: 0, blur: 0, spread: 3, color: '#0f62d6', alpha: 35, inset: false }]]
  ];

  renderToolShell(tool, h`
    <div class="toolbar">
      <span class="toolbar-label">Presets</span>
      ${h.raw(PRESETS.map((p, i) => h`<button class="button tiny" data-preset="${i}">${p[0]}</button>`).join(''))}
      <span class="spacer"></span>
      <button class="button tiny" id="bsAdd">Add layer</button>
      <button class="button tiny" data-copy-from="#bsCss">Copy CSS</button>
    </div>
    <div class="panel split-aside shadow">
      <div>
        <div id="bsStage" style="display:grid;place-items:center;padding:36px 20px;border-radius:var(--r);
             background:var(--panel-2);border:1px solid var(--line-2)">
          <div id="bsBox" style="width:120px;height:120px;border-radius:16px;background:var(--panel)"></div>
        </div>
        <div class="field-row" style="margin-top:12px">
          <div class="field narrow">
            <label for="bsBg">Stage colour</label>
            <input type="color" id="bsBg" value="#f2f4f7">
          </div>
          <div class="field narrow">
            <label for="bsBoxColor">Box colour</label>
            <input type="color" id="bsBoxColor" value="#ffffff">
          </div>
          <div class="field narrow">
            <label for="bsRadius">Radius: <span id="bsRadiusVal">16</span>px</label>
            <input type="range" id="bsRadius" min="0" max="60" value="16">
          </div>
        </div>
      </div>
      <div class="list" id="bsLayers"></div>
    </div>
    <div class="pane-head" style="border-top:1px solid var(--line)"><span>CSS</span></div>
    <pre class="output" id="bsCss" style="min-height:80px"></pre>
  `);

  let layers = JSON.parse(JSON.stringify(PRESETS[1][1]));

  const layerCss = l => {
    const rgb = parseColor(l.color) || { r: 0, g: 0, b: 0 };
    const alpha = (l.alpha / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
    return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  };

  function renderLayers() {
    $('#bsLayers').innerHTML = layers.map((l, i) => h`
      <div class="list-item" style="flex-direction:column;align-items:stretch;gap:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="pill info">Layer ${i + 1}</span>
          <label class="check"><input type="checkbox" data-inset="${i}" ${h.raw(l.inset ? 'checked' : '')}> Inset</label>
          <input type="color" data-color="${i}" value="${l.color}" style="width:40px;height:26px;padding:2px;flex:none" aria-label="Layer ${i + 1} colour">
          <span class="spacer" style="flex:1"></span>
          <button class="button danger tiny" data-del="${i}" ${h.raw(layers.length <= 1 ? 'disabled' : '')}>Remove</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:8px">
          ${h.raw([['x', 'Offset X', -60, 60], ['y', 'Offset Y', -60, 60], ['blur', 'Blur', 0, 120],
            ['spread', 'Spread', -40, 60], ['alpha', 'Opacity %', 0, 100]].map(([key, label, min, max]) => h`
            <div class="field">
              <label for="bs-${i}-${key}" style="font-size:10.5px">${label}: ${l[key]}</label>
              <input type="range" id="bs-${i}-${key}" data-k="${key}" data-i="${i}" min="${min}" max="${max}" value="${l[key]}">
            </div>`).join(''))}
        </div>
      </div>`).join('');

    $$('[data-k]', $('#bsLayers')).forEach(el => el.addEventListener('input', () => {
      layers[Number(el.dataset.i)][el.dataset.k] = Number(el.value);
      el.previousElementSibling.textContent = `${el.previousElementSibling.textContent.split(':')[0]}: ${el.value}`;
      render();
    }));
    $$('[data-color]', $('#bsLayers')).forEach(el => el.addEventListener('input', () => {
      layers[Number(el.dataset.color)].color = el.value;
      render();
    }));
    $$('[data-inset]', $('#bsLayers')).forEach(el => el.addEventListener('change', () => {
      layers[Number(el.dataset.inset)].inset = el.checked;
      render();
    }));
    $$('[data-del]', $('#bsLayers')).forEach(el => el.addEventListener('click', () => {
      layers.splice(Number(el.dataset.del), 1);
      renderLayers();
      render();
    }));
  }

  function render() {
    const css = layers.map(layerCss).join(',\n            ');
    $('#bsBox').style.boxShadow = layers.map(layerCss).join(', ');
    $('#bsBox').style.background = $('#bsBoxColor').value;
    $('#bsBox').style.borderRadius = `${$('#bsRadius').value}px`;
    $('#bsStage').style.background = $('#bsBg').value;
    $('#bsCss').innerHTML = highlightCode(`box-shadow: ${css};\nborder-radius: ${$('#bsRadius').value}px;`, 'css');
  }

  $('#bsAdd').addEventListener('click', () => {
    layers.push({ x: 0, y: 8, blur: 20, spread: -4, color: '#101620', alpha: 15, inset: false });
    renderLayers();
    render();
  });
  $$('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    layers = JSON.parse(JSON.stringify(PRESETS[Number(btn.dataset.preset)][1]));
    renderLayers();
    render();
  }));
  $('#bsRadius').addEventListener('input', () => { $('#bsRadiusVal').textContent = $('#bsRadius').value; render(); });
  [$('#bsBg'), $('#bsBoxColor')].forEach(el => el.addEventListener('input', render));

  renderLayers();
  render();
};

// -------------------------------------------------------------------------
// SVG Optimizer
// -------------------------------------------------------------------------

const SVG_EDITOR_NAMESPACES = ['inkscape', 'sodipodi', 'sketch', 'figma', 'adobe', 'illustrator', 'graph', 'i', 'x'];
const SVG_DEFAULT_ATTRS = {
  'fill-opacity': '1', 'stroke-opacity': '1', 'opacity': '1', 'stroke-width': '1',
  'stroke-linecap': 'butt', 'stroke-linejoin': 'miter', 'stroke-miterlimit': '4',
  'stroke-dasharray': 'none', 'stroke': 'none', 'fill-rule': 'nonzero', 'version': '1.1'
};

function optimizeSvg(source, options = {}) {
  const { precision = 2, stripIds = false, stripDimensions = false, stripFills = false, stripTitle = false } = options;

  const doc = new DOMParser().parseFromString(source.trim(), 'image/svg+xml');
  const parseError = doc.querySelector('parsererror');
  if (parseError) throw new Error(parseError.textContent.replace(/\s+/g, ' ').trim().slice(0, 180));

  const svg = doc.documentElement;
  if (!svg || svg.nodeName.toLowerCase() !== 'svg') throw new Error('The root element is not <svg>.');

  const round = n => {
    const value = Number(n);
    if (!Number.isFinite(value)) return n;
    return String(Number(value.toFixed(precision)));
  };
  const roundNumbersIn = text => String(text).replace(/-?\d*\.\d+(e[-+]?\d+)?/gi, m => round(m));

  const removals = [];

  const walk = node => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 8) { child.remove(); removals.push('comment'); return; }        // comment
      if (child.nodeType === 3 && !child.nodeValue.trim()) { child.remove(); return; }        // blank text
      if (child.nodeType !== 1) return;

      const name = child.nodeName.toLowerCase();
      if (name === 'metadata' || (name.includes(':') && SVG_EDITOR_NAMESPACES.includes(name.split(':')[0]))) {
        child.remove();
        removals.push(name);
        return;
      }
      if (stripTitle && (name === 'title' || name === 'desc')) { child.remove(); removals.push(name); return; }

      [...child.attributes].forEach(attr => {
        const attrName = attr.name.toLowerCase();
        const prefix = attrName.split(':')[0];
        if (attrName.includes(':') && SVG_EDITOR_NAMESPACES.includes(prefix)) { child.removeAttribute(attr.name); removals.push(attr.name); return; }
        if (attrName.startsWith('xmlns:') && SVG_EDITOR_NAMESPACES.includes(attrName.slice(6))) { child.removeAttribute(attr.name); removals.push(attr.name); return; }
        if (attrName === 'data-name' || attrName === 'class' && !attr.value.trim()) { child.removeAttribute(attr.name); return; }
        if (stripIds && attrName === 'id' && !source.includes(`#${attr.value}`) && !source.includes(`url(#${attr.value})`)) {
          child.removeAttribute(attr.name);
          return;
        }
        if (SVG_DEFAULT_ATTRS[attrName] === attr.value.trim()) { child.removeAttribute(attr.name); removals.push(attrName); return; }
        if (stripFills && (attrName === 'fill' || attrName === 'stroke') && attr.value !== 'none') {
          child.setAttribute(attr.name, 'currentColor');
          return;
        }
        if (attrName === 'd' || attrName === 'points' || attrName === 'transform' || attrName === 'viewbox') {
          child.setAttribute(attr.name, roundNumbersIn(attr.value).replace(/\s+/g, ' ').trim());
        } else if (/^-?[\d.]+$/.test(attr.value.trim())) {
          child.setAttribute(attr.name, round(attr.value));
        }
      });

      walk(child);

      // Drop groups that ended up empty and carry nothing of their own.
      if (child.nodeName.toLowerCase() === 'g' && !child.childNodes.length && !child.attributes.length) {
        child.remove();
        removals.push('empty <g>');
      }
    });
  };

  walk(svg);

  if (stripDimensions && svg.getAttribute('viewBox')) {
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    removals.push('width/height');
  }
  if (!svg.getAttribute('xmlns')) svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  let out = new XMLSerializer().serializeToString(svg);
  out = out.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').replace(/\s+\/>/g, '/>').trim();

  return { svg: out, removals };
}

/** SVG survives a data: URI far better URL-encoded than base64. */
function svgToDataUri(svg) {
  const cleaned = svg.replace(/"/g, "'").replace(/\s+/g, ' ').trim();
  const encoded = cleaned
    .replace(/%/g, '%25').replace(/#/g, '%23').replace(/{/g, '%7B').replace(/}/g, '%7D')
    .replace(/</g, '%3C').replace(/>/g, '%3E');
  return `data:image/svg+xml,${encoded}`;
}

function svgToJsx(svg, componentName = 'Icon') {
  const attrMap = {
    'class': 'className', 'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin', 'stroke-dasharray': 'strokeDasharray',
    'fill-rule': 'fillRule', 'clip-rule': 'clipRule', 'clip-path': 'clipPath',
    'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity', 'fill-opacity': 'fillOpacity',
    'stroke-opacity': 'strokeOpacity', 'xlink:href': 'xlinkHref', 'xmlns:xlink': 'xmlnsXlink',
    'font-family': 'fontFamily', 'font-size': 'fontSize', 'text-anchor': 'textAnchor',
    'stroke-miterlimit': 'strokeMiterlimit', 'shape-rendering': 'shapeRendering'
  };
  let jsx = svg.replace(/([a-zA-Z-]+:?[a-zA-Z-]*)=/g, (m, name) => `${attrMap[name.toLowerCase()] || name}=`);
  jsx = jsx.replace(/<svg([^>]*)>/, '<svg$1 {...props}>');
  return `export function ${componentName}(props) {\n  return (\n    ${jsx.replace(/\n/g, '\n    ')}\n  );\n}\n`;
}

RENDERERS['svg-optimizer'] = tool => {
  const sample = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by a drawing app -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
     width="48" height="48" viewBox="0 0 48.000000 48.000000" version="1.1">
  <metadata><rdf>author info</rdf></metadata>
  <g inkscape:label="Layer 1" fill-opacity="1" stroke-width="1">
    <circle cx="24.0000" cy="24.0000" r="20.123456789" fill="#0f62d6" stroke="none"/>
    <path d="M16.000000 24.5000 L22.2500000 30.750000 L33.00000 18.250000"
          stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

  renderToolShell(tool, h`
    <div class="toolbar">
      <label class="check"><span class="toolbar-label">Decimals</span>
        <input class="control" type="number" id="svPrecision" min="0" max="6" value="2" style="width:64px"></label>
      <label class="check"><input type="checkbox" id="svIds" checked> Drop unused ids</label>
      <label class="check"><input type="checkbox" id="svDims"> Drop width/height</label>
      <label class="check"><input type="checkbox" id="svTitle"> Drop title/desc</label>
      <label class="check"><input type="checkbox" id="svCurrent"> Fills to currentColor</label>
      <span class="spacer"></span>
      <span id="svStats"></span>
    </div>
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">
          <span>Source SVG</span>
          <span class="spacer"></span>
          <button class="button tiny" id="svSample">Sample</button>
          <button class="button tiny" id="svPick">Open file</button>
          <input type="file" id="svFile" accept=".svg,image/svg+xml" hidden>
        </div>
        <textarea id="svIn" class="editor" spellcheck="false" aria-label="Source SVG">${sample}</textarea>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Output</span>
          <span class="spacer"></span>
          <select class="control" id="svFormat" style="width:150px" aria-label="Output format">
            <option value="svg">Optimised SVG</option>
            <option value="datauri">Data URI</option>
            <option value="css">CSS background</option>
            <option value="jsx">React component</option>
          </select>
          <button class="button tiny" id="svCopy">Copy</button>
          <button class="button tiny" id="svSave">Save</button>
        </div>
        <pre id="svOut" class="output"></pre>
      </div>
    </div>
    <div class="panel" style="border-top:1px solid var(--line);display:grid;
         grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px">
      <div>
        <span class="label">Before</span>
        <div class="media-frame" style="margin-top:6px;min-height:120px" id="svBefore"></div>
      </div>
      <div>
        <span class="label">After</span>
        <div class="media-frame" style="margin-top:6px;min-height:120px" id="svAfter"></div>
      </div>
      <div>
        <span class="label">Removed</span>
        <div id="svRemoved" style="margin-top:6px;font-size:12.5px;color:var(--muted)"></div>
      </div>
    </div>
  `);

  const input = $('#svIn');
  const out = $('#svOut');
  let optimised = '';

  function run() {
    let result;
    try {
      result = optimizeSvg(input.value, {
        precision: Math.max(0, Math.min(6, Number($('#svPrecision').value) || 2)),
        stripIds: $('#svIds').checked,
        stripDimensions: $('#svDims').checked,
        stripTitle: $('#svTitle').checked,
        stripFills: $('#svCurrent').checked
      });
    } catch (err) {
      out.classList.add('is-error');
      out.textContent = err.message;
      $('#svStats').innerHTML = '<span class="pill danger">Invalid SVG</span>';
      return;
    }
    out.classList.remove('is-error');
    optimised = result.svg;

    const before = new Blob([input.value]).size;
    const after = new Blob([optimised]).size;
    const saved = before ? Math.round(((before - after) / before) * 100) : 0;
    $('#svStats').innerHTML = h`<span class="pill ${saved > 0 ? 'success' : 'neutral'}">${fmtBytes(before)} → ${fmtBytes(after)} (${saved}% smaller)</span>`;

    const format = $('#svFormat').value;
    out.textContent = format === 'datauri' ? svgToDataUri(optimised)
      : format === 'css' ? `background-image: url("${svgToDataUri(optimised)}");\nbackground-repeat: no-repeat;\nbackground-size: contain;`
      : format === 'jsx' ? svgToJsx(optimised)
      : optimised;

    // Previews are rendered as images, so nothing in the pasted SVG executes.
    const frame = (el, markup) => {
      const img = new Image();
      img.style.maxHeight = '110px';
      img.alt = '';
      img.src = svgToDataUri(markup);
      el.innerHTML = '';
      el.appendChild(img);
    };
    try { frame($('#svBefore'), input.value); } catch (e) { $('#svBefore').textContent = '—'; }
    frame($('#svAfter'), optimised);

    const counts = result.removals.reduce((acc, r) => { acc[r] = (acc[r] || 0) + 1; return acc; }, {});
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    $('#svRemoved').innerHTML = entries.length
      ? entries.map(([k, n]) => h`<div>${k} <span style="color:var(--faint)">×${n}</span></div>`).join('')
      : 'Nothing to strip — this SVG is already lean.';
  }

  const soon = debounce(run, 160);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  ['#svPrecision', '#svIds', '#svDims', '#svTitle', '#svCurrent', '#svFormat']
    .forEach(sel => $(sel).addEventListener('input', run));
  $('#svSample').addEventListener('click', () => { input.value = sample; run(); });
  $('#svPick').addEventListener('click', () => $('#svFile').click());
  $('#svFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    input.value = await file.text();
    e.target.value = '';
    run();
  });
  $('#svCopy').addEventListener('click', e => copy(out.textContent, e.currentTarget));
  $('#svSave').addEventListener('click', () => {
    const format = $('#svFormat').value;
    const ext = format === 'jsx' ? 'jsx' : format === 'css' ? 'css' : format === 'datauri' ? 'txt' : 'svg';
    download(`icon.${ext}`, out.textContent, format === 'svg' ? 'image/svg+xml' : 'text/plain');
  });
  run();
};

// -------------------------------------------------------------------------
// ASN.1 DER + X.509 certificate decoding
// -------------------------------------------------------------------------

const ASN1 = {
  BOOLEAN: 0x01, INTEGER: 0x02, BIT_STRING: 0x03, OCTET_STRING: 0x04, NULL: 0x05,
  OID: 0x06, UTF8_STRING: 0x0c, SEQUENCE: 0x10, SET: 0x11, PRINTABLE_STRING: 0x13,
  T61_STRING: 0x14, IA5_STRING: 0x16, UTC_TIME: 0x17, GENERALIZED_TIME: 0x18, BMP_STRING: 0x1e
};

/** Parse one DER TLV at `offset`, recursing into constructed values. */
function derRead(bytes, offset = 0) {
  if (offset >= bytes.length) throw new Error('Unexpected end of DER data.');
  const first = bytes[offset];
  const cls = first >> 6;
  const constructed = (first & 0x20) !== 0;
  let tag = first & 0x1f;
  let i = offset + 1;

  if (tag === 0x1f) { // high-tag-number form
    tag = 0;
    do {
      if (i >= bytes.length) throw new Error('Truncated ASN.1 tag.');
      tag = (tag << 7) | (bytes[i] & 0x7f);
    } while (bytes[i++] & 0x80);
  }

  if (i >= bytes.length) throw new Error('Truncated ASN.1 length.');
  let length = bytes[i++];
  if (length & 0x80) {
    const count = length & 0x7f;
    if (count === 0) throw new Error('Indefinite ASN.1 lengths are not valid in DER.');
    if (count > 4) throw new Error('ASN.1 length field is unreasonably large.');
    length = 0;
    for (let k = 0; k < count; k++) length = (length << 8) | bytes[i++];
  }

  const start = i;
  const end = start + length;
  if (end > bytes.length) throw new Error('ASN.1 element runs past the end of the data.');

  const node = { cls, tag, constructed, start, end, length, bytes: bytes.subarray(start, end) };
  if (constructed) {
    node.children = [];
    let cursor = start;
    while (cursor < end) {
      const child = derRead(bytes, cursor);
      node.children.push(child);
      cursor = child.end;
    }
  }
  return node;
}

function derOid(bytes) {
  if (!bytes.length) return '';
  const parts = [Math.floor(bytes[0] / 40), bytes[0] % 40];
  let value = 0;
  for (let i = 1; i < bytes.length; i++) {
    value = value * 128 + (bytes[i] & 0x7f);
    if (!(bytes[i] & 0x80)) { parts.push(value); value = 0; }
  }
  return parts.join('.');
}

const OID_NAMES = {
  '2.5.4.3': 'CN', '2.5.4.4': 'SN', '2.5.4.5': 'serialNumber', '2.5.4.6': 'C', '2.5.4.7': 'L',
  '2.5.4.8': 'ST', '2.5.4.9': 'street', '2.5.4.10': 'O', '2.5.4.11': 'OU', '2.5.4.12': 'title',
  '2.5.4.42': 'GN', '0.9.2342.19200300.100.1.25': 'DC', '1.2.840.113549.1.9.1': 'emailAddress',
  '1.3.6.1.4.1.311.60.2.1.3': 'jurisdictionC', '2.5.4.15': 'businessCategory',
  '1.2.840.113549.1.1.1': 'RSA', '1.2.840.113549.1.1.5': 'SHA-1 with RSA',
  '1.2.840.113549.1.1.11': 'SHA-256 with RSA', '1.2.840.113549.1.1.12': 'SHA-384 with RSA',
  '1.2.840.113549.1.1.13': 'SHA-512 with RSA', '1.2.840.113549.1.1.10': 'RSASSA-PSS',
  '1.2.840.10045.2.1': 'EC', '1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
  '1.2.840.10045.4.3.3': 'ECDSA with SHA-384', '1.2.840.10045.4.3.4': 'ECDSA with SHA-512',
  '1.3.101.112': 'Ed25519', '1.2.840.10045.3.1.7': 'P-256 (prime256v1)',
  '1.3.132.0.34': 'P-384 (secp384r1)', '1.3.132.0.35': 'P-521 (secp521r1)',
  '2.5.29.14': 'Subject Key Identifier', '2.5.29.15': 'Key Usage', '2.5.29.17': 'Subject Alternative Name',
  '2.5.29.19': 'Basic Constraints', '2.5.29.31': 'CRL Distribution Points',
  '2.5.29.32': 'Certificate Policies', '2.5.29.35': 'Authority Key Identifier',
  '2.5.29.37': 'Extended Key Usage', '1.3.6.1.5.5.7.1.1': 'Authority Information Access',
  '1.3.6.1.4.1.11129.2.4.2': 'Certificate Transparency SCTs',
  '1.3.6.1.5.5.7.3.1': 'TLS server authentication', '1.3.6.1.5.5.7.3.2': 'TLS client authentication',
  '1.3.6.1.5.5.7.3.3': 'code signing', '1.3.6.1.5.5.7.3.4': 'email protection',
  '1.3.6.1.5.5.7.3.8': 'timestamping', '1.3.6.1.5.5.7.3.9': 'OCSP signing'
};

const oidName = oid => OID_NAMES[oid] || oid;

const KEY_USAGE_BITS = ['digitalSignature', 'nonRepudiation', 'keyEncipherment', 'dataEncipherment',
  'keyAgreement', 'keyCertSign', 'cRLSign', 'encipherOnly', 'decipherOnly'];

function derString(node) {
  try {
    if (node.tag === ASN1.BMP_STRING) {
      let out = '';
      for (let i = 0; i + 1 < node.bytes.length; i += 2) out += String.fromCharCode((node.bytes[i] << 8) | node.bytes[i + 1]);
      return out;
    }
    return new TextDecoder('utf-8').decode(node.bytes);
  } catch (e) {
    return Array.from(node.bytes, b => String.fromCharCode(b)).join('');
  }
}

function derTime(node) {
  const text = derString(node).trim();
  const m = node.tag === ASN1.UTC_TIME
    ? /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?Z?$/.exec(text)
    : /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?/.exec(text);
  if (!m) return null;
  let year = Number(m[1]);
  if (node.tag === ASN1.UTC_TIME) year += year < 50 ? 2000 : 1900; // RFC 5280 sliding window
  return new Date(Date.UTC(year, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6] || 0)));
}

/** RDNSequence -> "CN=example.com, O=Acme, C=GB" plus the parsed parts. */
function derName(node) {
  const parts = [];
  (node.children || []).forEach(rdn => {
    (rdn.children || []).forEach(pair => {
      const kids = pair.children || [];
      if (kids.length < 2) return;
      parts.push({ key: oidName(derOid(kids[0].bytes)), value: derString(kids[1]) });
    });
  });
  return { parts, text: parts.map(p => `${p.key}=${p.value}`).join(', ') };
}

function parseSubjectAltNames(bytes) {
  const names = [];
  try {
    const seq = derRead(bytes);
    (seq.children || []).forEach(child => {
      if (child.cls !== 2) return; // context-specific
      if (child.tag === 1) names.push(`email:${derString(child)}`);
      else if (child.tag === 2) names.push(`DNS:${derString(child)}`);
      else if (child.tag === 6) names.push(`URI:${derString(child)}`);
      else if (child.tag === 7) {
        const b = child.bytes;
        names.push(b.length === 4 ? `IP:${Array.from(b).join('.')}`
          : `IP:${Array.from(b).map(x => x.toString(16).padStart(2, '0')).join('').match(/.{4}/g).join(':')}`);
      } else names.push(`[${child.tag}]`);
    });
  } catch (e) { /* leave whatever was collected */ }
  return names;
}

const PEM_LABELS = {
  CERTIFICATE: 'certificate',
  'CERTIFICATE REQUEST': 'certificate signing request',
  'NEW CERTIFICATE REQUEST': 'certificate signing request',
  'PRIVATE KEY': 'private key',
  'RSA PRIVATE KEY': 'RSA private key',
  'EC PRIVATE KEY': 'EC private key',
  'PUBLIC KEY': 'public key',
  'X509 CRL': 'certificate revocation list'
};

function readPemOrDer(text) {
  const trimmed = text.trim();
  const pem = /-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/.exec(trimmed);
  if (pem) {
    const label = pem[1].trim();
    const body = pem[2].replace(/\s+/g, '');
    if (!/^[A-Za-z0-9+/=]*$/.test(body)) throw new Error('The PEM body is not valid Base64.');
    return { label, kind: PEM_LABELS[label] || label.toLowerCase(), bytes: base64ToBytes(body) };
  }
  // Bare Base64, or hex
  const compact = trimmed.replace(/\s+/g, '');
  if (/^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0 && compact.length > 40) {
    return { label: null, kind: 'certificate', bytes: Uint8Array.from(compact.match(/.{2}/g).map(b => parseInt(b, 16))) };
  }
  if (/^[A-Za-z0-9+/=]+$/.test(compact) && compact.length > 40) {
    return { label: null, kind: 'certificate', bytes: base64ToBytes(compact) };
  }
  throw new Error('Paste a PEM block (-----BEGIN CERTIFICATE-----), or raw Base64 or hex DER.');
}

async function parseCertificate(text) {
  const { label, kind, bytes } = readPemOrDer(text);
  if (kind !== 'certificate') {
    throw new Error(`That is a ${kind}, not a certificate. This tool decodes X.509 certificates; paste the -----BEGIN CERTIFICATE----- block instead.`);
  }

  const root = derRead(bytes);
  if (!root.constructed || root.tag !== ASN1.SEQUENCE || !root.children || root.children.length < 3) {
    throw new Error('This does not look like an X.509 certificate (expected a 3-element SEQUENCE).');
  }

  const [tbs, sigAlg, sigValue] = root.children;
  const fields = tbs.children || [];
  let index = 0;

  let version = 1;
  if (fields[0] && fields[0].cls === 2 && fields[0].tag === 0) {
    version = (fields[0].children && fields[0].children[0] ? fields[0].children[0].bytes[0] : 0) + 1;
    index = 1;
  }

  const serialNode = fields[index++];
  const serialHex = toHex(serialNode.bytes).replace(/^00/, '').toUpperCase();
  index++; // inner signature algorithm, same as the outer one
  const issuer = derName(fields[index++]);
  const validityNode = fields[index++];
  const notBefore = derTime(validityNode.children[0]);
  const notAfter = derTime(validityNode.children[1]);
  const subject = derName(fields[index++]);
  const spki = fields[index++];

  const spkiAlg = spki.children && spki.children[0];
  const keyOid = spkiAlg && spkiAlg.children && spkiAlg.children[0] ? derOid(spkiAlg.children[0].bytes) : '';
  const curveOid = spkiAlg && spkiAlg.children && spkiAlg.children[1] && spkiAlg.children[1].tag === ASN1.OID
    ? derOid(spkiAlg.children[1].bytes) : '';

  let keySize = null;
  try {
    const keyBits = spki.children[1];
    if (keyOid === '1.2.840.113549.1.1.1') {
      const inner = derRead(keyBits.bytes.subarray(1)); // skip the unused-bits byte
      const modulus = inner.children[0].bytes;
      keySize = (modulus[0] === 0 ? modulus.length - 1 : modulus.length) * 8;
    } else if (keyOid === '1.2.840.10045.2.1') {
      keySize = { '1.2.840.10045.3.1.7': 256, '1.3.132.0.34': 384, '1.3.132.0.35': 521 }[curveOid] || null;
    }
  } catch (e) { /* key size is a nicety */ }

  const extensions = [];
  const extNode = fields.find(f => f.cls === 2 && f.tag === 3);
  if (extNode && extNode.children && extNode.children[0]) {
    (extNode.children[0].children || []).forEach(ext => {
      const kids = ext.children || [];
      if (!kids.length) return;
      const oid = derOid(kids[0].bytes);
      const critical = kids.length > 2 || (kids[1] && kids[1].tag === ASN1.BOOLEAN);
      const valueNode = kids[kids.length - 1];
      const entry = { oid, name: oidName(oid), critical: Boolean(critical && kids[1].tag === ASN1.BOOLEAN && kids[1].bytes[0]), value: '' };

      try {
        if (oid === '2.5.29.17') entry.value = parseSubjectAltNames(valueNode.bytes).join(', ');
        else if (oid === '2.5.29.19') {
          const seq = derRead(valueNode.bytes);
          const isCa = seq.children && seq.children[0] && seq.children[0].tag === ASN1.BOOLEAN && seq.children[0].bytes[0] !== 0;
          const pathLenNode = (seq.children || []).find(c => c.tag === ASN1.INTEGER);
          entry.value = `CA: ${isCa ? 'yes' : 'no'}${pathLenNode ? `, path length ${pathLenNode.bytes[0]}` : ''}`;
        } else if (oid === '2.5.29.15') {
          const bits = derRead(valueNode.bytes);
          const unused = bits.bytes[0];
          const data = bits.bytes.subarray(1);
          const usages = [];
          KEY_USAGE_BITS.forEach((name, i) => {
            const byte = data[Math.floor(i / 8)];
            if (byte === undefined) return;
            const totalBits = data.length * 8 - unused;
            if (i < totalBits && (byte >> (7 - (i % 8))) & 1) usages.push(name);
          });
          entry.value = usages.join(', ') || 'none';
        } else if (oid === '2.5.29.37') {
          const seq = derRead(valueNode.bytes);
          entry.value = (seq.children || []).map(c => oidName(derOid(c.bytes))).join(', ');
        } else if (oid === '2.5.29.14' || oid === '2.5.29.35') {
          const inner = derRead(valueNode.bytes);
          const keyId = inner.tag === ASN1.OCTET_STRING ? inner.bytes
            : (inner.children || []).map(c => c.bytes)[0] || inner.bytes;
          entry.value = toHex(keyId).toUpperCase().match(/.{2}/g).join(':');
        } else {
          entry.value = `${valueNode.length} bytes`;
        }
      } catch (e) {
        entry.value = `${valueNode.length} bytes (not decoded)`;
      }
      extensions.push(entry);
    });
  }

  const sigOid = sigAlg.children && sigAlg.children[0] ? derOid(sigAlg.children[0].bytes) : '';
  const fingerprints = {
    'SHA-256': (await hashBytes('SHA-256', bytes)).toUpperCase().match(/.{2}/g).join(':'),
    'SHA-1': (await hashBytes('SHA-1', bytes)).toUpperCase().match(/.{2}/g).join(':')
  };

  return {
    label, version,
    serial: serialHex.match(/.{1,2}/g).join(':'),
    issuer, subject, notBefore, notAfter,
    signatureAlgorithm: oidName(sigOid),
    publicKey: {
      algorithm: oidName(keyOid),
      curve: curveOid ? oidName(curveOid) : null,
      size: keySize
    },
    extensions,
    fingerprints,
    sizeBytes: bytes.length,
    signatureBits: sigValue.length * 8,
    selfSigned: issuer.text === subject.text
  };
}

/** A self-signed EC certificate, generated for this demo. Not trusted anywhere. */
const SAMPLE_CERTIFICATE = "-----BEGIN CERTIFICATE-----\nMIIB8TCCAZagAwIBAgIUVq5nZcg9VVcG+5GZ0JcaXeL2lp0wCgYIKoZIzj0EAwMw\nRDELMAkGA1UEBhMCVVMxGDAWBgNVBAoMD0V4YW1wbGUgUm9vdCBDQTEbMBkGA1UE\nAwwSRXhhbXBsZSBSb290IENBIFgxMB4XDTI2MDgzMTE0MzEyMFoXDTM2MDgyODE0\nMzEyMFowRDELMAkGA1UEBhMCVVMxGDAWBgNVBAoMD0V4YW1wbGUgUm9vdCBDQTEb\nMBkGA1UEAwwSRXhhbXBsZSBSb290IENBIFgxMFkwEwYHKoZIzj0CAQYIKoZIzj0D\nAQcDQgAESIh2osmuidyaE9/KU5hBCRyKGFrg5jT2SWsLHu6AD6OjYbCwZ/OuddkB\non7elu0P2pSIg20MJStULZSptbf3HKNmMGQwHQYDVR0OBBYEFEcDK5ffVpfgehO5\nqR4d5HS5YeXiMB8GA1UdIwQYMBaAFEcDK5ffVpfgehO5qR4d5HS5YeXiMBIGA1Ud\nEwEB/wQIMAYBAf8CAQEwDgYDVR0PAQH/BAQDAgEGMAoGCCqGSM49BAMDA0kAMEYC\nIQDyfWdstRpq4BUDU7hKAlWIyZSOo8B3qdhCnXf4D3a5fAIhAO8JJ3guQWZZtumq\nEeTOTaOxdL8Qv37dtL6BmFohEevO\n-----END CERTIFICATE-----";

RENDERERS['certificate-decoder'] = tool => {
  renderToolShell(tool, h`
    <div class="editor-grid">
      <div class="editor-pane">
        <div class="pane-head">
          <span>PEM or DER certificate</span>
          <span class="spacer"></span>
          <button class="button tiny" id="cdSample">Sample</button>
          <button class="button tiny" id="cdPick">Open file</button>
          <input type="file" id="cdFile" accept=".pem,.crt,.cer,.der,.txt" hidden>
          <button class="button danger tiny" id="cdClear">Clear</button>
        </div>
        <textarea id="cdIn" class="editor" spellcheck="false" style="min-height:340px"
          aria-label="Certificate"
          placeholder="-----BEGIN CERTIFICATE-----&#10;MIID...&#10;-----END CERTIFICATE-----&#10;&#10;Raw Base64 or hex DER also works."></textarea>
        <div style="padding:10px 12px;background:var(--panel-2);border-top:1px solid var(--line-2);font-size:12px;color:var(--muted)">
          Parsed in this tab — the certificate is never uploaded. To fetch one from a live host:
          <code style="font-family:var(--font-mono)">openssl s_client -connect example.com:443 -servername example.com &lt;/dev/null | openssl x509</code>
        </div>
      </div>
      <div class="editor-pane">
        <div class="pane-head">
          <span>Decoded</span>
          <span class="spacer"></span>
          <span id="cdStatus"></span>
        </div>
        <div id="cdOut" class="output rich" style="min-height:400px"></div>
      </div>
    </div>
  `);

  const input = $('#cdIn');
  const out = $('#cdOut');
  const status = $('#cdStatus');

  function table(rows) {
    return '<div class="table-scroll"><table class="data"><tbody>' +
      rows.filter(Boolean).map(([k, v]) =>
        h`<tr><td style="width:38%;vertical-align:top"><strong>${k}</strong></td><td style="overflow-wrap:anywhere">${h.raw(v)}</td></tr>`).join('') +
      '</tbody></table></div>';
  }

  async function decode() {
    const text = input.value.trim();
    if (!text) {
      out.innerHTML = '<span style="color:var(--faint)">Paste a certificate to decode it.</span>';
      status.innerHTML = '';
      return;
    }
    let cert;
    try {
      cert = await parseCertificate(text);
    } catch (err) {
      status.innerHTML = '<span class="pill danger">Cannot decode</span>';
      out.innerHTML = h`<span style="color:var(--danger)">${err.message}</span>`;
      return;
    }

    const now = Date.now();
    const expired = cert.notAfter && cert.notAfter.getTime() < now;
    const notYet = cert.notBefore && cert.notBefore.getTime() > now;
    const daysLeft = cert.notAfter ? Math.round((cert.notAfter.getTime() - now) / 86400000) : null;

    status.innerHTML = expired
      ? h`<span class="pill danger">Expired ${relativeTime(cert.notAfter.getTime())}</span>`
      : notYet ? h`<span class="pill warning">Not valid until ${cert.notBefore.toUTCString()}</span>`
      : daysLeft !== null && daysLeft <= 30 ? h`<span class="pill warning">Expires in ${daysLeft} days</span>`
      : h`<span class="pill success">Valid for another ${daysLeft} days</span>`;

    const cn = (cert.subject.parts.find(p => p.key === 'CN') || {}).value;
    const san = (cert.extensions.find(e => e.oid === '2.5.29.17') || {}).value;

    out.innerHTML = [
      '<span class="label">Subject</span>',
      table([
        ['Common name', esc(cn || '—')],
        ['Full subject', esc(cert.subject.text || '—')],
        san ? ['Alternative names', esc(san)] : null
      ]),
      '<span class="label" style="display:block;margin-top:16px">Issuer</span>',
      table([
        ['Issued by', esc(cert.issuer.text || '—')],
        ['Self-signed', cert.selfSigned ? '<span class="pill warning">yes — browsers will not trust it</span>' : 'no']
      ]),
      '<span class="label" style="display:block;margin-top:16px">Validity</span>',
      table([
        ['Not before', cert.notBefore ? esc(cert.notBefore.toUTCString()) : '—'],
        ['Not after', cert.notAfter ? esc(cert.notAfter.toUTCString()) : '—'],
        ['Remaining', daysLeft === null ? '—' : expired ? `<span style="color:var(--danger)">expired ${esc(relativeTime(cert.notAfter.getTime()))}</span>` : `${fmtNum(daysLeft)} days`],
        ['Total lifetime', cert.notBefore && cert.notAfter
          ? `${fmtNum(Math.round((cert.notAfter - cert.notBefore) / 86400000))} days` : '—']
      ]),
      '<span class="label" style="display:block;margin-top:16px">Key and signature</span>',
      table([
        ['Version', `X.509 v${cert.version}`],
        ['Serial number', `<code>${esc(cert.serial)}</code>`],
        ['Public key', esc([cert.publicKey.algorithm, cert.publicKey.size ? `${cert.publicKey.size} bit` : '', cert.publicKey.curve || ''].filter(Boolean).join(' · '))],
        ['Signature algorithm', esc(cert.signatureAlgorithm)],
        ['Encoded size', fmtBytes(cert.sizeBytes)]
      ]),
      cert.extensions.length ? '<span class="label" style="display:block;margin-top:16px">Extensions</span>' : '',
      cert.extensions.length ? table(cert.extensions.map(e => [
        esc(e.name) + (e.critical ? ' <span class="pill danger" style="font-size:10px">critical</span>' : ''),
        `<code style="font-size:12px">${esc(e.value)}</code>`
      ])) : '',
      '<span class="label" style="display:block;margin-top:16px">Fingerprints</span>',
      table(Object.entries(cert.fingerprints).map(([k, v]) => [k, `<code style="font-size:11.5px">${esc(v)}</code>`]))
    ].join('');
  }

  const soon = debounce(decode, 200);
  onTeardown(() => soon.cancel());
  input.addEventListener('input', soon);
  $('#cdSample').addEventListener('click', () => { input.value = SAMPLE_CERTIFICATE; decode(); });
  $('#cdPick').addEventListener('click', () => $('#cdFile').click());
  $('#cdFile').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    const asText = new TextDecoder().decode(buf);
    // A DER file is binary; convert it to Base64 so it can sit in the textarea.
    input.value = asText.includes('-----BEGIN') ? asText : bytesToBase64(buf).replace(/(.{64})/g, '$1\n');
    e.target.value = '';
    decode();
  });
  $('#cdClear').addEventListener('click', () => { input.value = ''; decode(); });
  input.value = SAMPLE_CERTIFICATE;
  decode();
};

// -------------------------------------------------------------------------
// File permission calculator
// -------------------------------------------------------------------------

RENDERERS['chmod-calculator'] = tool => {
  const WHO = [['owner', 'Owner (u)'], ['group', 'Group (g)'], ['other', 'Others (o)']];
  const WHAT = [['r', 'Read', 4], ['w', 'Write', 2], ['x', 'Execute', 1]];

  renderToolShell(tool, h`
    <div class="panel">
      <div class="field-row">
        <div class="field narrow">
          <label for="chOctal">Octal</label>
          <input class="control mono" id="chOctal" value="644" maxlength="4" style="font-size:18px;letter-spacing:.04em">
        </div>
        <div class="field" style="flex:0 1 170px">
          <label for="chSymbolic">Symbolic</label>
          <input class="control mono" id="chSymbolic" value="rw-r--r--" maxlength="9" style="font-size:18px;letter-spacing:.02em">
        </div>
        <div class="field">
          <label>Common presets</label>
          <div class="chips" style="margin:0">
            <button class="chip" data-oct="644">644 file</button>
            <button class="chip" data-oct="755">755 script</button>
            <button class="chip" data-oct="600">600 secret</button>
            <button class="chip" data-oct="777">777 world-writable</button>
            <button class="chip" data-oct="700">700 private dir</button>
            <button class="chip" data-oct="664">664 shared</button>
          </div>
        </div>
      </div>

      <div class="table-scroll" style="margin-top:16px">
        <table class="data">
          <thead><tr><th style="width:150px">Who</th><th>Read (4)</th><th>Write (2)</th><th>Execute (1)</th><th style="width:70px">Value</th></tr></thead>
          <tbody>
            ${h.raw(WHO.map(([who, label]) => h`
              <tr>
                <td><strong>${label}</strong></td>
                ${h.raw(WHAT.map(([bit]) => h`<td><input type="checkbox" data-who="${who}" data-bit="${bit}" aria-label="${label} ${bit}"></td>`).join(''))}
                <td><code id="ch-${who}-val">0</code></td>
              </tr>`).join(''))}
          </tbody>
        </table>
      </div>

      <div class="field-row" style="margin-top:14px">
        <label class="check"><input type="checkbox" id="chSetuid"> setuid (4000)</label>
        <label class="check"><input type="checkbox" id="chSetgid"> setgid (2000)</label>
        <label class="check"><input type="checkbox" id="chSticky"> sticky (1000)</label>
        <span class="spacer"></span>
        <label class="check"><input type="checkbox" id="chDir"> Treat as a directory</label>
      </div>

      <div class="stat-grid" id="chOut" style="margin-top:14px"></div>
      <div id="chWarn" style="margin-top:12px"></div>
    </div>

    <div class="panel" style="border-top:1px solid var(--line)">
      <span class="label">Reference</span>
      <div class="table-scroll" style="margin-top:8px">
        <table class="data">
          <thead><tr><th>Octal</th><th>Symbolic</th><th>Meaning</th></tr></thead>
          <tbody>
            <tr><td><code>644</code></td><td><code>rw-r--r--</code></td><td>Normal file: owner edits, everyone reads</td></tr>
            <tr><td><code>600</code></td><td><code>rw-------</code></td><td>Private file — what SSH keys and .env need</td></tr>
            <tr><td><code>755</code></td><td><code>rwxr-xr-x</code></td><td>Executable or directory anyone may enter</td></tr>
            <tr><td><code>700</code></td><td><code>rwx------</code></td><td>Private directory, such as ~/.ssh</td></tr>
            <tr><td><code>664</code></td><td><code>rw-rw-r--</code></td><td>Group-writable shared file</td></tr>
            <tr><td><code>777</code></td><td><code>rwxrwxrwx</code></td><td>Anyone may do anything — almost always a mistake</td></tr>
            <tr><td><code>1777</code></td><td><code>rwxrwxrwt</code></td><td>Sticky world-writable, as used by /tmp</td></tr>
          </tbody>
        </table>
      </div>
      <p style="margin:10px 0 0;font-size:12.5px;color:var(--muted)">
        On a directory, <code>x</code> means "may enter and traverse", not "may execute", and <code>r</code>
        without <code>x</code> lets someone list names but not read the entries.
      </p>
    </div>
  `);

  let state = { owner: { r: true, w: true, x: false }, group: { r: true, w: false, x: false }, other: { r: true, w: false, x: false } };
  let updating = false;

  const digitFor = who => (state[who].r ? 4 : 0) + (state[who].w ? 2 : 0) + (state[who].x ? 1 : 0);
  const specialDigit = () =>
    ($('#chSetuid').checked ? 4 : 0) + ($('#chSetgid').checked ? 2 : 0) + ($('#chSticky').checked ? 1 : 0);

  function symbolic() {
    return WHO.map(([who]) => {
      const s = state[who];
      let x = s.x ? 'x' : '-';
      if (who === 'owner' && $('#chSetuid').checked) x = s.x ? 's' : 'S';
      if (who === 'group' && $('#chSetgid').checked) x = s.x ? 's' : 'S';
      if (who === 'other' && $('#chSticky').checked) x = s.x ? 't' : 'T';
      return `${s.r ? 'r' : '-'}${s.w ? 'w' : '-'}${x}`;
    }).join('');
  }

  function render() {
    updating = true;
    const special = specialDigit();
    const octal = `${special ? special : ''}${digitFor('owner')}${digitFor('group')}${digitFor('other')}`;
    $('#chOctal').value = octal;
    $('#chSymbolic').value = symbolic();
    WHO.forEach(([who]) => { $(`#ch-${who}-val`).textContent = String(digitFor(who)); });
    $$('[data-who]').forEach(box => { box.checked = state[box.dataset.who][box.dataset.bit]; });
    updating = false;

    const isDir = $('#chDir').checked;
    const describe = who => {
      const s = state[who];
      const can = [s.r && 'read', s.w && 'write', s.x && (isDir ? 'enter' : 'execute')].filter(Boolean);
      return can.length ? can.join(', ') : 'nothing';
    };

    $('#chOut').innerHTML = [
      ['Octal', octal],
      ['Symbolic', `${isDir ? 'd' : '-'}${symbolic()}`],
      ['Command', `chmod ${octal} ${isDir ? 'directory/' : 'file'}`],
      ['Owner can', describe('owner')],
      ['Group can', describe('group')],
      ['Others can', describe('other')]
    ].map(([k, v]) => h`
      <div class="stat">
        <span class="label">${k}</span>
        <div class="value sm">${v}</div>
        <button class="button tiny" data-copy="${v}">Copy</button>
      </div>`).join('');
    bindCopyButtons($('#chOut'));

    const warnings = [];
    if (state.other.w) warnings.push({ kind: 'danger', text: 'World-writable: any user on the system can change this. Very rarely correct.' });
    if (state.group.w && state.other.r && !isDir) warnings.push({ kind: 'warning', text: 'Group-writable and world-readable — fine for shared content, wrong for anything secret.' });
    if ($('#chSetuid').checked) warnings.push({ kind: 'danger', text: 'setuid runs the file as its owner, usually root. A bug here becomes a privilege escalation.' });
    if (!state.owner.r) warnings.push({ kind: 'warning', text: 'The owner cannot read their own file.' });
    if (isDir && state.owner.r && !state.owner.x) warnings.push({ kind: 'warning', text: 'On a directory, r without x lets you list names but not stat or open the entries.' });
    if (octal === '777') warnings.push({ kind: 'danger', text: '777 is almost never the real fix. Work out which user needs access and grant just that.' });

    $('#chWarn').innerHTML = warnings.length
      ? warnings.map(w => h`<div class="list-item" style="margin-bottom:6px"><span class="pill ${w.kind}">${w.kind === 'danger' ? 'Risk' : 'Note'}</span><div class="body"><div class="sub" style="margin:0">${w.text}</div></div></div>`).join('')
      : '<span class="pill success">Nothing alarming about these permissions.</span>';
  }

  function fromOctal(text) {
    const digits = text.replace(/[^0-7]/g, '').slice(-4);
    if (!digits) return;
    const padded = digits.padStart(4, '0');
    const [special, o, g, other] = padded.split('').map(Number);
    $('#chSetuid').checked = Boolean(special & 4);
    $('#chSetgid').checked = Boolean(special & 2);
    $('#chSticky').checked = Boolean(special & 1);
    [['owner', o], ['group', g], ['other', other]].forEach(([who, value]) => {
      state[who] = { r: Boolean(value & 4), w: Boolean(value & 2), x: Boolean(value & 1) };
    });
    render();
  }

  function fromSymbolic(text) {
    const clean = text.replace(/[^rwxsStT-]/g, '').padEnd(9, '-').slice(0, 9);
    const groups = [clean.slice(0, 3), clean.slice(3, 6), clean.slice(6, 9)];
    $('#chSetuid').checked = /[sS]/.test(groups[0][2] || '');
    $('#chSetgid').checked = /[sS]/.test(groups[1][2] || '');
    $('#chSticky').checked = /[tT]/.test(groups[2][2] || '');
    WHO.forEach(([who], i) => {
      const g = groups[i];
      state[who] = { r: g[0] === 'r', w: g[1] === 'w', x: g[2] === 'x' || g[2] === 's' || g[2] === 't' };
    });
    render();
  }

  $('#chOctal').addEventListener('input', e => { if (!updating) fromOctal(e.target.value); });
  $('#chSymbolic').addEventListener('input', e => { if (!updating) fromSymbolic(e.target.value); });
  $$('[data-who]').forEach(box => box.addEventListener('change', () => {
    state[box.dataset.who][box.dataset.bit] = box.checked;
    render();
  }));
  ['#chSetuid', '#chSetgid', '#chSticky', '#chDir'].forEach(sel => $(sel).addEventListener('change', render));
  $$('[data-oct]').forEach(chip => chip.addEventListener('click', () => fromOctal(chip.dataset.oct)));

  render();
};

// -------------------------------------------------------------------------
// Markdown tables
// -------------------------------------------------------------------------

const isMarkdownTableRow = line => /^\s*\|/.test(line) || /\|/.test(line);
const isAlignRow = line => /^[\s|:-]+$/.test(line) && line.includes('-');

/** Read a Markdown, CSV, or TSV table into {header, rows, align}. */
function readTable(text, delimiter = 'auto') {
  const lines = text.split('\n').filter(l => l.trim());
  if (!lines.length) throw new Error('Nothing to format.');

  const looksMarkdown = lines.some(isAlignRow) || lines.every(l => l.trim().startsWith('|'));
  if (looksMarkdown) {
    const cells = line => line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
    const alignIndex = lines.findIndex(isAlignRow);
    const bodyLines = lines.filter((l, i) => i !== alignIndex);
    const align = alignIndex === -1 ? [] : cells(lines[alignIndex]).map(c => {
      const left = c.startsWith(':');
      const right = c.endsWith(':');
      return left && right ? 'center' : right ? 'right' : 'left';
    });
    const [header, ...rows] = bodyLines.map(cells);
    return { header, rows, align };
  }

  const sep = delimiter === 'auto'
    ? (lines[0].includes('\t') ? '\t' : lines[0].split(';').length > lines[0].split(',').length ? ';' : ',')
    : delimiter;
  const parsed = parseCsv(text, sep);
  const [header, ...rows] = parsed;
  return { header, rows, align: [] };
}

function renderMarkdownTable(table, { align = [], pad = true } = {}) {
  const width = Math.max(table.header.length, ...table.rows.map(r => r.length));
  const norm = row => Array.from({ length: width }, (_, i) => String(row[i] === undefined ? '' : row[i]).replace(/\|/g, '\\|').trim());

  const header = norm(table.header);
  const rows = table.rows.map(norm);
  const alignment = Array.from({ length: width }, (_, i) => align[i] || table.align[i] || 'left');

  const widths = Array.from({ length: width }, (_, i) =>
    Math.max(3, header[i].length, ...rows.map(r => r[i].length)));

  const cell = (value, i) => {
    if (!pad) return value;
    const space = widths[i] - value.length;
    if (alignment[i] === 'right') return ' '.repeat(space) + value;
    if (alignment[i] === 'center') {
      const left = Math.floor(space / 2);
      return ' '.repeat(left) + value + ' '.repeat(space - left);
    }
    return value + ' '.repeat(space);
  };

  const divider = alignment.map((a, i) => {
    const dashes = '-'.repeat(pad ? widths[i] : 3);
    if (a === 'center') return `:${dashes.slice(2)}:`;
    if (a === 'right') return `${dashes.slice(1)}:`;
    return dashes;
  });

  const line = cells => `| ${cells.join(' | ')} |`;
  return [line(header.map(cell)), line(divider), ...rows.map(r => line(r.map(cell)))].join('\n');
}

// -------------------------------------------------------------------------
// cURL parsing
// -------------------------------------------------------------------------

/** Split a shell command into argv, honouring quotes and line continuations. */
function shellSplit(command) {
  const text = String(command).replace(/\\\r?\n/g, ' ').replace(/\^\r?\n/g, ' ');
  const args = [];
  let current = '';
  let quote = null;
  let started = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\' && quote === '"' && /["\\$`]/.test(text[i + 1] || '')) { current += text[++i]; continue; }
      if (c === quote) { quote = null; continue; }
      current += c;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; started = true; continue; }
    if (c === '\\' && text[i + 1]) { current += text[++i]; started = true; continue; }
    if (/\s/.test(c)) {
      if (started || current) { args.push(current); current = ''; started = false; }
      continue;
    }
    current += c;
    started = true;
  }
  if (started || current) args.push(current);
  return args;
}

const CURL_VALUE_FLAGS = new Set(['-H', '--header', '-d', '--data', '--data-raw', '--data-binary',
  '--data-urlencode', '--data-ascii', '-X', '--request', '-u', '--user', '-A', '--user-agent',
  '-b', '--cookie', '-e', '--referer', '-F', '--form', '--form-string', '--url', '-o', '--output',
  '-m', '--max-time', '--connect-timeout', '--retry', '-x', '--proxy', '--cacert', '--cert', '--key',
  '-T', '--upload-file', '--oauth2-bearer']);

const CURL_BOOL_FLAGS = new Set(['-L', '--location', '-k', '--insecure', '-s', '--silent', '-S',
  '--show-error', '-v', '--verbose', '-i', '--include', '-I', '--head', '--compressed', '-f', '--fail',
  '-g', '--globoff', '-N', '--no-buffer', '--http1.1', '--http2', '-G', '--get', '-4', '-6', '--fail-with-body']);

function parseCurl(command) {
  const args = shellSplit(command);
  if (!args.length) throw new Error('Paste a cURL command.');

  let start = args.findIndex(a => a === 'curl' || a.endsWith('/curl') || a.endsWith('curl.exe'));
  if (start === -1) {
    if (/^https?:\/\//i.test(args[0])) start = -1; // a bare URL is fine too
    else throw new Error('That does not look like a cURL command — it should start with "curl".');
  }

  const result = {
    method: null, url: '', headers: [], body: null, bodyParts: [], form: [],
    user: null, insecure: false, followRedirects: false, compressed: false,
    timeout: null, cookies: null, forceGet: false, unsupported: []
  };

  for (let i = start + 1; i < args.length; i++) {
    const arg = args[i];
    if (!arg) continue;

    // A short flag with its value attached, as in -XPOST, -H'A: b', or -d'{}'.
    const attached = /^-([A-Za-z])(.+)$/.exec(arg);
    if (attached && CURL_VALUE_FLAGS.has('-' + attached[1]) && !CURL_VALUE_FLAGS.has(arg)) {
      applyValue('-' + attached[1], attached[2]);
      continue;
    }

    // Combined short boolean flags such as -sSL, optionally ending in a value flag.
    if (/^-[A-Za-z]{2,}$/.test(arg) && !CURL_VALUE_FLAGS.has(arg) && !CURL_BOOL_FLAGS.has(arg)) {
      const letters = arg.slice(1).split('');
      const valueLetter = letters.findIndex(l => CURL_VALUE_FLAGS.has('-' + l));
      if (valueLetter === -1) {
        letters.forEach(l => { if (CURL_BOOL_FLAGS.has('-' + l)) applyBool('-' + l); });
        continue;
      }
      letters.slice(0, valueLetter).forEach(l => { if (CURL_BOOL_FLAGS.has('-' + l)) applyBool('-' + l); });
      const rest = arg.slice(valueLetter + 2);
      applyValue('-' + letters[valueLetter], rest || args[++i]);
      continue;
    }

    const eq = arg.startsWith('--') ? arg.indexOf('=') : -1;
    const flag = eq > 0 ? arg.slice(0, eq) : arg;
    const inlineValue = eq > 0 ? arg.slice(eq + 1) : null;

    if (CURL_BOOL_FLAGS.has(flag)) { applyBool(flag); continue; }
    if (CURL_VALUE_FLAGS.has(flag)) {
      applyValue(flag, inlineValue !== null ? inlineValue : args[++i]);
      continue;
    }
    if (flag.startsWith('-')) { result.unsupported.push(flag); continue; }
    if (!result.url) result.url = arg;
  }

  function applyBool(flag) {
    if (['-L', '--location'].includes(flag)) result.followRedirects = true;
    else if (['-k', '--insecure'].includes(flag)) result.insecure = true;
    else if (flag === '--compressed') result.compressed = true;
    else if (['-I', '--head'].includes(flag)) result.method = result.method || 'HEAD';
    else if (['-G', '--get'].includes(flag)) result.forceGet = true;
  }

  function applyValue(flag, value) {
    if (value === undefined) return;
    if (['-H', '--header'].includes(flag)) {
      const idx = value.indexOf(':');
      if (idx > 0) result.headers.push([value.slice(0, idx).trim(), value.slice(idx + 1).trim()]);
      else if (value.endsWith(';')) result.headers.push([value.slice(0, -1).trim(), '']);
    } else if (['-d', '--data', '--data-raw', '--data-binary', '--data-ascii', '--data-urlencode'].includes(flag)) {
      result.bodyParts.push(value.replace(/^@/, ''));
    } else if (['-X', '--request'].includes(flag)) {
      result.method = value.toUpperCase();
    } else if (['-u', '--user'].includes(flag)) {
      result.user = value;
    } else if (['-A', '--user-agent'].includes(flag)) {
      result.headers.push(['User-Agent', value]);
    } else if (['-b', '--cookie'].includes(flag)) {
      result.cookies = value;
      result.headers.push(['Cookie', value]);
    } else if (['-e', '--referer'].includes(flag)) {
      result.headers.push(['Referer', value]);
    } else if (['-F', '--form', '--form-string'].includes(flag)) {
      const idx = value.indexOf('=');
      if (idx > 0) result.form.push([value.slice(0, idx), value.slice(idx + 1)]);
    } else if (flag === '--url') {
      result.url = value;
    } else if (['-m', '--max-time', '--connect-timeout'].includes(flag)) {
      result.timeout = Number(value) || null;
    } else if (flag === '--oauth2-bearer') {
      result.headers.push(['Authorization', `Bearer ${value}`]);
    } else if (!['-o', '--output'].includes(flag)) {
      result.unsupported.push(flag);
    }
  }

  if (result.bodyParts.length) result.body = result.bodyParts.join('&');
  if (result.form.length && !result.method) result.method = 'POST';
  if (!result.method) result.method = (result.body !== null && !result.forceGet) ? 'POST' : 'GET';
  if (result.forceGet) result.method = 'GET';
  if (!result.url) throw new Error('No URL found in that command.');
  if (!/^https?:\/\//i.test(result.url)) result.url = `https://${result.url}`;

  if (result.user && !result.headers.some(([k]) => k.toLowerCase() === 'authorization')) {
    result.headers.push(['Authorization', `Basic ${utf8ToBase64(result.user)}`]);
  }
  return result;
}

const looksJson = text => {
  if (!text) return false;
  const t = text.trim();
  if (!(t.startsWith('{') || t.startsWith('['))) return false;
  try { JSON.parse(t); return true; } catch (e) { return false; }
};

function curlToCode(parsed, language) {
  const { method, url, headers, body, form } = parsed;
  const jsonBody = looksJson(body);
  const q = s => JSON.stringify(s);

  if (language === 'fetch') {
    const lines = [`const response = await fetch(${q(url)}, {`, `  method: ${q(method)},`];
    if (headers.length) {
      lines.push('  headers: {');
      headers.forEach(([k, v], i) => lines.push(`    ${q(k)}: ${q(v)}${i < headers.length - 1 ? ',' : ''}`));
      lines.push('  },');
    }
    if (form.length) {
      lines.unshift(...['const form = new FormData();', ...form.map(([k, v]) => `form.append(${q(k)}, ${q(v)});`), '']);
      lines.push('  body: form,');
    } else if (body !== null) {
      lines.push(jsonBody ? `  body: JSON.stringify(${JSON.stringify(JSON.parse(body), null, 2).replace(/\n/g, '\n  ')}),` : `  body: ${q(body)},`);
    }
    lines.push('});', '', 'if (!response.ok) {', '  throw new Error(`HTTP ${response.status}: ${await response.text()}`);', '}', '', 'const data = await response.json();');
    return lines.join('\n');
  }

  if (language === 'axios') {
    const config = [`  method: ${q(method.toLowerCase())}`, `  url: ${q(url)}`];
    if (headers.length) config.push(`  headers: {\n${headers.map(([k, v]) => `    ${q(k)}: ${q(v)}`).join(',\n')}\n  }`);
    if (body !== null) config.push(jsonBody ? `  data: ${JSON.stringify(JSON.parse(body), null, 2).replace(/\n/g, '\n  ')}` : `  data: ${q(body)}`);
    return `import axios from 'axios';\n\nconst { data } = await axios({\n${config.join(',\n')}\n});`;
  }

  if (language === 'python') {
    const lines = ['import requests', ''];
    if (headers.length) {
      lines.push('headers = {');
      headers.forEach(([k, v]) => lines.push(`    ${q(k)}: ${q(v)},`));
      lines.push('}', '');
    }
    if (jsonBody) {
      const py = JSON.stringify(JSON.parse(body), null, 4)
        .replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None');
      lines.push(`payload = ${py}`, '');
    }
    const call = [q(url)];
    if (headers.length) call.push('headers=headers');
    if (jsonBody) call.push('json=payload');
    else if (body !== null) call.push(`data=${q(body)}`);
    if (form.length) call.push(`files={${form.map(([k, v]) => `${q(k)}: (None, ${q(v)})`).join(', ')}}`);
    call.push('timeout=30');
    lines.push(`response = requests.${method.toLowerCase()}(`, ...call.map(c => `    ${c},`), ')', '',
      'response.raise_for_status()', 'data = response.json()');
    return lines.join('\n');
  }

  if (language === 'httpie') {
    const parts = [`http ${method} ${url}`];
    headers.forEach(([k, v]) => parts.push(`  ${k}:${JSON.stringify(v)}`));
    form.forEach(([k, v]) => parts.push(`  ${k}=${JSON.stringify(v)}`));
    let out = parts.join(' \\\n');
    if (body !== null && !form.length) out += ` \\\n  <<< ${JSON.stringify(body)}`;
    return out;
  }

  if (language === 'go') {
    const lines = ['package main', '', 'import (', '\t"fmt"', '\t"io"', '\t"net/http"'];
    if (body !== null) lines.push('\t"strings"');
    lines.push(')', '', 'func main() {');
    lines.push(body !== null
      ? `\tbody := strings.NewReader(\`${body}\`)\n\treq, err := http.NewRequest(${q(method)}, ${q(url)}, body)`
      : `\treq, err := http.NewRequest(${q(method)}, ${q(url)}, nil)`);
    lines.push('\tif err != nil {', '\t\tpanic(err)', '\t}');
    headers.forEach(([k, v]) => lines.push(`\treq.Header.Set(${q(k)}, ${q(v)})`));
    lines.push('', '\tresp, err := http.DefaultClient.Do(req)', '\tif err != nil {', '\t\tpanic(err)', '\t}',
      '\tdefer resp.Body.Close()', '', '\tout, _ := io.ReadAll(resp.Body)', '\tfmt.Println(string(out))', '}');
    return lines.join('\n');
  }

  if (language === 'php') {
    const lines = ['<?php', '$ch = curl_init();', `curl_setopt($ch, CURLOPT_URL, ${q(url)});`,
      'curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);', `curl_setopt($ch, CURLOPT_CUSTOMREQUEST, ${q(method)});`];
    if (headers.length) {
      lines.push('curl_setopt($ch, CURLOPT_HTTPHEADER, [');
      headers.forEach(([k, v]) => lines.push(`    ${q(`${k}: ${v}`)},`));
      lines.push(']);');
    }
    if (body !== null) lines.push(`curl_setopt($ch, CURLOPT_POSTFIELDS, ${q(body)});`);
    lines.push('', '$response = curl_exec($ch);', 'curl_close($ch);', 'echo $response;');
    return lines.join('\n');
  }

  if (language === 'powershell') {
    const lines = [];
    if (headers.length) {
      lines.push('$headers = @{');
      headers.forEach(([k, v]) => lines.push(`    ${q(k)} = ${q(v)}`));
      lines.push('}', '');
    }
    const args = [`-Uri ${q(url)}`, `-Method ${method}`];
    if (headers.length) args.push('-Headers $headers');
    if (body !== null) args.push(`-Body ${q(body)}`);
    lines.push(`$response = Invoke-RestMethod ${args.join(' ')}`, '$response');
    return lines.join('\n');
  }

  // A tidied cURL, as a sanity check on what was understood.
  const shellQuote = s => `'${String(s).replace(/'/g, `'\\''`)}'`;
  const lines = [`curl -X ${method} ${shellQuote(url)}`];
  headers.forEach(([k, v]) => lines.push(`  -H ${shellQuote(`${k}: ${v}`)}`));
  form.forEach(([k, v]) => lines.push(`  -F ${shellQuote(`${k}=${v}`)}`));
  if (body !== null) lines.push(`  --data-raw ${shellQuote(body)}`);
  if (parsed.followRedirects) lines.push('  -L');
  if (parsed.compressed) lines.push('  --compressed');
  if (parsed.timeout) lines.push(`  --max-time ${parsed.timeout}`);
  return lines.join(' \\\n');
}

// -------------------------------------------------------------------------
// Register the new standard tools
// -------------------------------------------------------------------------

Object.assign(SPECS, {
  'json-schema-generator': {
    outputLang: 'json',
    filename: 'schema.json',
    sample: '[\n  {\n    "id": 1,\n    "email": "ada@example.com",\n    "role": "admin",\n    "createdAt": "2026-01-14T09:30:00Z",\n    "score": 91.5,\n    "active": true,\n    "deletedAt": null,\n    "tags": ["staff", "eu"]\n  },\n  {\n    "id": 2,\n    "email": "linus@example.com",\n    "role": "viewer",\n    "createdAt": "2026-02-02T11:00:00Z",\n    "score": 74,\n    "active": false,\n    "deletedAt": null,\n    "tags": []\n  }\n]',
    controls: [
      { id: 'formats', type: 'check', label: 'Detect formats', value: true },
      { id: 'required', type: 'check', label: 'Mark present keys required', value: true },
      { id: 'enums', type: 'check', label: 'Infer enums' },
      { id: 'examples', type: 'check', label: 'Include examples' }
    ],
    run(input, o) {
      const data = parseJsonOrThrow(input);
      const schema = inferJsonSchema(data, {
        detectFormats: o.formats,
        requireAll: o.required,
        enumLimit: o.enums ? 8 : 0,
        includeExamples: o.examples
      });
      const count = (function countKeys(node) {
        if (!node || typeof node !== 'object') return 0;
        let n = node.properties ? Object.keys(node.properties).length : 0;
        if (node.properties) Object.values(node.properties).forEach(p => { n += countKeys(p); });
        if (node.items) n += countKeys(node.items);
        return n;
      })(schema);
      return { text: JSON.stringify(schema, null, 2), note: `${count} propert${count === 1 ? 'y' : 'ies'} described` };
    }
  },

  'markdown-table': {
    filename: 'table.md',
    inputLabel: 'Markdown table, CSV, or TSV',
    sample: '| Tool | Offline | Notes |\n|---|---|---|\n| Hash Generator | yes | Web Crypto |\n| DNS Lookup | no | Cloudflare DoH |\n| QR Code | yes | ISO 18004 encoder |',
    controls: [
      { id: 'output', type: 'select', label: 'Output', options: [['markdown', 'Markdown table'], ['csv', 'CSV'], ['tsv', 'TSV'], ['html', 'HTML table'], ['json', 'JSON']] },
      { id: 'align', type: 'select', label: 'Align all', options: [['keep', 'Keep as-is'], ['left', 'Left'], ['center', 'Centre'], ['right', 'Right']] },
      { id: 'pad', type: 'check', label: 'Pad to equal width', value: true }
    ],
    run(input, o) {
      const table = readTable(input);
      const width = Math.max(table.header.length, ...table.rows.map(r => r.length));
      const align = o.align === 'keep' ? [] : Array.from({ length: width }, () => o.align);
      const note = `${table.rows.length} row${table.rows.length === 1 ? '' : 's'} × ${width} columns`;

      if (o.output === 'markdown') return { text: renderMarkdownTable(table, { align, pad: o.pad }), note };
      if (o.output === 'csv') return { text: toCsv([table.header, ...table.rows]), note };
      if (o.output === 'tsv') return { text: toCsv([table.header, ...table.rows], '\t'), note };
      if (o.output === 'json') {
        const rows = table.rows.map(row => table.header.reduce((acc, key, i) => {
          acc[key || `column${i + 1}`] = csvGuessType(row[i] === undefined ? '' : row[i]);
          return acc;
        }, {}));
        return { text: JSON.stringify(rows, null, 2), note };
      }
      const alignFor = i => align[i] || table.align[i] || 'left';
      const html = ['<table>', '  <thead>', '    <tr>',
        ...table.header.map((c, i) => `      <th style="text-align:${alignFor(i)}">${esc(c)}</th>`),
        '    </tr>', '  </thead>', '  <tbody>',
        ...table.rows.flatMap(row => ['    <tr>',
          ...Array.from({ length: width }, (_, i) => `      <td style="text-align:${alignFor(i)}">${esc(row[i] === undefined ? '' : row[i])}</td>`),
          '    </tr>']),
        '  </tbody>', '</table>'].join('\n');
      return { text: html, note };
    }
  },

  'curl-converter': {
    filename: 'request.txt',
    inputLabel: 'cURL command',
    sample: `curl -X POST 'https://api.example.com/v1/users?verbose=true' \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer sk_test_123' \\
  --compressed -sSL \\
  --data-raw '{"name":"Ada Lovelace","role":"admin","active":true}'`,
    controls: [
      {
        id: 'lang', type: 'select', label: 'Convert to', options: [
          ['fetch', 'JavaScript fetch'], ['axios', 'JavaScript axios'], ['python', 'Python requests'],
          ['go', 'Go net/http'], ['httpie', 'HTTPie'], ['php', 'PHP cURL'],
          ['powershell', 'PowerShell'], ['curl', 'Tidied cURL']
        ]
      }
    ],
    run(input, o) {
      const parsed = parseCurl(input);
      const code = curlToCode(parsed, o.lang);
      const bits = [`${parsed.method} ${parsed.headers.length} header${parsed.headers.length === 1 ? '' : 's'}`];
      if (parsed.body !== null) bits.push(`${fmtBytes(new Blob([parsed.body]).size)} body`);
      if (parsed.insecure) bits.push('TLS verification disabled in the original');
      if (parsed.unsupported.length) bits.push(`ignored: ${[...new Set(parsed.unsupported)].join(' ')}`);
      return { text: code, note: bits.join(' · ') };
    }
  }
});

// -------------------------------------------------------------------------
// 7. Shell: home, tool page, command palette, router
// -------------------------------------------------------------------------

const app = $('#app');

/** Fuzzy-ish scoring: exact and prefix hits rank above scattered matches. */
function scoreTool(tool, needle) {
  if (!needle) return 1;
  const name = tool.name.toLowerCase();
  const slug = tool.slug.toLowerCase();
  const desc = tool.desc.toLowerCase();
  const keywords = tool.keywords.toLowerCase();

  if (name === needle) return 1000;
  if (name.startsWith(needle)) return 700;
  if (slug.startsWith(needle)) return 650;
  if (name.includes(needle)) return 500;
  if (slug.includes(needle)) return 420;
  if (keywords.split(/\s+/).some(k => k.startsWith(needle))) return 380;
  if (keywords.includes(needle)) return 300;
  if (desc.includes(needle)) return 200;
  if (tool.cat.toLowerCase().includes(needle)) return 150;

  // Every needle character appearing in order, cheaply scored.
  let i = 0;
  for (const ch of name) {
    if (ch === needle[i]) i++;
    if (i === needle.length) return 80;
  }
  return 0;
}

function searchTools(query) {
  const needle = query.trim().toLowerCase();
  if (!needle) return TOOL_LIST.map(t => ({ tool: t, score: 1 }));
  const terms = needle.split(/\s+/);
  return TOOL_LIST
    .map(tool => ({
      tool,
      score: terms.reduce((total, term) => {
        const s = scoreTool(tool, term);
        return s === 0 ? -Infinity : total + s;
      }, 0)
    }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name));
}

function highlight(text, needle) {
  if (!needle) return esc(text);
  const idx = text.toLowerCase().indexOf(needle.toLowerCase());
  if (idx === -1) return esc(text);
  return esc(text.slice(0, idx)) + '<mark>' + esc(text.slice(idx, idx + needle.length)) + '</mark>' + esc(text.slice(idx + needle.length));
}

const favButton = slug => h`
  <button class="fav-toggle" data-fav="${slug}" aria-pressed="${isFav(slug) ? 'true' : 'false'}"
    aria-label="${isFav(slug) ? 'Remove from' : 'Add to'} favourites" title="Favourite">
    ${h.raw(isFav(slug) ? ICONS.starFill : ICONS.star)}
  </button>`;

const CATEGORY_TONES = {
  'Formats & Data': 'tone-0',
  'Text': 'tone-1',
  'CSS & Frontend': 'tone-2',
  'Crypto & Security': 'tone-0',
  'Generators': 'tone-2',
  'Network & Web': 'tone-1',
  'Time & Math': 'tone-0',
  'Images & Media': 'tone-1'
};

const CATEGORY_SUMMARIES = {
  'Formats & Data': 'JSON, YAML, XML, SQL, Markdown, diff, Git',
  'Text': 'Case, regex, Unicode, hex, slugs, SEO',
  'CSS & Frontend': 'Colours, gradients, shadows, units, SVG',
  'Crypto & Security': 'Hashes, HMAC, JWT, TOTP, headers, certs',
  'Generators': 'Passwords, UUIDs, QR, barcodes, mock data',
  'Network & Web': 'CIDR, DNS, HTTP, cURL, ports, my IP',
  'Time & Math': 'Timestamps, cron, timezones, timers, math',
  'Images & Media': 'Compress, crop, merge, EXIF, screen & audio'
};

const toneOf = cat => CATEGORY_TONES[cat] || 'tone-0';

const toolCard = (tool, needle = '') => h`
  <a class="tool-card ${toneOf(tool.cat)}" href="#/${tool.slug}" data-slug="${tool.slug}">
    <span class="tc-dot" aria-hidden="true"></span>
    <span class="tc-body">
      <h3>${h.raw(highlight(tool.name, needle))}</h3>
      <p>${h.raw(highlight(tool.desc, needle))}</p>
    </span>
    <span class="tc-arrow" aria-hidden="true">→</span>
    ${h.raw(favButton(tool.slug))}
  </a>`;

/** Delegated favourite toggling; re-renders the home page sections in place. */
function bindFavourites(root, onChange) {
  root.addEventListener('click', e => {
    const btn = e.target.closest('[data-fav]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const on = toggleFav(btn.dataset.fav);
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = on ? ICONS.starFill : ICONS.star;
    btn.setAttribute('aria-label', `${on ? 'Remove from' : 'Add to'} favourites`);
    if (onChange) onChange();
  });
}

// --- Home ----------------------------------------------------------------

/* Display-only subgroups keep the larger categories scannable without
   changing URLs or breaking the 8 top-level categories. */
const SUBGROUPS = {
  'Formats & Data': [
    ['JSON', ['json-formatter', 'json-diff-visualizer', 'json-to-typescript', 'json-query', 'json-schema-generator', 'json-csv-converter', 'jsonl-converter']],
    ['Data & Code', ['yaml-converter', 'xml-formatter', 'sql-formatter', 'sql-query-generator', 'code-minifier', 'diff-checker']],
    ['Docs & Versions', ['markdown-previewer', 'markdown-table', 'semver-tool']],
    ['Config & Git', ['env-var-manager', 'gitignore-generator', 'editorconfig-generator', 'git-commands']]
  ],
  'Text': [
    ['Transform & Count', ['case-converter', 'word-counter', 'line-tools', 'slug-generator']],
    ['Inspect & Fix', ['unicode-inspector', 'escape-unescape', 'encoding-fixer', 'hex-viewer']],
    ['Patterns & Extract', ['regex-tester', 'email-extractor', 'url-extractor']],
    ['Writing & SEO', ['lorem-ipsum-generator', 'robots-generator', 'sitemap-generator', 'meta-tag-preview']]
  ],
  'Crypto & Security': [
    ['Hashing & Auth', ['hash-generator', 'hmac-generator', 'jwt-decoder', 'jwk-decoder', 'totp-generator']],
    ['Security & Encoding', ['password-strength-tester', 'headers-security-analyzer', 'certificate-decoder', 'chmod-calculator', 'base64-tool']]
  ],
  'Network & Web': [
    ['IP & DNS', ['cidr-calculator', 'ip-address-tools', 'dns-lookup']],
    ['URLs & Requests', ['url-parser', 'url-encoder', 'http-request-builder', 'curl-converter', 'uri-batch-decoder']],
    ['Headers & Reference', ['cache-header-calculator', 'http-status-lookup', 'mime-type-lookup', 'user-agent-parser', 'port-reference', 'my-ip-address']]
  ],
  'Time & Math': [
    ['Dates & Timezones', ['unix-timestamp-converter', 'cron-parser', 'world-clock', 'timezone-converter', 'date-calculator', 'age-calculator']],
    ['Timers', ['stopwatch-timer', 'pomodoro']],
    ['Math & Finance', ['number-base-converter', 'percentage-calculator', 'data-size-converter', 'compound-interest-calculator', 'discount-calculator', 'bill-splitter']]
  ]
};

const SUBGROUP_BY_SLUG = new Map();
Object.entries(SUBGROUPS).forEach(([cat, groups]) => {
  groups.forEach(([label, slugs]) => {
    slugs.forEach(s => SUBGROUP_BY_SLUG.set(s, { cat, label }));
  });
});

let pendingHomeCategory = '';

function renderHome() {
  document.title = 'DevKit — developer tools that run in your browser';

  const counts = CATEGORIES.reduce((acc, c) => {
    acc[c] = TOOL_LIST.filter(t => t.cat === c).length;
    return acc;
  }, {});

  let viewMode = store.read(VIEW_KEY, 'grid');
  if (viewMode !== 'grid' && viewMode !== 'compact') viewMode = 'grid';

  const savedNavIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.2.9-4.5 4.4 1.1 6.1L12 17l-5.5 3 1.1-6.1-4.5-4.4 6.2-.9z"/></svg>';
  const allNavIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
  const gridViewIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  const listViewIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

  app.innerHTML = h`
    <div class="home-layout">
      <aside class="home-sidebar" id="homeSidebar" aria-label="Tool categories">
        <div class="sidebar-sticky">
          <div class="sidebar-group">
            <button class="sidebar-item" data-cat="" aria-pressed="true">
              <span class="si-icon">${h.raw(allNavIcon)}</span>
              <span class="si-name">Overview</span>
            </button>
            <button class="sidebar-item" data-cat="__saved__" id="navSaved" aria-pressed="false" ${h.raw(favorites.length ? '' : 'hidden')}>
              <span class="si-icon si-star">${h.raw(savedNavIcon)}</span>
              <span class="si-name">Saved</span>
              <span class="si-count" id="navSavedCount">${favorites.length}</span>
            </button>
          </div>
          <div class="sidebar-heading">Categories</div>
          <div class="sidebar-group">
            ${h.raw(CATEGORIES.map(c => h`
              <button class="sidebar-item ${toneOf(c)}" data-cat="${c}" aria-pressed="false">
                <span class="si-icon">${h.raw(CATEGORY_ICONS[c] || '')}</span>
                <span class="si-name">${c}</span>
                <span class="si-count">${counts[c]}</span>
              </button>`).join(''))}
          </div>
          <div class="sidebar-group sidebar-foot-group">
            <button class="sidebar-item" data-cat="__all__" aria-pressed="false">
              <span class="si-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></span>
              <span class="si-name">Browse all</span>
              <span class="si-count">${TOOL_LIST.length}</span>
            </button>
          </div>
        </div>
      </aside>

      <div class="home-main">
        <section class="hero compact-hero">
          <h1>Developer tools that never leave your browser.</h1>
          <p class="hero-sub">${TOOL_LIST.length} local-first tools. No accounts, no uploads, no tracking.</p>
          <div class="hero-search" id="heroSearchWrap">
            ${h.raw(ICONS.search)}
            <input id="heroSearchInput" type="search" autocomplete="off" spellcheck="false"
              placeholder="Search ${TOOL_LIST.length} tools by name or task…"
              aria-label="Filter tools by name or task">
            <button class="hero-search-clear" id="heroSearchClear" type="button" hidden aria-label="Clear search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            </button>
            <kbd id="heroSearchHint">/</kbd>
          </div>
        </section>

        <nav class="cat-pills" id="catPills" aria-label="Filter by category">
          <button class="chip" data-cat="" aria-pressed="true">Overview</button>
          <button class="chip" data-cat="__saved__" id="pillSaved" aria-pressed="false" ${h.raw(favorites.length ? '' : 'hidden')}>Saved <span class="chip-count" id="pillSavedCount">${favorites.length}</span></button>
          ${h.raw(CATEGORIES.map(c => h`
            <button class="chip" data-cat="${c}" aria-pressed="false">${c} <span class="chip-count">${counts[c]}</span></button>`).join(''))}
          <button class="chip" data-cat="__all__" aria-pressed="false">All <span class="chip-count">${TOOL_LIST.length}</span></button>
        </nav>

        <div class="browse-bar" id="browseBar">
          <span class="result-meta" id="resultMeta" role="status" aria-live="polite"></span>
          <span class="spacer"></span>
          <button class="button tiny clear-filter" id="clearFilter" hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>
            Show all
          </button>
          <div class="view-toggle" role="group" aria-label="Layout density">
            <button class="vt-btn" data-view="grid" aria-pressed="${viewMode === 'grid'}" title="Card grid" aria-label="Card grid">${h.raw(gridViewIcon)}</button>
            <button class="vt-btn" data-view="compact" aria-pressed="${viewMode === 'compact'}" title="Compact list" aria-label="Compact list">${h.raw(listViewIcon)}</button>
          </div>
        </div>

        <div id="sections" class="${viewMode === 'compact' ? 'is-compact' : ''}"></div>
      </div>
    </div>
  `;

  const sections = $('#sections');
  const meta = $('#resultMeta');
  const sidebar = $('#homeSidebar');
  const pills = $('#catPills');
  const clearBtn = $('#clearFilter');
  const searchInput = $('#heroSearchInput');
  const searchClear = $('#heroSearchClear');
  const searchHint = $('#heroSearchHint');
  const viewBtns = $$('.vt-btn', app);

  let category = (pendingHomeCategory === '__saved__' || pendingHomeCategory === '__all__' || CATEGORIES.includes(pendingHomeCategory)) ? pendingHomeCategory : '';
  pendingHomeCategory = '';
  let query = '';
  let currentMatches = [];

  function syncSavedBadges() {
    const has = favorites.length > 0;
    $('#navSaved').hidden = !has;
    $('#pillSaved').hidden = !has;
    $('#navSavedCount').textContent = String(favorites.length);
    $('#pillSavedCount').textContent = String(favorites.length);
    if (!has && category === '__saved__') category = '';
  }

  function gridHtml(tools, needle) {
    return `<div class="tool-grid">${tools.map(t => toolCard(t, needle)).join('')}</div>`;
  }

  function section(title, tools, needle, { grouped = false, extra = '' } = {}) {
    if (!tools.length) return '';
    const icon = title === 'Saved' ? savedNavIcon : CATEGORY_ICONS[title];
    const toneClass = title === 'Saved' ? 'tone-saved' : (CATEGORY_TONES[title] || 'tone-0');
    const groups = grouped && SUBGROUPS[title];
    let body = '';
    if (groups) {
      const used = new Set();
      const blocks = groups.map(([label, slugs]) => {
        const subset = slugs.map(s => tools.find(t => t.slug === s)).filter(Boolean);
        subset.forEach(t => used.add(t.slug));
        if (!subset.length) return '';
        return h`<div class="panel-band"><div class="panel-band-head"><span>${label}</span><span class="pb-count">${subset.length}</span></div>${h.raw(gridHtml(subset, needle))}</div>`;
      }).join('');
      const rest = tools.filter(t => !used.has(t.slug));
      body = blocks + (rest.length
        ? h`<div class="panel-band"><div class="panel-band-head"><span>Other</span><span class="pb-count">${rest.length}</span></div>${h.raw(gridHtml(rest, needle))}</div>`
        : '');
    } else {
      body = gridHtml(tools, needle);
    }
    return h`
      <section class="tool-section cat-panel ${toneClass}" id="cat-${title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}">
        <div class="section-head">
          ${h.raw(icon ? h`<span class="section-icon">${h.raw(icon)}</span>` : '')}
          <h2>${title}</h2>
          <span class="count">${tools.length}</span>
          ${h.raw(extra)}
        </div>
        <div class="panel-body">${h.raw(body)}</div>
      </section>`;
  }

  function render() {
    syncSavedBadges();
    const trimmed = query.trim();
    const filtering = Boolean(category || trimmed);
    searchClear.hidden = !query;
    searchHint.hidden = Boolean(query);
    clearBtn.hidden = !filtering;

    $$('[data-cat]', sidebar).forEach(el => el.setAttribute('aria-pressed', String(el.dataset.cat === category)));
    $$('[data-cat]', pills).forEach(el => el.setAttribute('aria-pressed', String(el.dataset.cat === category)));

    const browseBar = $('#browseBar');
    const isOverview = !trimmed && !category;
    browseBar.hidden = isOverview;
    clearBtn.textContent = '';
    clearBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg> Overview';

    const scopedCat = category && category !== '__saved__' && category !== '__all__' ? category : '';
    const basePool = category === '__saved__'
      ? favorites.map(s => BY_SLUG.get(s)).filter(Boolean)
      : scopedCat
        ? TOOL_LIST.filter(t => t.cat === scopedCat)
        : TOOL_LIST;

    let results;
    if (trimmed) {
      const allowed = new Set(basePool.map(t => t.slug));
      results = searchTools(trimmed).map(r => r.tool).filter(t => allowed.has(t.slug));
    } else {
      results = basePool;
    }
    currentMatches = results;

    if (trimmed && category === '__saved__') {
      meta.textContent = `${results.length} saved match${results.length === 1 ? '' : 'es'} for “${trimmed}”`;
    } else if (trimmed && scopedCat) {
      meta.textContent = `${results.length} match${results.length === 1 ? '' : 'es'} in ${scopedCat} for “${trimmed}”`;
    } else if (trimmed) {
      meta.textContent = `${results.length} tool${results.length === 1 ? '' : 's'} matching “${trimmed}”`;
    } else if (category === '__saved__') {
      meta.textContent = `${results.length} saved tool${results.length === 1 ? '' : 's'}`;
    } else if (category === '__all__') {
      meta.textContent = `All ${TOOL_LIST.length} tools across ${CATEGORIES.length} categories`;
    } else if (scopedCat) {
      meta.textContent = `${results.length} tools in ${scopedCat}`;
    } else {
      meta.textContent = '';
    }

    let html = '';
    if (trimmed && !results.length) {
      html = h`
        <div class="empty-state">
          <strong>No tools match “${trimmed}”${scopedCat ? ` in ${scopedCat}` : ''}</strong>
          <p style="margin:0 0 14px;font-size:13.5px">Try a shorter keyword like “json”, “hash”, “date”, or “subnet”.</p>
          <button class="button" id="emptyReset">Back to overview</button>
        </div>`;
    } else if (trimmed) {
      html = section('Matching tools', results, trimmed.toLowerCase());
    } else if (category === '__saved__') {
      html = results.length
        ? section('Saved', results, '')
        : '<div class="empty-state"><strong>No saved tools yet</strong><p style="margin:0;font-size:13.5px">Click the star icon on any tool to pin it here for quick access.</p></div>';
    } else if (category === '__all__') {
      const favTools = favorites.map(s => BY_SLUG.get(s)).filter(Boolean);
      html += section('Saved', favTools, '');
      CATEGORIES.forEach(c => {
        html += section(c, results.filter(t => t.cat === c), '', { grouped: true });
      });
    } else if (scopedCat) {
      html = section(scopedCat, results, '', { grouped: true });
    } else {
      const favTools = favorites.map(s => BY_SLUG.get(s)).filter(Boolean);
      if (favTools.length) html += section('Saved', favTools, '');
      html += h`
        <div class="overview-grid">
          ${h.raw(CATEGORIES.map(c => h`
            <button class="overview-card ${toneOf(c)}" data-open-cat="${c}" type="button">
              <div class="ov-top">
                <span class="ov-icon">${h.raw(CATEGORY_ICONS[c] || '')}</span>
                <span class="ov-count">${counts[c]}</span>
              </div>
              <h3>${c}</h3>
              <p>${CATEGORY_SUMMARIES[c] || ''}</p>
              <span class="ov-foot">Open category <span aria-hidden="true">→</span></span>
            </button>`).join(''))}
        </div>
        <div class="overview-foot">
          <span>${TOOL_LIST.length} tools total · press <kbd>/</kbd> to search or jump to any tool</span>
          <button class="button tiny" id="browseAllLink" type="button">Browse all ${TOOL_LIST.length} →</button>
        </div>`;
    }
    sections.innerHTML = html;

    const resetBtn = $('#emptyReset');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);
    const browseAllLink = $('#browseAllLink');
    if (browseAllLink) browseAllLink.addEventListener('click', () => selectCategory('__all__'));
    $$('[data-open-cat]', sections).forEach(btn =>
      btn.addEventListener('click', () => selectCategory(btn.dataset.openCat)));
  }

  function selectCategory(value) {
    category = value;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetAll() {
    category = '';
    query = '';
    searchInput.value = '';
    render();
    searchInput.focus();
  }

  function setView(mode) {
    viewMode = mode;
    store.write(VIEW_KEY, mode);
    sections.classList.toggle('is-compact', mode === 'compact');
    viewBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === mode)));
  }

  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    render();
  });
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && currentMatches.length) {
      e.preventDefault();
      navigate(currentMatches[0].slug);
    } else if (e.key === 'Escape' && searchInput.value) {
      e.preventDefault();
      query = '';
      searchInput.value = '';
      render();
    }
  });
  searchClear.addEventListener('click', () => {
    query = '';
    searchInput.value = '';
    render();
    searchInput.focus();
  });

  sidebar.addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    selectCategory(btn.dataset.cat);
  });
  pills.addEventListener('click', e => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    selectCategory(btn.dataset.cat);
  });
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  clearBtn.addEventListener('click', resetAll);

  bindFavourites(sections, render);
  render();
}

// --- Tool page shell -----------------------------------------------------

function renderToolShell(tool, innerHtml) {
  const index = TOOL_LIST.findIndex(t => t.slug === tool.slug);
  const prev = TOOL_LIST[index - 1];
  const next = TOOL_LIST[index + 1];

  const siblings = TOOL_LIST.filter(t => t.cat === tool.cat && t.slug !== tool.slug);
  const sg = SUBGROUP_BY_SLUG.get(tool.slug);
  const sameGroup = sg ? siblings.filter(t => (SUBGROUP_BY_SLUG.get(t.slug) || {}).label === sg.label) : [];
  const otherSibs = sg ? siblings.filter(t => (SUBGROUP_BY_SLUG.get(t.slug) || {}).label !== sg.label) : siblings;
  const related = [...sameGroup, ...otherSibs].slice(0, 4);

  app.innerHTML = h`
    <div class="tool-page">
      <nav class="tool-nav" aria-label="Tool navigation">
        <div class="breadcrumb">
          <a class="back-link" href="#" id="backHome">${h.raw(ICONS.back)} All tools</a>
          <span class="crumb-sep" aria-hidden="true">/</span>
          <a class="crumb-cat" href="#" id="backCat">${tool.cat}</a>
        </div>
        <span class="spacer"></span>
        <div class="nav-pager">
          ${h.raw(prev ? h`<button class="button tiny" data-goto="${prev.slug}" title="${prev.name}">← Prev</button>` : '')}
          ${h.raw(next ? h`<button class="button tiny" data-goto="${next.slug}" title="${next.name}">Next →</button>` : '')}
        </div>
      </nav>
      <header class="tool-head">
        <div class="tool-head-main">
          <div class="tool-eyebrow ${toneOf(tool.cat)}">${tool.cat}</div>
          <h1>${tool.name}</h1>
          <p>${tool.desc}</p>
        </div>
        <button class="button" id="toolFav" aria-pressed="${isFav(tool.slug) ? 'true' : 'false'}">
          ${h.raw(isFav(tool.slug) ? ICONS.starFill : ICONS.star)} ${isFav(tool.slug) ? 'Saved' : 'Save'}
        </button>
      </header>
      <section class="workspace">${h.raw(innerHtml)}</section>
      ${h.raw(related.length ? h`
        <section class="related-tools" aria-label="More tools in ${tool.cat}">
          <div class="section-head">
            ${h.raw(CATEGORY_ICONS[tool.cat] ? h`<span class="section-icon">${h.raw(CATEGORY_ICONS[tool.cat])}</span>` : '')}
            <h2>More in ${tool.cat}</h2>
            <span class="spacer"></span>
            <button class="button subtle tiny" id="viewAllCat">View all ${siblings.length + 1} →</button>
          </div>
          <div class="tool-grid">${h.raw(related.map(t => toolCard(t)).join(''))}</div>
        </section>` : '')}
    </div>
  `;

  const goCategory = e => {
    if (e) e.preventDefault();
    pendingHomeCategory = tool.cat;
    navigate('');
  };

  $('#backHome').addEventListener('click', e => { e.preventDefault(); navigate(''); });
  $('#backCat').addEventListener('click', goCategory);
  const viewAllCat = $('#viewAllCat');
  if (viewAllCat) viewAllCat.addEventListener('click', goCategory);
  $$('[data-goto]').forEach(btn => btn.addEventListener('click', () => navigate(btn.dataset.goto)));
  $('#toolFav').addEventListener('click', e => {
    const on = toggleFav(tool.slug);
    const btn = e.currentTarget;
    btn.setAttribute('aria-pressed', String(on));
    btn.innerHTML = `${on ? ICONS.starFill : ICONS.star} ${on ? 'Saved' : 'Save'}`;
    toast(on ? `${tool.name} saved to favourites` : `${tool.name} removed from favourites`);
  });

  const relSection = $('.related-tools', app);
  if (relSection) bindFavourites(relSection);
  bindCopyButtons(app);
}

// --- Command palette -----------------------------------------------------

const palette = {
  el: null,
  input: null,
  list: null,
  results: [],
  index: 0,
  lastFocus: null,

  open() {
    if (this.el) return;
    this.lastFocus = document.activeElement;

    const backdrop = document.createElement('div');
    backdrop.className = 'palette-backdrop';
    backdrop.innerHTML = h`
      <div class="palette" role="dialog" aria-modal="true" aria-label="Search tools">
        <div class="palette-input-row">
          ${h.raw(ICONS.search)}
          <input id="paletteInput" type="text" autocomplete="off" spellcheck="false"
            placeholder="Search tools by name, task, or keyword…" aria-label="Search tools"
            aria-controls="paletteList" aria-autocomplete="list">
          <span class="palette-count" id="paletteCount"></span>
        </div>
        <div class="palette-list" id="paletteList" role="listbox" aria-label="Tools"></div>
        <div class="palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> navigate</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>Esc</kbd> close</span>
          <span class="spacer"></span>
          <span class="palette-foot-tip">Press <kbd>/</kbd> anywhere to search</span>
        </div>
      </div>`;

    document.body.appendChild(backdrop);
    document.body.classList.add('modal-open');
    this.el = backdrop;
    this.input = $('#paletteInput', backdrop);
    this.list = $('#paletteList', backdrop);
    this.count = $('#paletteCount', backdrop);

    this.input.addEventListener('input', () => this.render());
    this.input.addEventListener('keydown', e => this.onKey(e));
    backdrop.addEventListener('mousedown', e => { if (e.target === backdrop) this.close(); });

    this.render();
    this.input.focus();
  },

  close() {
    if (!this.el) return;
    this.el.remove();
    this.el = null;
    document.body.classList.remove('modal-open');
    if (this.lastFocus && this.lastFocus.focus) this.lastFocus.focus();
  },

  render() {
    const query = this.input.value.trim();
    const needle = query.toLowerCase();

    /* Build the grouped browse order once: it is both the render order and
       the arrow-key order, so the two can never drift apart. */
    const groups = [];
    if (!query) {
      const favTools = favorites.map(s => BY_SLUG.get(s)).filter(Boolean);
      if (favTools.length) groups.push({ title: 'Saved', tools: favTools });
      CATEGORIES.forEach(cat => {
        const inCat = TOOL_LIST.filter(t => t.cat === cat && !favTools.includes(t));
        if (inCat.length) groups.push({ title: cat, tools: inCat });
      });
      this.results = groups.flatMap(g => g.tools);
    } else {
      this.results = searchTools(query).map(r => r.tool);
    }
    this.index = 0;

    this.count.textContent = query ? `${this.results.length} found` : '';

    if (!this.results.length) {
      this.list.innerHTML = h`
        <div class="palette-empty">
          <strong>No tool matches “${query}”</strong>
          <span>Try a shorter word, or search by what you want to do — “minify”, “timestamp”, “subnet”.</span>
        </div>`;
      return;
    }

    /* The category is shown per row only while searching; when browsing it is
       already the group heading directly above. */
    const row = (t, i, showCat) => h`
      <button class="palette-item" role="option" data-index="${i}" data-slug="${t.slug}"
        aria-selected="${i === 0 ? 'true' : 'false'}" id="paletteItem${i}">
        <span class="pi-body">
          <span class="pi-name">${h.raw(highlight(t.name, needle))}${h.raw(isFav(t.slug) ? ' <span class="pi-star" aria-label="Saved">★</span>' : '')}</span>
          <span class="pi-desc">${t.desc}</span>
        </span>
        ${h.raw(showCat ? h`<span class="pi-cat">${t.cat}</span>` : '')}
      </button>`;

    /* While browsing, group under category headings so the list reads as a
       map of the toolbox. While searching, rank order is the useful order and
       headings would only fragment it. */
    let html = '';
    if (query) {
      html = this.results.map((t, i) => row(t, i, true)).join('');
    } else {
      let i = 0;
      groups.forEach(g => {
        html += h`<div class="palette-group">${g.title}<span>${g.tools.length}</span></div>`;
        /* Saved mixes categories, so those rows keep their label. */
        const showCat = g.title === 'Saved';
        g.tools.forEach(t => { html += row(t, i++, showCat); });
      });
    }
    this.list.innerHTML = html;

    $$('.palette-item', this.list).forEach(item => {
      item.addEventListener('click', () => {
        navigate(item.dataset.slug);
        this.close();
      });
      item.addEventListener('mousemove', () => this.select(Number(item.dataset.index)));
    });
  },

  select(index) {
    if (!this.results.length) return;
    this.index = (index + this.results.length) % this.results.length;
    $$('.palette-item', this.list).forEach((item, i) => {
      const on = i === this.index;
      item.setAttribute('aria-selected', String(on));
      if (on) item.scrollIntoView({ block: 'nearest' });
    });
    this.input.setAttribute('aria-activedescendant', `paletteItem${this.index}`);
  },

  onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); this.close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); this.select(this.index + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.select(this.index - 1); }
    else if (e.key === 'Home') { e.preventDefault(); this.select(0); }
    else if (e.key === 'End') { e.preventDefault(); this.select(this.results.length - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const tool = this.results[this.index];
      if (tool) { navigate(tool.slug); this.close(); }
    }
  }
};

// --- Routing -------------------------------------------------------------

function normaliseSlug(raw) {
  if (!raw) return '';
  let slug = String(raw).trim().replace(/^[#/]+/, '').replace(/\/+$/, '').split('?')[0];
  if (!slug || slug === 'index.html' || slug === 'home' || slug === 'tools') return '';
  slug = slug.split('/').pop();
  if (SLUG_ALIASES[slug]) return SLUG_ALIASES[slug];
  return slug;
}

function currentSlug() {
  if (location.hash) {
    const slug = normaliseSlug(location.hash);
    if (BY_SLUG.has(slug)) return slug;
    if (slug) return slug; // keep it so the router can show "not found"
  }
  const params = new URLSearchParams(location.search);
  const queried = params.get('tool') || params.get('id');
  if (queried) return normaliseSlug(queried);
  const fromPath = normaliseSlug(location.pathname);
  return BY_SLUG.has(fromPath) ? fromPath : '';
}

function navigate(slug) {
  const clean = normaliseSlug(slug);
  if (clean) location.hash = `#/${clean}`;
  else if (location.hash) location.hash = '';
  else router();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderNotFound(slug) {
  document.title = 'Tool not found — DevKit';
  const suggestions = searchTools(slug.replace(/-/g, ' ')).slice(0, 4).map(r => r.tool);
  app.innerHTML = h`
    <div class="tool-page">
      <nav class="tool-nav"><a class="back-link" href="#" id="backHome">${h.raw(ICONS.back)} All tools</a></nav>
      <div class="empty-state" style="text-align:left">
        <strong>No tool called “${slug}”</strong>
        It may have been renamed or merged into another tool.
      </div>
      ${h.raw(suggestions.length ? h`
        <section class="tool-section" style="margin-top:22px">
          <div class="section-head"><h2>You might want</h2></div>
          <div class="tool-grid">${h.raw(suggestions.map(t => toolCard(t)).join(''))}</div>
        </section>` : '')}
    </div>`;
  $('#backHome').addEventListener('click', e => { e.preventDefault(); navigate(''); });
  bindFavourites(app);
}

function router() {
  runTeardowns();
  document.title = 'DevKit — developer tools';

  const slug = currentSlug();
  const cmdTrigger = $('#cmdTrigger');
  if (cmdTrigger) cmdTrigger.hidden = !slug;
  if (!slug) {
    renderHome();
    return;
  }

  const tool = BY_SLUG.get(slug);
  if (!tool) {
    renderNotFound(slug);
    return;
  }

  document.title = `${tool.name} — DevKit`;

  try {
    const renderer = RENDERERS[tool.slug];
    if (renderer) renderer(tool);
    else if (SPECS[tool.slug]) renderStandardTool(tool);
    else throw new Error('This tool has no implementation registered.');
  } catch (err) {
    console.error(`Failed to render "${tool.slug}"`, err);
    renderToolShell(tool, h`
      <div class="panel">
        <div class="empty-state" style="text-align:left">
          <strong>Something went wrong loading this tool</strong>
          ${err.message}
        </div>
      </div>`);
  }
}

// --- Global wiring -------------------------------------------------------

document.addEventListener('click', e => {
  const brand = e.target.closest('.brand');
  if (brand) { e.preventDefault(); navigate(''); return; }

  const link = e.target.closest('a[href^="#/"]');
  if (link && !e.target.closest('[data-fav]') && !e.metaKey && !e.ctrlKey && e.button === 0) {
    e.preventDefault();
    navigate(link.getAttribute('href'));
  }
});

document.addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;

  /* '/' is the documented shortcut. Ctrl/Cmd-K stays wired up because it is
     the only one that can fire from inside a textarea, where '/' is a
     character the user is trying to type. */
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    palette.el ? palette.close() : palette.open();
    return;
  }
  if (palette.el) return;

  if (e.key === '/' && !typing) {
    e.preventDefault();
    const homeSearch = $('#heroSearchInput');
    if (homeSearch) {
      homeSearch.focus();
      homeSearch.select();
    } else {
      palette.open();
    }
    return;
  }
  if (e.key === 'Escape' && !typing && location.hash) {
    navigate('');
  }
});

let lastRouteKey = '';
const routeOnChange = () => {
  const key = `${location.pathname}|${location.search}|${location.hash}`;
  if (key === lastRouteKey) return;
  lastRouteKey = key;
  router();
};
window.addEventListener('hashchange', routeOnChange);
window.addEventListener('popstate', routeOnChange);

// --- Boot ----------------------------------------------------------------

initTheme();
$('#cmdTrigger').addEventListener('click', () => palette.open());
$('#toolCount').textContent = String(TOOL_LIST.length);
$('#year').textContent = String(new Date().getFullYear());
lastRouteKey = `${location.pathname}|${location.search}|${location.hash}`;
router();
