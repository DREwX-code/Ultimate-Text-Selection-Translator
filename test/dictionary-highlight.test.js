import test from 'node:test';
import assert from 'node:assert/strict';
import { wordRangeAtOffset } from '../src/dictionary-selection.js';

test('word ranges identify the selected occurrence and exclude language-specific elisions', () => {
    assert.deepEqual(wordRangeAtOffset('hello and hello', 12, 'en'), { start: 10, end: 15, word: 'hello' });
    assert.deepEqual(wordRangeAtOffset('l’ingénierie-logicielle', 4, 'fr'), { start: 2, end: 23, word: 'ingénierie-logicielle' });
    assert.deepEqual(wordRangeAtOffset("don't stop", 3, 'en'), { start: 0, end: 5, word: "don't" });
    assert.equal(wordRangeAtOffset('hello world', 5), null);
});

test('native highlights track text ranges and clear when text is edited', async () => {
    const { createDictionaryHighlighter } = await import('../src/dictionary-highlight.js');
    const registry = new Map();
    const documentRef = {
        createTreeWalker(element) {
            let visited = false;
            return { nextNode() { if (visited) return null; visited = true; return { data: element.textContent }; } };
        },
        createRange() { return { setStart(_node, offset) { this.start = offset; }, setEnd(_node, offset) { this.end = offset; } }; },
    };
    const editor = text => ({ textContent: text, tagName: 'DIV', ownerDocument: documentRef, addEventListener(type, handler) { this[type] = handler; } });
    const source = editor('hello world');
    const target = editor('bonjour monde');
    const windowRef = { CSS: { highlights: registry }, Highlight: class { constructor(range) { this.range = range; } }, requestAnimationFrame(callback) { callback(); return 1; } };
    const highlighter = createDictionaryHighlighter({ windowRef, source, target, scope: 'panel' });
    highlighter.selectRange(source, wordRangeAtOffset(source.textContent, 1, 'en'));
    assert.deepEqual(registry.get('utst-panel-selected').range, { start: 0, end: 5, setStart: registry.get('utst-panel-selected').range.setStart, setEnd: registry.get('utst-panel-selected').range.setEnd });
    assert.equal(registry.size, 1);
    source.input();
    assert.equal(registry.size, 0);
    const disabled = createDictionaryHighlighter({ windowRef, source, target, isEnabled: () => false });
    disabled.selectRange(target, wordRangeAtOffset(target.textContent, 1, 'fr'));
    assert.equal(registry.size, 0);
});


test('highlight setting is translated for every dictionary interface language', async () => {
    const { dictionaryHighlightLabels, dictionaryMessages } = await import('../src/locales/dictionary-locales.js');
    assert.deepEqual(Object.keys(dictionaryHighlightLabels).sort(), Object.keys(dictionaryMessages).sort());
    for (const label of Object.values(dictionaryHighlightLabels)) assert.ok(label.trim());
});


test('dictionary language setting is translated for all dictionary interface languages', async () => {
    const { dictionaryLanguageLabels, dictionaryMessages } = await import('../src/locales/dictionary-locales.js');
    assert.deepEqual(Object.keys(dictionaryLanguageLabels).sort(), Object.keys(dictionaryMessages).sort());
    for (const labels of Object.values(dictionaryLanguageLabels)) assert.ok(labels.every(label => label.trim()));
});
