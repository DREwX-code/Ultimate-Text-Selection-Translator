import { readFile } from 'node:fs/promises';

const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const source = await readFile(new URL('../src/main.js', import.meta.url), 'utf8');
const bundle = await readFile(new URL('../dist/UTST.user.js', import.meta.url), 'utf8');
const metadataHeaders = bundle.match(/^\/\/ ==UserScript==$/gm) || [];
const version = bundle.match(/^\/\/ @version\s+(.+)$/m)?.[1]?.trim();
const sourceVersion = source.match(/^\/\/ @version\s+(.+)$/m)?.[1]?.trim();

if (metadataHeaders.length !== 1) {
    throw new Error(`Expected one userscript metadata header, received ${metadataHeaders.length}`);
}

if (version !== packageJson.version) {
    throw new Error(`Bundle version ${version || 'missing'} does not match package version ${packageJson.version}`);
}
if (sourceVersion !== version) {
    throw new Error(`Source version ${sourceVersion || 'missing'} does not match bundle version ${version}`);
}
const lockfile = JSON.parse(await readFile(new URL('../package-lock.json', import.meta.url), 'utf8'));
if (lockfile.version !== version || lockfile.packages[''].version !== version) {
    throw new Error('Package lock version does not match the userscript');
}
for (const name of ['fflate', 'tesseract.js', 'regenerator-runtime', 'fuse.js']) {
    const dependencyVersion = lockfile.packages[`node_modules/${name}`].version;
    if (!bundle.includes(`${name} ${dependencyVersion} - https://github.com/`)) {
        throw new Error(`Missing third-party notice for ${name} ${dependencyVersion}`);
    }
}
const workerNotices = (await readFile(new URL('../node_modules/tesseract.js/dist/worker.min.js.LICENSE.txt', import.meta.url), 'utf8')).trim();
if (!bundle.includes(workerNotices)) throw new Error('Missing OCR worker third-party notices');
const workerVersion = lockfile.packages['node_modules/tesseract.js'].version;
const coreVersion = lockfile.packages['node_modules/tesseract.js-core'].version;
if (!bundle.includes(`tesseract.js-core ${coreVersion} - https://github.com/naptha/tesseract.js-core`)) throw new Error('Missing OCR core notice');
for (const url of [
    `https://cdn.jsdelivr.net/npm/tesseract.js@${workerVersion}/dist/worker.min.js`,
    `https://cdn.jsdelivr.net/npm/tesseract.js-core@${coreVersion}`
]) {
    if (!bundle.includes(url)) throw new Error(`OCR dependency URL does not match package lock: ${url}`);
}
const fflateLicense = (await readFile(new URL('../node_modules/fflate/LICENSE', import.meta.url), 'utf8')).trim();
if (!bundle.includes(fflateLicense)) {
    throw new Error('Missing fflate MIT license notice');
}
const regeneratorLicense = (await readFile(new URL('../node_modules/regenerator-runtime/LICENSE', import.meta.url), 'utf8')).trim();
if (!bundle.includes(regeneratorLicense)) throw new Error('Missing regenerator-runtime MIT license notice');

for (const requiredField of ['@name', '@match', '@grant', '@connect']) {
    if (!bundle.includes(`// ${requiredField}`)) {
        throw new Error(`Missing userscript metadata field: ${requiredField}`);
    }
}
if (!/^\/\/ @noframes\s*$/m.test(bundle)) throw new Error('Missing @noframes metadata');

const connections = Array.from(bundle.matchAll(/^\/\/ @connect[ \t]+(\S+)/gm), match => match[1]);
const wiktionaryHosts = connections.filter(host => /(^|\.)wiktionary\.org$/.test(host));
if (connections.includes('*') || wiktionaryHosts.length !== 1 || wiktionaryHosts[0] !== 'wiktionary.org') {
    throw new Error('Expected one wiktionary.org permission and no global wildcard');
}

const fuseLicense = (await readFile(new URL('../node_modules/fuse.js/LICENSE', import.meta.url), 'utf8')).trim();
const fuseLicenseTemplate = fuseLicense.replace(/^\s*Copyright 2017 Kirollos Risk\s*$/m, '\n   Copyright {yyyy} {name of copyright owner}');
if (fuseLicenseTemplate === fuseLicense || !bundle.includes(fuseLicenseTemplate) || !bundle.includes('Copyright 2017 Kirollos Risk (Fuse.js)')) {
    throw new Error('Missing fuse.js Apache license or copyright attribution');
}
if (!bundle.includes('Greasy Fork icon from Simple Icons 15.22.0') || !bundle.includes('Icon artwork: GPL-3.0-only')) {
    throw new Error('Missing Simple Icons artwork notice');
}
