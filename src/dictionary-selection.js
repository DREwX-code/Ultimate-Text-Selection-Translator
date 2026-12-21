import { textRange } from './native-text-editor.js';

export function isDictionaryWord(text) {
    return typeof text === 'string' && text.length <= 80 && /^[\p{L}\p{M}]+(?:['’\-][\p{L}\p{M}]+)*$/u.test(text);
}

export function normalizeDictionaryWord(word, language = 'auto') {
    const code = String(language || 'auto').toLowerCase().split('-')[0];
    if (!['fr', 'it', 'ca', 'auto'].includes(code)) return word;
    const prefixes = code === 'it' ? /^(?:l|d|all|dall|dell|nell|sull|un)['’]/iu
        : code === 'ca' ? /^(?:l|d|s|n|m|t)['’]/iu
            : /^(?:l|d|j|m|n|s|t|c|qu|lorsqu|puisqu|jusqu|quoiqu)['’]/iu;
    return String(word).replace(prefixes, '');
}

const segmenters = new Map();
const scripts = [
    [/\p{Script=Han}/u, 'zh'],
    [/[\p{Script=Hiragana}\p{Script=Katakana}ー]/u, 'ja'],
    [/\p{Script=Thai}/u, 'th'],
    [/\p{Script=Lao}/u, 'lo'],
    [/\p{Script=Khmer}/u, 'km'],
    [/\p{Script=Myanmar}/u, 'my']
];
// Exclude unspaced scripts from adjacent Latin words without splitting hyphenated forms.
const unspaced = scripts.map(([pattern]) => pattern.source).join('|');
const letters = String.raw`(?:(?!${unspaced})[\p{L}\p{M}])+`;
const wordPattern = new RegExp(`${letters}(?:['’-]${letters})*`, 'gu');

function segmentLanguage(character, language, text) {
    const script = scripts.find(([pattern]) => pattern.test(character))?.[1];
    if (script !== 'zh') return script;
    if (/^ja(?:-|$)/i.test(language) || (language === 'auto' && /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text))) return 'ja';
    return /^zh-(TW|HK|Hant)/i.test(language) ? 'zh-Hant' : 'zh';
}

// Browser ranges, selectionStart and Segmenter all use UTF-16 offsets.
function characterStart(text, index) {
    return index > 0 && /[\uDC00-\uDFFF]/.test(text[index]) ? index - 1 : index;
}

function segmentedRange(text, index, locale) {
    if (typeof Intl.Segmenter !== 'function') {
        // Older engines cannot infer boundaries. Keep the character and its marks.
        const word = text.slice(index).match(/^.\p{M}*/u)?.[0];
        return isDictionaryWord(word) ? { word, start: index, end: index + word.length } : null;
    }
    if (!segmenters.has(locale)) segmenters.set(locale, new Intl.Segmenter(locale, { granularity: 'word' }));
    const part = segmenters.get(locale).segment(text).containing(index);
    if (!part?.isWordLike || !isDictionaryWord(part.segment)) return null;
    return { word: part.segment, start: part.index, end: part.index + part.segment.length };
}

function normalizedRange(raw, end, language) {
    const word = normalizeDictionaryWord(raw, language);
    return isDictionaryWord(word) ? { start: end - word.length, end, word } : null;
}

export function wordRangeAtOffset(text, offset, language = 'auto') {
    if (typeof text !== 'string' || !text || !Number.isInteger(offset) || offset < 0 || offset > text.length) return null;
    const index = characterStart(text, Math.min(offset, text.length - 1));
    const locale = segmentLanguage(String.fromCodePoint(text.codePointAt(index)), language, text);
    if (locale) return segmentedRange(text, index, locale);
    for (const match of text.matchAll(wordPattern)) {
        const end = match.index + match[0].length;
        if (index < match.index) return null;
        if (index >= end) continue;
        return normalizedRange(match[0], end, language);
    }
    return null;
}

// A caret on the right half of a glyph points to the following character.
function clickedOffset(element, text, start, event) {
    if (!event?.detail || !start || element.tagName === 'TEXTAREA') return start;
    const previous = characterStart(text, start - 1);
    if (!scripts.some(([pattern]) => pattern.test(text.slice(previous, start)))) return start;
    const rect = textRange(element, previous, start).getBoundingClientRect();
    return event.clientX >= rect.left && event.clientX < rect.right &&
        event.clientY >= rect.top && event.clientY < rect.bottom ? previous : start;
}

export function editorWordRange(element, text, offsets, language, event, selectionOnly) {
    if (!offsets || !Number.isInteger(offsets.start) || !Number.isInteger(offsets.end)) return null;
    const { start, end } = offsets;
    const selected = text.slice(start, end);
    if (selectionOnly || scripts.some(([pattern]) => pattern.test(selected))) {
        return normalizedRange(selected.trim(), start + selected.trimEnd().length, language);
    }
    return wordRangeAtOffset(text, clickedOffset(element, text, start, event), language);
}
