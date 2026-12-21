import test from 'node:test';
import assert from 'node:assert/strict';
import { filterLanguageOptions } from '../src/language/panels.js';
import { createLanguageModel, googleTranslateLanguages } from '../src/language/model.js';
import { translationLibrary } from '../src/locales/translation.js';

test('language search finds exact, accent-insensitive and typo matches', () => {
    const options = [{ code: 'fr', name: 'French' }, { code: 'de', name: 'German' }, { code: 'es', name: 'Español' }];
    assert.equal(filterLanguageOptions(options, 'frence')[0].code, 'fr');
    assert.equal(filterLanguageOptions(options, 'espanol')[0].code, 'es');
    assert.deepEqual(filterLanguageOptions(options, 'de').map(item => item.code), ['de']);
    assert.deepEqual(filterLanguageOptions(options, ''), options);
});

test('language pickers display names in the interface language', () => {
    const model = createLanguageModel({ translationLibrary, browserLang: 'en' });
    const chinese = translationLibrary.languageNames['zh-CN'];
    const french = translationLibrary.languageNames.fr;
    assert.equal(model.getLanguageLabel('es', chinese), '西班牙语');
    assert.equal(model.getLanguageLabel('es', french), 'espagnol');
    assert.match(model.buildSourceLanguageOptionsHtml(chinese), /value="es">西班牙语</);
    assert.match(model.buildTargetLanguageOptions(true, chinese), /value="es">西班牙语</);
    assert.match(model.buildToolLanguageOptionsHtml(chinese), /value="es">西班牙语</);
});

test('language search recognises names in other languages regardless of the displayed label', () => {
    const options = [{ code: 'es', name: '西班牙语' }, { code: 'fr', name: '法语' }, { code: 'ja', name: '日语' }];
    for (const query of ['espagnol', 'espanol', 'español', 'spanisch', '西班牙语']) {
        assert.equal(filterLanguageOptions(options, query)[0]?.code, 'es', query);
    }
    assert.equal(filterLanguageOptions(options, 'frence')[0]?.code, 'fr');
    assert.equal(filterLanguageOptions(options, '日本語')[0]?.code, 'ja');
    const locales = Intl.DisplayNames.supportedLocalesOf(Object.keys(googleTranslateLanguages));
    assert.ok(locales.length >= 41, 'test requires at least 41 locales in the runtime');
    for (const locale of locales) {
        const name = new Intl.DisplayNames([locale], { type: 'language', fallback: 'none' }).of('es');
        if (name) assert.ok(filterLanguageOptions(options, name).some(option => option.code === 'es'), `${locale}: ${name}`);
    }
});

test('typing can skip fuzzy search and reuse multilingual names across pickers', () => {
    const options = Object.entries(googleTranslateLanguages).map(([code, name]) => ({ code, name }));
    const immediate = { allowFuzzy: false };
    assert.deepEqual(filterLanguageOptions(options, 'frence', immediate), []);
    assert.equal(filterLanguageOptions(options, 'frence')[0].code, 'fr');
    assert.equal(filterLanguageOptions(options, 'espagnol', immediate)[0].code, 'es');
    const localized = [{ code: 'es', name: '西班牙语' }];
    assert.deepEqual(filterLanguageOptions(localized, 'espagnol', { cachedOnly: true }), localized);
    assert.equal(filterLanguageOptions(options, '', immediate), options);
});
