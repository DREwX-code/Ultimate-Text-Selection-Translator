import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestDictionaryPosition, positionAfterDictionaryDrag } from '../src/dictionary-panel-resize.js';
import { dictionaryPanelSizes } from '../src/locales/dictionary-locales.js';
import { translationLibrary } from '../src/locales/translation.js';

test('dictionary drag snaps to the nearest position and advances on a deliberate short drag', () => {
    const heights = [38, 220, 700];
    assert.equal(nearestDictionaryPosition(heights, 45), 0);
    assert.equal(nearestDictionaryPosition(heights, 180), 1);
    assert.equal(nearestDictionaryPosition(heights, 680), 2);
    assert.equal(positionAfterDictionaryDrag(heights, 1, 15), 1);
    assert.equal(positionAfterDictionaryDrag(heights, 1, 40), 2);
    assert.equal(positionAfterDictionaryDrag(heights, 1, -40), 0);
    assert.equal(positionAfterDictionaryDrag(heights, 0, 700), 2);
    assert.equal(positionAfterDictionaryDrag(heights, 2, -700), 0);
});

test('dictionary panel position labels exist for each interface language', () => {
    for (const language of translationLibrary.supportedUiLanguages) {
        const labels = dictionaryPanelSizes[language.toLowerCase().split('-')[0]];
        assert.equal(labels?.length, 3, language);
        assert.ok(labels.every(label => typeof label === 'string' && label.trim()), language);
    }
});

test('collapsing the dictionary reports the change and keeps it collapsed until reopened', async () => {
    const { createDictionaryPanelResize } = await import('../src/dictionary-panel-resize.js');
    const listeners = {};
    const classes = new Set(['utst-side-panel']);
    const overlay = {
        classList: { contains: value => classes.has(value), toggle: (value, enabled) => enabled ? classes.add(value) : classes.delete(value) },
        style: { setProperty() {}, removeProperty() {} }
    };
    const area = { hidden: false, classList: { contains: () => false }, querySelector: () => null };
    const title = { setAttribute() {}, removeAttribute() {}, addEventListener: (type, handler) => { listeners[type] = handler; } };
    let collapsed = 0;
    const resize = createDictionaryPanelResize({ windowRef: { addEventListener() {} }, overlay, panel: { clientHeight: 800 }, area, title, getLanguage: () => 'en', isEnabled: () => true, onCollapse: () => { collapsed++; } });
    listeners.keydown({ key: 'Home', preventDefault() {} });
    assert.equal(resize.isCollapsed(), true);
    assert.equal(collapsed, 1);
    listeners.keydown({ key: 'Home', preventDefault() {} });
    assert.equal(collapsed, 1);
    listeners.keydown({ key: 'ArrowUp', preventDefault() {} });
    assert.equal(resize.isCollapsed(), false);
});
