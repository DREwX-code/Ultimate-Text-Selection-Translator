import test from 'node:test';
import assert from 'node:assert/strict';
import { editorWordRange, wordRangeAtOffset } from '../src/dictionary-selection.js';

test('traditional and simplified Chinese use the clicked word regardless of interface language', () => {
    const text = '終極文字選擇翻譯器';
    for (const language of ['zh-TW', 'zh-Hant', 'zh-CN', 'auto', 'fr']) {
        assert.deepEqual(wordRangeAtOffset(text, 4, language), { word: '選擇', start: 4, end: 6 });
        assert.equal(wordRangeAtOffset(text, 5, language)?.word, '選擇');
        assert.equal(wordRangeAtOffset(text, 8, language)?.word, '器');
        assert.equal(wordRangeAtOffset(text, text.length, language)?.word, '器');
    }
    assert.equal(wordRangeAtOffset('我喜欢中文翻译', 4, 'zh-CN')?.word, '中文');
    assert.equal(wordRangeAtOffset('中文，翻译', 2, 'auto')?.word, undefined);
});

test('native offsets include supplementary characters and repeated words', () => {
    const text = '🌐文字，文字';
    assert.deepEqual(wordRangeAtOffset(text, 6), { word: '文字', start: 5, end: 7 });
    assert.deepEqual(wordRangeAtOffset('𠀀。', 1), { word: '𠀀', start: 0, end: 2 });
    assert.equal(wordRangeAtOffset('中文mother-in-law中文', 10, 'en')?.word, 'mother-in-law');
    assert.equal(wordRangeAtOffset('中文l’ingénierie中文', 6, 'fr')?.word, 'ingénierie');
});

test('Southeast Asian scripts use native word boundaries in automatic mode', () => {
    for (const [language, text] of [['th', 'ภาษาไทย'], ['lo', 'ພາສາລາວ'], ['km', 'ភាសាខ្មែរខ្ញុំ'], ['my', 'မြန်မာဘာသာစကား']]) {
        const segments = [...new Intl.Segmenter(language, { granularity: 'word' }).segment(text)];
        assert.ok(segments.length > 1);
        for (const { index, segment } of segments) assert.equal(wordRangeAtOffset(text, index)?.word, segment);
    }
});

test('native double-click and manual selection override automatic segmentation', () => {
    const text = '終極文字選擇翻譯器';
    const chosen = { start: 6, end: 9 };
    assert.deepEqual(editorWordRange({}, text, chosen, 'zh-TW', null, false), { ...chosen, word: '翻譯器' });
    assert.equal(editorWordRange({}, text, chosen, 'auto', null, true).word, '翻譯器');
    assert.equal(editorWordRange({}, text, { start: 6, end: 6 }, 'auto', null, true), null);
});

test('a click on either side of a word boundary uses the glyph under the pointer', () => {
    const element = { tagName: 'DIV', ownerDocument: {
        createTreeWalker: () => ({ nextNode: () => ({ data: '文字選擇' }) }),
        createRange: () => ({ setStart() {}, setEnd() {}, getBoundingClientRect: () => ({ left: 10, right: 20, top: 0, bottom: 10 }) })
    } };
    const click = clientX => editorWordRange(element, '文字選擇', { start: 2, end: 2 }, 'auto', { detail: 1, clientX, clientY: 5 }, false);
    assert.equal(click(18).word, '文字');
    assert.equal(click(22).word, '選擇');
});

test('missing browser segmenter does not send an entire unspaced sentence', t => {
    t.mock.property(Intl, 'Segmenter', undefined);
    assert.equal(wordRangeAtOffset('終極文字選擇翻譯器', 4)?.word, '選');
    assert.equal(wordRangeAtOffset('𠀀文字', 1)?.word, '𠀀');
});
