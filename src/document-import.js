import { unzipSync, strFromU8 } from 'fflate';

// Read only the document's text XML; never render embedded markup or load external resources.
export async function extractDocumentText(file, DOMParserClass = DOMParser) {
    if (file.size > 10 * 1024 * 1024) throw new Error('size');
    const odt = /\.odt$/i.test(file.name);
    const xmlPath = odt ? 'content.xml' : 'word/document.xml';
    const bytes = new Uint8Array(await file.arrayBuffer());
    let rejected = false;
    const entries = unzipSync(bytes, { filter: entry => {
        if (entry.name !== xmlPath) return false;
        if (entry.originalSize > 5 * 1024 * 1024) { rejected = true; return false; }
        return true;
    } });
    if (rejected || !entries[xmlPath]) throw new Error('document');
    const xml = strFromU8(entries[xmlPath]);
    if (/<!DOCTYPE/i.test(xml)) throw new Error('document');
    const doc = new DOMParserClass().parseFromString(xml, 'application/xml');
    if (doc.querySelector('parsererror')) throw new Error('document');
    const namespace = odt ? 'urn:oasis:names:tc:opendocument:xmlns:text:1.0' : 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
    const paragraphs = [...doc.getElementsByTagNameNS(namespace, 'p')];
    return paragraphs.map(p => p.textContent).join('\n').trim();
}
