# Contributing to UTST

Thank you for helping improve Ultimate Text Selection Translator. Bug reports, translations, documentation, accessibility improvements, and code contributions are welcome.

## Report an issue or suggest an improvement

Search the [existing issues](https://github.com/DREwX-code/Ultimate-Text-Selection-Translator/issues) first, then open a new issue if needed. For a bug, include the steps to reproduce it, the expected and actual behavior, the UTST version, browser and userscript manager versions, and the affected page if it can be shared. Remove personal information from screenshots, selected text, and console logs.

## Set up the project

The CI workflow uses Node.js 24. After cloning your fork, install the locked dependencies:

```sh
npm ci
```

Edit files in `src/`. `src/main.js` contains the userscript metadata; `vite.config.js` builds the distributable from the source. Always make changes in the source files rather than editing dist/UTST.user.js directly.

## Validate changes

Run the project checks and rebuild the userscript:

```sh
npm run lint
npm test
npm run build
```

The build writes `dist/UTST.user.js` and verifies the metadata, package versions, bundled notices, and pinned OCR URLs. For interface or browser-specific changes, install the built userscript in a userscript manager and exercise the relevant flow on a test page. Check the relevant themes, languages, and screen sizes where applicable. Mention which browsers and flows you tested; automated checks do not replace browser testing.

Keep the metadata version, `package.json`, and `package-lock.json` consistent if your change explicitly updates the version. Do not change versions just to submit an unrelated fix.

## Code guidelines

Follow the existing code style and project structure.
Keep changes focused, avoid unnecessary dependencies, and preserve compatibility with supported userscript managers.

## Open a pull request

1. Create a branch in your fork and make a focused change.
2. Add or update tests when they verify meaningful behavior, and run the checks above.
3. Describe the problem, your solution, and how you tested it. Add screenshots or a short recording for visible interface changes when useful.
4. Open a pull request against this repository and link the relevant issue if one exists.

Please avoid committing secrets, personal text, or generated test artifacts. Third-party additions must have compatible licenses and appropriate attribution; preserve existing license notices. Contributions to this project are provided under the
[Apache License, Version 2.0](LICENSE).
