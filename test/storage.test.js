import test from 'node:test';
import assert from 'node:assert/strict';
import { userscriptApi } from '../src/userscript-api.js';
import { cloneDefaultShortcut, loadShortcutSetting, SHORTCUT_KEY, loadDictionarySide, loadDictionarySideAlwaysOpen, DICTIONARY_SIDE_KEY, DICTIONARY_SIDE_ALWAYS_OPEN_KEY, BUBBLE_ENABLED_KEY, loadSelectionBubbleEnabled, DICTIONARY_HIGHLIGHT_KEY, loadDictionaryHighlight, saveDictionaryHighlight, DICTIONARY_LANGUAGE_KEY, loadDictionaryLanguage, saveDictionaryLanguage, resolveDictionaryLanguage } from '../src/storage.js';

test('selection bubble respects a saved disabled preference', async () => {
    await userscriptApi.initialize([BUBBLE_ENABLED_KEY]);
    assert.equal(loadSelectionBubbleEnabled(), true);
    await userscriptApi.setValue(BUBBLE_ENABLED_KEY, false);
    assert.equal(loadSelectionBubbleEnabled(), false);
    assert.equal(userscriptApi.getValue(BUBBLE_ENABLED_KEY, true), false);
});

test('dictionary defaults to the side on desktop and remains closed; saved choices take precedence', async () => {
    const previousWindow = globalThis.window;
    try {
        globalThis.window = { matchMedia: () => ({ matches: false }) };
        await userscriptApi.initialize([DICTIONARY_SIDE_KEY, DICTIONARY_SIDE_ALWAYS_OPEN_KEY]);
        assert.equal(loadDictionarySide(), true);
        assert.equal(loadDictionarySideAlwaysOpen(), false);
        globalThis.window = { matchMedia: () => ({ matches: true }) };
        assert.equal(loadDictionarySide(), false);
        await userscriptApi.setValue(DICTIONARY_SIDE_KEY, true);
        assert.equal(loadDictionarySide(), true);
        await userscriptApi.setValue(DICTIONARY_SIDE_KEY, false);
        globalThis.window = { matchMedia: () => ({ matches: false }) };
        assert.equal(loadDictionarySide(), false);
    } finally {
        globalThis.window = previousWindow;
    }
});

test('old default shortcut migrates while other saved shortcuts are retained', () => {
    const normalize = value => value || cloneDefaultShortcut();
    userscriptApi.setValue(SHORTCUT_KEY, { ctrl: true, alt: false, shift: false, meta: false, key: 'l', code: 'KeyL', displayKey: 'L' });
    assert.deepEqual(loadShortcutSetting(normalize), cloneDefaultShortcut());
    const custom = { ctrl: true, alt: false, shift: true, meta: false, key: 'q', code: 'KeyQ', displayKey: 'Q' };
    userscriptApi.setValue(SHORTCUT_KEY, custom);
    assert.deepEqual(loadShortcutSetting(normalize), custom);
});


test('dictionary highlight is enabled by default and remembers the preference', async () => {
    await userscriptApi.initialize([DICTIONARY_HIGHLIGHT_KEY]);
    assert.equal(loadDictionaryHighlight(), true);
    saveDictionaryHighlight(false);
    assert.equal(loadDictionaryHighlight(), false);
    saveDictionaryHighlight(true);
    assert.equal(loadDictionaryHighlight(), true);
});


test('dictionary language follows the interface by default and saves an explicit language', async () => {
    await userscriptApi.initialize([DICTIONARY_LANGUAGE_KEY]);
    assert.equal(loadDictionaryLanguage(), 'auto');
    assert.equal(resolveDictionaryLanguage('fr'), 'fr');
    saveDictionaryLanguage('es');
    assert.equal(resolveDictionaryLanguage('fr'), 'es');
    saveDictionaryLanguage('auto');
    assert.equal(resolveDictionaryLanguage('de'), 'de');
});
