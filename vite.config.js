import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

const entryPath = 'src/main.js';

const entry = fileURLToPath(
  new URL(`./${entryPath}`, import.meta.url),
);

const source = readFileSync(entry, 'utf8');

const userscriptHeader = source.match(
  /\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==/,
)?.[0];

if (!userscriptHeader) {
  throw new Error(`Userscript metadata header not found in ${entry}`);
}
const userscriptVersion = userscriptHeader.match(/^\/\/ @version\s+([^\s]+)\s*$/m)?.[1];
if (!userscriptVersion) throw new Error('Userscript version is missing from metadata');

const apacheLicenseBlock = `/*
Copyright 2025-2026 Dℝ∃wX

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
*/`;

const lockfile = JSON.parse(readFileSync(new URL('./package-lock.json', import.meta.url), 'utf8'));
const fuseVersion = lockfile.packages['node_modules/fuse.js'].version;
const fuseLicenseSource = readFileSync(new URL('./node_modules/fuse.js/LICENSE', import.meta.url), 'utf8').trim();
const fuseCopyright = fuseLicenseSource.match(/^\s*Copyright 2017 Kirollos Risk\s*$/m)?.[0].trim();
if (!fuseCopyright) throw new Error('Fuse.js copyright notice is missing');
const fuseLicense = fuseLicenseSource.replace(/^\s*Copyright 2017 Kirollos Risk\s*$/m, '\n   Copyright {yyyy} {name of copyright owner}');
const fflateVersion = lockfile.packages['node_modules/fflate'].version;
const tesseractVersion = lockfile.packages['node_modules/tesseract.js'].version;
const tesseractCoreVersion = lockfile.packages['node_modules/tesseract.js-core'].version;
const workerLicenseNotices = readFileSync(new URL('./node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt', import.meta.url), 'utf8').trim();
const regeneratorVersion = lockfile.packages['node_modules/regenerator-runtime'].version;
const fflateLicense = readFileSync(new URL('./node_modules/fflate/LICENSE', import.meta.url), 'utf8').trim();
const regeneratorLicense = readFileSync(new URL('./node_modules/regenerator-runtime/LICENSE', import.meta.url), 'utf8').trim();
const thirdPartyNotices = `/*
Third-party software included in this bundle:

tesseract.js ${tesseractVersion} - https://github.com/naptha/tesseract.js
License: Apache License 2.0 - https://www.apache.org/licenses/LICENSE-2.0

External OCR engine loaded at runtime:
tesseract.js-core ${tesseractCoreVersion} - https://github.com/naptha/tesseract.js-core
License: Apache License 2.0 - https://www.apache.org/licenses/LICENSE-2.0
Worker third-party notices: https://cdn.jsdelivr.net/npm/tesseract.js@${tesseractVersion}/dist/worker.min.js.LICENSE.txt

fuse.js ${fuseVersion} - https://github.com/krisk/Fuse
License: Apache License 2.0
${fuseCopyright} (Fuse.js)

${fuseLicense}

fflate ${fflateVersion} - https://github.com/101arrowz/fflate
License: MIT

${fflateLicense}

regenerator-runtime ${regeneratorVersion} - https://github.com/facebook/regenerator
License: MIT

${regeneratorLicense}

External artwork loaded at runtime (not included in this bundle):
Greasy Fork icon from Simple Icons 15.22.0 - https://simpleicons.org/
Icon artwork: GPL-3.0-only - https://www.gnu.org/licenses/gpl-3.0.html
Simple Icons collection: CC0-1.0 - https://github.com/simple-icons/simple-icons/blob/15.22.0/LICENSE.md
Source: https://github.com/simple-icons/simple-icons/blob/15.22.0/icons/greasyfork.svg
*/`;

export default defineConfig({
  define: { __UTST_VERSION__: JSON.stringify(userscriptVersion) },
  plugins: [
    monkey({
      entry: entryPath,
      userscript: {
        name: 'Ultimate Text Selection Translator',
        match: ['*://*/*'],
      },
      generate: () => `${userscriptHeader}\n\n${apacheLicenseBlock}\n\n${thirdPartyNotices}\n\n${workerLicenseNotices}`,
      build: {
        fileName: 'UTST.user.js',
        autoGrant: false,
      },
    }),
  ],
  build: {
    minify: false,
    sourcemap: false,
    target: 'es2020',
  },
});
