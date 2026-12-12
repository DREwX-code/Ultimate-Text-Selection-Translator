# Privacy Policy

Last updated: December 12, 2026

UTST is a userscript that translates selected or entered text. This page describes the data processed by the current userscript, where it is stored and which services may receive it.

## Overview

- No account, registration or API key required.
- UTST does not implement its own analytics, user tracking or advertising.
- Preferences are stored locally through your userscript manager.
- File extraction and optical character recognition (OCR) run locally.
- Translation, dictionary and speech features may rely on third-party services.

## Data processed

UTST accesses selected text and text entered or edited in its translation interface to perform the requested translation. Selecting or clicking a word can trigger a dictionary lookup. When you import a supported file, UTST reads its contents locally to extract text; extracted text is added to the translation source. If you use dictation, the browser or keyboard processes microphone input according to its own settings and provider.

UTST also stores preferences such as interface and target languages, theme, shortcut, dictionary display settings and sites excluded from the selection button. Translation results can be kept temporarily in memory for reuse while the page is open.

## Network communication

| Service | Purpose | Data transmitted |
|---|---|---|
| Google Translate | Text translation | Selected, entered or extracted text, definitions and examples |
| Google Text-to-Speech | Audio pronunciation | Text requested for playback |
| WiktAPI | Dictionary lookup | Word and language |
| Wiktionary | Dictionary lookup | Word and language |
| Free Dictionary API | Dictionary lookup | Word and language |
| FreeDictionaryAPI.com | Dictionary lookup | Word and language |
| jsDelivr | OCR resources and icons | Network request metadata |
| GitHub | Project artwork | Network request metadata |
| Browser or keyboard provider | Voice dictation | Microphone input, depending on provider settings |

Translation requests are sent to `translate.googleapis.com` over HTTPS. The text being translated is included in the request URL.
Text requested for audio playback is included in the text-to-speech request URL.

Service providers can receive ordinary network information such as IP addresses and request metadata. Their own privacy policies and retention practices apply. Speech recognition may use a browser or keyboard provider and is separate from UTST's translation requests.
Your userscript manager may periodically check for and download script updates according to its own settings.

UTST does not include analytics or advertising code, and its source does not send selected text to a developer-operated collection server. Third-party providers receive data as described above when the corresponding feature is used.

## File processing

File contents are processed locally in your browser.
UTST does not upload the original files to translation providers.

However, extracted text is automatically transmitted to the
translation service. Avoid importing documents containing
sensitive or confidential information.

## Storage and controls

Preferences are stored through your userscript manager, not in the page's own storage. They remain until changed or removed through the manager's storage controls; uninstall behavior depends on the manager. UTST does not persist imported file contents as a saved document. Temporary text and results remain in the page's memory while needed and are cleared when the page is unloaded.
OCR language data may be cached in the browser for reuse.

You can disable the selection button globally or on particular sites, disable the dictionary in its settings, and stop processing by disabling or uninstalling UTST in the userscript manager. Avoid submitting sensitive text or files when you do not want their contents sent to the translation or dictionary providers.

For technical details, see [Technical Information](TECHNICAL.md). For questions or reports, use [GitHub Issues](https://github.com/DREwX-code/Ultimate-Text-Selection-Translator/issues); do not include private text, credentials or other sensitive information in a public report.
