import test from 'node:test';
import assert from 'node:assert/strict';
import { createSelectionController } from '../src/selection-controller.js';

function setup(activeElement, selection) {
    return createSelectionController({
        windowRef: { location: { hostname: 'example.com' }, getSelection: () => selection },
        documentRef: { activeElement },
        loadSelectionBubbleEnabled: () => true,
        loadBubbleBlacklist: () => []
    });
}

test('opening the popup clears only the page selection captured for translation', () => {
    const selection = {
        anchorNode: { getRootNode: () => ({}) }, rangeCount: 1, toString: () => ' hello ',
        removeAllRanges() { this.rangeCount = 0; }
    };
    const controller = setup(null, selection);
    controller.clearPageSelection('previous');
    assert.equal(selection.rangeCount, 1);
    controller.clearPageSelection('hello');
    assert.equal(selection.rangeCount, 0);
});

test('clearing a selected input preserves the page text and leaves UTST editors alone', () => {
    const input = {
        getRootNode: () => ({}), tagName: 'TEXTAREA', value: 'test text', selectionStart: 5, selectionEnd: 9,
        setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
    };
    const controller = setup(input, null);
    controller.clearPageSelection('text');
    assert.equal(input.value, 'test text');
    assert.equal(input.selectionStart, 9);
    input.selectionStart = 5;
    input.getRootNode = () => ({ host: { id: 'utstShadowHost' } });
    controller.clearPageSelection('text');
    assert.equal(input.selectionStart, 5);
});
