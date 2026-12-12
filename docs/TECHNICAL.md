# Technical Information

This page describes the UTST userscript and its main dependencies and network requests. For installation, see the [Installation Guide](INSTALLATION.md). For data handling and user controls, see [Privacy](PRIVACY.md).

## How UTST runs

UTST is built from the modules in `src/` into `dist/UTST.user.js`. The userscript manager injects it into matching HTTP and HTTPS pages. It runs in the top-level document (`@noframes`); it does not translate selections inside iframes. Browser-restricted pages and site security policies can also limit functionality.

The interface includes a selection button, a translation popup and a translation panel. The dictionary can be enabled for each interface. On desktop, its position and whether it opens automatically can be configured in settings. Preferences are stored using userscript-manager APIs.

## Translation and dictionary

- Translation requests are sent to `translate.googleapis.com`. UTST splits long texts into smaller requests to respect URL length limits, then combines the translated results. Requests use the selected source and target languages.
- Dictionary lookups may use WiktAPI, Wiktionary, Free Dictionary API and FreeDictionaryAPI.com. Results depend on the language and service availability. Linked base forms can provide definitions for inflected words.
- When needed, definitions and examples are translated into the interface language. The selected word, examples and their translations may be highlighted in the dictionary.
- Audio playback uses Google Translate's text-to-speech endpoint. Voice dictation uses the browser's speech recognition where available. On mobile devices, UTST may suggest using the keyboard's microphone as a fallback.

## File import and OCR

The translation panel supports the following file formats:

| File type | Supported formats | Maximum file size |
|---|---|---|
| Images | PNG, JPEG, WebP, BMP | 15 MiB |
| Text files | TXT, Markdown, CSV, TSV | 1 MiB |
| Documents | ODT, DOCX | 10 MiB |

Only text is extracted from documents. Formatting and embedded images are not preserved.

For ODT and DOCX documents, the extracted XML content is also limited to 5 MiB. Documents exceeding this limit are rejected even if the original file is within the allowed size.

Extracted text is automatically added to the translation source and sent for translation. The combined source text is limited to 50,000 characters.

Document extraction uses [fflate](https://github.com/101arrowz/fflate). Optical character recognition (OCR) uses [Tesseract.js](https://github.com/naptha/tesseract.js) locally in the browser.

The version-pinned worker and WebAssembly engine are loaded from jsDelivr. Language data is downloaded as needed and may be cached in the browser for reuse. A site's security policy may prevent the OCR worker from running.

OCR uses the selected source language when supported and otherwise falls back to an alternative language. Recognition accuracy depends on image quality and available language data.

## Permissions and connections

### Userscript metadata

| Directive | Value | Purpose |
|---|---|---|
| `@match` | `*://*/*` | Run on supported HTTP and HTTPS pages |
| `@noframes` | — | Prevent execution inside embedded frames |

UTST uses userscript-manager APIs for preference storage, menu commands and cross-origin requests.

### Authorized connections

| Domain | Purpose |
|---|---|
| `translate.googleapis.com` | Translation and text-to-speech |
| `api.dictionaryapi.dev` | Dictionary lookups |
| `en.wiktionary.org` | Wiktionary entries |
| `api.wiktapi.dev` | Dictionary lookups |
| `freedictionaryapi.com` | Additional dictionary lookups |

These domains are declared through `@connect`.
Browser resource requests, including OCR assets and icons, are handled separately.

## Development and verification

Use Node.js 24 and run:

```sh
npm ci
npm run lint
npm test
npm run build
```

The build checks the userscript metadata, versions, bundled notices and pinned OCR URLs. See [Contributing](../CONTRIBUTING.md) for the development workflow and [README](../README.md) for dependency credits. Automated checks do not replace testing the affected flow in a browser.
