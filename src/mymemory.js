import { normalizeBrowserLanguage } from './utils.js';

export const MY_MEMORY_LIMIT = 1000;
export const MY_MEMORY_COOLDOWN = 24 * 60 * 60 * 1000;

export function myMemoryChunks(text) {
    const chunks = [];
    let chunk = '', bytes = 0, boundary = 0;
    for (const char of text) {
        const point = char.codePointAt(0);
        const size = point < 128 ? 1 : point < 2048 ? 2 : point < 65536 ? 3 : 4;
        if (bytes + size > 500) {
            const cut = boundary || chunk.length;
            chunks.push(chunk.slice(0, cut));
            chunk = chunk.slice(cut);
            bytes = new TextEncoder().encode(chunk).length;
            boundary = 0;
            if (bytes + size > 500) {
                chunks.push(chunk);
                chunk = '';
                bytes = 0;
            }
        }
        chunk += char;
        bytes += size;
        if (/\s/u.test(char)) boundary = chunk.length;
    }
    if (chunk) chunks.push(chunk);
    return chunks;
}

export function myMemoryUrl(text, source, target) {
    const from = source === 'auto' ? 'autodetect' : source;
    const params = new URLSearchParams({ q: text, langpair: `${from}|${target}` });
    return `https://api.mymemory.translated.net/get?${params}`;
}

function checkStatus(status, details = '') {
    if (status === 429 || /quota (?:has been )?(?:exceeded|reached)|used all available free translations/i.test(details)) throw new Error('HTTP 429');
    if (status >= 500) throw new Error('unavailable');
    if (status >= 400) {
        const pair = /lang(?:uage)?[ _-]?pair|unsupported language|invalid (?:source|target|language)|(?:source|target) language|language.*not supported/i.test(details);
        throw new Error(pair ? 'pair' : 'rejected');
    }
    if (status !== 200) throw new Error('invalid');
}

export function parseMyMemory(response, source) {
    checkStatus(response.status);
    let data;
    try { data = JSON.parse(response.responseText); }
    catch { throw new Error('invalid'); }
    if (data?.quotaFinished === true || data?.quotaFinished === 'true') throw new Error('HTTP 429');
    checkStatus(Number(data?.responseStatus), data?.responseDetails);
    const text = data.responseData?.translatedText;
    if (typeof text !== 'string' || !text.trim()) throw new Error('invalid');
    const detected = source === 'auto' ? data.responseData.detectedLanguage : source;
    return { text, detected: typeof detected === 'string' && detected ? normalizeBrowserLanguage(detected) : null };
}
