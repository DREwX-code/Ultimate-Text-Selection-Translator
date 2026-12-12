import test from 'node:test';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'fflate';
import { extractDocumentText } from '../src/document-import.js';

function archiveFile(name, entries) {
    const bytes = zipSync(entries);
    return {
        name,
        size: bytes.byteLength,
        arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
    };
}

class UnusedParser {
    parseFromString() { throw new Error('Parser should not be called'); }
}

test('document import rejects oversized archives, missing content and doctypes', async () => {
    await assert.rejects(extractDocumentText({ name: 'large.odt', size: 11 * 1024 * 1024 }, UnusedParser), /size/);
    await assert.rejects(extractDocumentText(archiveFile('missing.odt', { 'other.xml': strToU8('x') }), UnusedParser), /document/);
    await assert.rejects(extractDocumentText(archiveFile('unsafe.odt', { 'content.xml': strToU8('<!DOCTYPE x><x/>') }), UnusedParser), /document/);
});

test('document import rejects oversized uncompressed document XML', async () => {
    const file = archiveFile('large.odt', { 'content.xml': new Uint8Array(5 * 1024 * 1024 + 1) });
    assert.ok(file.size < 10 * 1024 * 1024);
    await assert.rejects(extractDocumentText(file, UnusedParser), /document/);
});

test('document import passes the correct XML and namespace to the parser for each format', async () => {
    const xml = '<document><p>First</p><p>Second</p></document>';
    for (const [name, path, namespace] of [
        ['note.odt', 'content.xml', 'urn:oasis:names:tc:opendocument:xmlns:text:1.0'],
        ['note.docx', 'word/document.xml', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main']
    ]) {
        class Parser {
            parseFromString(input, type) {
                assert.equal(input, xml);
                assert.equal(type, 'application/xml');
                return {
                    querySelector: () => null,
                    getElementsByTagNameNS: (actualNamespace, tag) => {
                        assert.equal(actualNamespace, namespace);
                        assert.equal(tag, 'p');
                        return [{ textContent: 'First' }, { textContent: 'Second' }];
                    }
                };
            }
        }
        const file = archiveFile(name, { [path]: strToU8(xml) });
        assert.equal(await extractDocumentText(file, Parser), 'First\nSecond');
    }
});

test('document import rejects XML parser errors', async () => {
    class Parser {
        parseFromString() { return { querySelector: () => ({}) }; }
    }
    const file = archiveFile('broken.docx', { 'word/document.xml': strToU8('<broken>') });
    await assert.rejects(extractDocumentText(file, Parser), /document/);
});
