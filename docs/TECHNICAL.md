# Technical Information

[Installation](INSTALLATION.md) · [Privacy and data flows](PRIVACY.md) · [Contributing](../CONTRIBUTING.md)

## Runtime

Vite and vite-plugin-monkey bundle `src/` into `dist/UTST.user.js`. The userscript manager starts UTST in the top-level document. Selections inside iframes are outside its scope.

UTST uses an open shadow root for style isolation. Page scripts can read editor contents and file previews. Browser restrictions and site security policies can limit individual features.

The popup and translation panel have independent dictionary settings. Mobile editors use native text areas for selection and keyboard composition. Editing text clears the current lookup.

Language search runs locally. UTST indexes codes and multilingual names in batches using `Intl.DisplayNames` where available. Matching ignores case and accents. If a query of four or more characters has no match, [Fuse.js](https://github.com/krisk/Fuse) checks for spelling variants after 120 ms.

## Translation engines

| Limit or behavior | Google (default) | [MyMemory](https://mymemory.translated.net/doc/spec.php) |
|---|---|---|
| Total input | 50,000 UTF-16 code units | 1,000 Unicode code points |
| Per request | 1,200 characters in the encoded `q` value | 500 UTF-8 bytes |
| Concurrent requests | Up to 3 per queue | 1 |
| Pause after HTTP 429 | 1 minute | 24 hours, saved in userscript storage |

Google results are reassembled in source order. UTST never switches engines automatically. Cached results remain available during a pause.

MyMemory checks the full input length before sending any text. UTST splits at whitespace where possible, preserves Unicode code points and sends anonymous HTTPS GET requests with `q` and `langpair`. The adapter checks both HTTP and JSON status. A [quota error](https://mymemory.translated.net/doc/usagelimits.php) stops remaining segments and triggers the same pause as HTTP 429.

### Caching

Each page holds three in-memory caches of up to 80 entries each for main translations, dictionary translations and dictionary entries. The default reuse period is five minutes. Identical text and language pairs can share a pending translation request. Dictionary keys combine the word, source language and dictionary language.

## Dictionary

UTST waits 150 ms after a click. A second provider can start after 350 ms or sooner if the first returns no entry. The first nonempty response cancels competing requests for that spelling. Each spelling has a four-second budget. Language detection, base forms and supplementary details have separate time limits.

Changing words or closing the popup cancels pending work. Providers may still receive requests already sent. Google handles optional dictionary detection and translation independently of the main engine. Built-in translations cover common grammar labels.

<details>
<summary>Word selection and segmentation</summary>

Supported desktop editors use the CSS Custom Highlight API. Mobile editors use native selection. For Chinese, Japanese, Thai, Lao, Khmer and Burmese, UTST uses `Intl.Segmenter` or falls back to one character with its combining marks. Explicit selections override automatic boundaries.

</details>

<details>
<summary>Provider selection and language-specific behavior</summary>

- **WiktAPI** queries the word’s language edition when supported and can supplement it with the dictionary language edition. The richer entry appears first unless dictionary translation is disabled, in which case the dictionary language edition takes priority when available.
- **English** uses [Open Dictionary v3](https://opendictionary.dev/docs/) first when enabled. Expanding Wiktionary translations requests a separate endpoint. UTST filters the results locally by dictionary language.
- **Japanese** uses [Jisho](https://jisho.org/) first when enabled. WiktAPI can supply missing examples, including for kana entries.
- **Chinese** lookups with no results can retry once if Chinese Wiktionary returns a different traditional spelling. UTST preserves the displayed spelling and prefers Mandarin pinyin with tone marks. WiktAPI can match readings by IPA.

</details>

## Audio and dictation

UTST requests Wikimedia Commons recordings on playback and falls back to Google Text-to-Speech for missing or failed recordings. Dictation uses browser speech recognition where available. Mobile users can also use their keyboard microphone.

## File import and OCR

| File type | Supported formats | Maximum file size |
|---|---|---|
| Images | PNG, JPEG, WebP, BMP | 15 MiB |
| Text files | TXT, Markdown, CSV, TSV | 1 MiB |
| Documents | ODT, DOCX | 10 MiB |

[fflate](https://github.com/101arrowz/fflate) extracts document text locally. UTST rejects extracted XML over 5 MiB and discards formatting and embedded images.

[Tesseract.js](https://github.com/naptha/tesseract.js) runs OCR locally. The browser downloads the version-pinned worker and WebAssembly engine from jsDelivr and may cache language data. Site policies can block the worker. Unsupported source languages fall back to English plus the browser language when a matching model is configured.

Imports reserve two of the 50,000 UTF-16 code units for a paragraph separator. UTST appends extracted text to the source and automatically submits the combined text when online translation is enabled. MyMemory’s lower limit still applies.

## Permissions and connections

| Directive | Value | Purpose |
|---|---|---|
| `@match` | `*://*/*` | Run on supported HTTP and HTTPS pages |
| `@run-at` | `document-start` | Start initialization early in the page lifecycle |
| `@noframes` | — | Prevent execution inside embedded frames |

UTST uses userscript-manager APIs for preference storage, menu commands and cross-origin requests. Where supported, value change listeners synchronize privacy settings across open tabs.

### Authorized connections

| Domain | Purpose |
|---|---|
| `translate.googleapis.com` | Translation and text-to-speech |
| `api.mymemory.translated.net` | Optional translation engine |
| `jisho.org` | Japanese dictionary entries |
| `api.opendictionary.dev` | English dictionary entries and translations |
| `upload.wikimedia.org` | Recorded English pronunciations |
| `api.dictionaryapi.dev` | Dictionary lookups |
| `wiktionary.org` and its language subdomains | Definitions, synonyms, antonyms, Chinese spelling conversion and pronunciation |
| `api.wiktapi.dev` | Dictionary lookups |
| `freedictionaryapi.com` | Additional dictionary lookups |
| `cdn.jsdelivr.net` | Greasy Fork icon |

These domains are declared through `@connect`. UTST selects Wiktionary hosts from a local list of public editions based on the [Wikimedia site matrix](https://meta.wikimedia.org/wiki/Special:SiteMatrix). WiktAPI has a separate, smaller list of indexed editions. Support for extracting synonyms and antonyms depends on each edition’s markup.

The browser loads OCR resources separately from jsDelivr. The userscript manager can fetch the metadata icon from GitHub. The interface logo is bundled with UTST.

## Development and verification

Development requires Node.js 24 or later. Run these commands from the repository root.

```sh
npm ci
npm run lint
npm test
npm run build
npm audit --audit-level=high
```

The build checks userscript metadata, versions, bundled notices and pinned OCR URLs. CI also runs `git diff --exit-code dist/` after building to detect outdated output. See [Contributing](../CONTRIBUTING.md) for the development workflow and [README](../README.md) for dependency credits. Automated checks do not replace testing the affected flow in a browser.
