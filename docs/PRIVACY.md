# Privacy Policy

Last updated on December 21, 2026

UTST requires no account or API key. It includes no advertising, analytics or user tracking.

> [!IMPORTANT]
> Translation happens online. UTST extracts text from files and images locally, then automatically sends the source text to the selected translation service. Avoid using UTST for sensitive material.

## When UTST processes text

- **Page selections.** UTST reads the selection to display the floating button. Translation starts when you invoke UTST using the button, a shortcut or a menu command.
- **Typing.** Editing the source in the popup or panel can automatically start a translation after a short pause. Earlier drafts may already have been sent by the time you finish typing.
- **Files and images.** UTST reads the files you choose and adds the extracted text to the source. Translation can include both the existing source and the imported text. UTST does not upload the original files to translation providers.
- **Dictionary.** A lookup can contact several enabled sources for the same word. UTST may also request other spellings, base forms, readings, examples and related words.
- **Dictation and playback.** Your browser or keyboard provider may process microphone input. Dictated text added to the source follows the same translation rules as typed text. Playing audio can make a separate network request.

UTST displays its interface inside the current webpage. Scripts on that page can access the interface through its open shadow root, including text displayed in the editors and file previews. Use UTST only on pages you trust.

## Privacy controls

### Translation and third-party tools

Under **Settings → Privacy**, choose Google (default) or [MyMemory](https://mymemory.translated.net/doc/spec.php) for the main translation. UTST limits each MyMemory translation to 1,000 characters. After a quota error, UTST stores a timestamp and pauses MyMemory requests for 24 hours. It does not forward failed translations to Google.

The **Third-party tools** switches control three features.

- Disabling **Google for the dictionary** turns off Google language detection and translation for dictionary entries. These requests are independent of the main engine, even when you choose MyMemory.
- Disabling **Tesseract.js** prevents new OCR jobs and associated downloads.
- Disabling **fflate** turns off DOCX and ODT extraction. Plain text imports remain available.

Disabling these tools can limit functionality. Audio playback, dictation, icons and userscript updates can still use the network. If an earlier build saved a global translation and dictionary block, UTST honors it until you switch it off in Privacy.

### Dictionary and selection button

Under **Settings → Dictionary**, choose single click (default), double-click, selection or **Off**. On mobile, selecting a word can also trigger a lookup in single-click mode. **Off** stops dictionary lookups while keeping main translation available.

**Dictionary sources** lets you disable each of the six providers listed below. Disabling all six prevents new lookups. The Privacy section links to these controls.

Hiding the selection button on a site only hides that button. It does not block requests initiated through other controls. The global button toggle is available on desktop. On mobile, the button stays enabled except on excluded sites.

When the userscript manager supports preference change notifications, privacy settings also update in other open tabs. Otherwise, reload those tabs. Changes cannot retract data already sent. To stop UTST entirely, disable or uninstall it through your userscript manager.

## Network communication

| Service | Purpose | Data sent |
|---|---|---|
| Google Translate (`translate.googleapis.com`) | Main translation when selected, dictionary detection and translation when enabled | Source text or words, language codes, definitions, examples, grammatical labels and etymologies as needed |
| MyMemory (`api.mymemory.translated.net`) | Optional main translation | Source text and language codes |
| Open Dictionary (`api.opendictionary.dev`) | English entries and optional translations | English word |
| `api.dictionaryapi.dev` | English dictionary entries | English word |
| Jisho (`jisho.org`) | Japanese dictionary entries | Search term |
| WiktAPI (`api.wiktapi.dev`) | Definitions, base forms, examples and pronunciation | Word, language and requested dictionary edition |
| `freedictionaryapi.com` | Multilingual dictionary entries | Word and language |
| Wiktionary (`wiktionary.org` and language subdomains) | Definitions, synonyms, antonyms and Chinese spelling conversion | Word and dictionary edition |
| Wikimedia Commons (`upload.wikimedia.org`) | Recorded pronunciation on demand | Audio file path |
| Google Text-to-Speech (`translate.googleapis.com`) | Synthesized speech | Text requested for playback and language code |
| jsDelivr (`cdn.jsdelivr.net`) | Greasy Fork icon at startup, OCR worker, engine and language data when needed | Resource paths, including requested OCR language |
| GitHub (`raw.githubusercontent.com`) | Userscript icon requested by the userscript manager | Icon path |
| Browser or keyboard provider | Dictation | Microphone input, depending on provider settings |

Translation and dictionary requests use HTTPS and include the text or search term in the request URL. For Open Dictionary recordings, UTST contacts Wikimedia Commons when you press play. If a recording is missing or playback fails, UTST can use Google Text-to-Speech. Text requested for synthesized playback is included in the text-to-speech request URL.

Providers can receive IP addresses and other network metadata. Their own privacy policies and retention practices apply. Your userscript manager may also check for and download updates according to its settings.

## Storage and cache

- **Userscript manager.** UTST saves preferences such as languages, theme, shortcut, excluded sites, dictionary settings, tool permissions, translation engine and cache duration. It also saves the MyMemory quota timestamp when needed. UTST does not save a translation history or imported documents in userscript storage.
- **Page memory.** Translation and dictionary results are reusable for five minutes by default. Under **Settings → Privacy**, choose 1, 5, 15, 30 or 60 minutes, disable caching or clear the current page’s caches. Expired entries can remain in memory until accessed, evicted or cleared. Clearing the caches leaves displayed text and previews intact.
- **Browser storage.** OCR language data may be cached in the browser for reuse. The UTST cache controls do not remove this data.
- **Clipboard.** Copy buttons write the requested text to the system clipboard. Clearing the UTST cache does not clear the clipboard.

See [Technical Information](TECHNICAL.md) for implementation details. For questions or reports, use [GitHub Issues](https://github.com/DREwX-code/Ultimate-Text-Selection-Translator/issues). Omit private text, credentials and other sensitive information from public reports.
