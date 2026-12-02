import test from 'node:test';
import assert from 'node:assert/strict';
import { translationLibrary } from '../src/library/translation.js';
import { fileLocales, fileMessage, fileMessageKeys } from '../src/file-locales.js';
import { readFileSync } from 'node:fs';
import { applyDeclarations } from '../src/dom-styles.js';
import { extractDocumentText } from '../src/document-import.js';
import { zipSync, strToU8 } from 'fflate';

test('all supported locales provide the same interface keys', () => {
    const english = translationLibrary.languageNames.en;
    for (const language of translationLibrary.supportedUiLanguages) {
        const strings = translationLibrary.languageNames[language];
        for (const [key, value] of Object.entries(english)) {
            assert.ok(strings[key], `${language}: ${key}`);
            if (value && typeof value === 'object' && !Array.isArray(value)) {
                for (const nested of Object.keys(value)) assert.ok(strings[key][nested], `${language}: ${key}.${nested}`);
            }
        }
        assert.ok(fileMessage(language, 'Import a file'));
        assert.ok(fileMessage(language, 'Close preview'));
        assert.equal(fileLocales[language]?.length, fileMessageKeys.length, language);
        assert.ok(fileLocales[language].every(value => typeof value === 'string' && value.trim()), language);
    }
    const source = readFileSync(new URL('../src/fullscreen-controller.js', import.meta.url), 'utf8');
    for (const match of source.matchAll(/imageMessage\('([^']+)'\)/g)) assert.ok(fileMessageKeys.includes(match[1]), match[1]);
});

test('CSS declarations preserve colons and important priority', () => {
    const calls = [];
    applyDeclarations({ style: { setProperty: (...args) => calls.push(args) } }, 'display: flex; color: red !important; background: url(https://example.test/a);');
    assert.deepEqual(calls, [['display', 'flex', ''], ['color', 'red', 'important'], ['background', 'url(https://example.test/a)', '']]);
});

test('document import rejects oversized, malformed and unsafe documents', async () => {
    await assert.rejects(extractDocumentText({ name: 'large.odt', size: 11 * 1024 * 1024 }));
    const fake = data => ({ name: 'test.odt', size: data.length, arrayBuffer: async () => data.buffer });
    await assert.rejects(extractDocumentText(fake(zipSync({ 'other.xml': strToU8('x') }))));
    await assert.rejects(extractDocumentText(fake(zipSync({ 'content.xml': strToU8('<!DOCTYPE x><x/>') }))));
});

test('document import reads paragraphs from ODT and DOCX text XML', async () => {
    class FakeParser {
        parseFromString(xml) {
            return {
                querySelector: () => null,
                getElementsByTagNameNS: () => [{ textContent: xml }]
            };
        }
    }
    for (const [name, path] of [['note.odt', 'content.xml'], ['note.docx', 'word/document.xml']]) {
        const bytes = zipSync({ [path]: strToU8('example text') });
        const file = { name, size: bytes.length, arrayBuffer: async () => bytes.buffer };
        assert.equal(await extractDocumentText(file, FakeParser), 'example text');
    }
});
