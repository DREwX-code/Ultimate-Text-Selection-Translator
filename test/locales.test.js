import test from 'node:test';
import assert from 'node:assert/strict';
import { grammarLabel } from '../src/locales/grammar.js';
import { privacyLabels } from '../src/locales/privacy.js';
import { serviceLabels } from '../src/locales/services.js';
import { localeKey } from '../src/locales/additional.js';
import { readFileSync, readdirSync } from 'node:fs';
import { translationLibrary } from '../src/locales/translation.js';
import { dictationErrorMessages, fileLocales, fileMessage, fileMessageKeys, keyboardDictationMessages } from '../src/locales/file-locales.js';
import { aboutTranslations, communityTranslations } from '../src/locales/about-locales.js';
import { dictionaryMessages, dictionaryExtraControls, dictionarySideAlwaysLabels, dictionarySideLabels, dictionaryVisibilityLabels, dictionaryPanelSizes } from '../src/locales/dictionary-locales.js';

test('the interface and Greasy Fork listings cover exactly the same locales', () => {
    const locales = readdirSync(new URL('../docs/greasyfork/description/', import.meta.url))
        .filter(file => file.endsWith('.html')).map(file => file.slice(0, -5)).sort();
    assert.deepEqual([...translationLibrary.supportedUiLanguages].sort(), locales);
    assert.deepEqual(Object.keys(translationLibrary.languageNames).sort(), locales);
});

function checkKeys(actual, expected, path) {
    if (typeof expected === 'string') {
        assert.ok(typeof actual === 'string' && actual.trim(), path);
        return;
    }
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), path);
    for (const [key, value] of Object.entries(expected)) checkKeys(actual[key], value, path + '.' + key);
}

test('all supported locales provide the same interface keys', () => {
    const english = translationLibrary.languageNames.en;
    for (const language of translationLibrary.supportedUiLanguages) {
        const strings = translationLibrary.languageNames[language];
        checkKeys(strings, english, language);
        assert.ok(fileMessage(language, 'Import a file'));
        assert.ok(fileMessage(language, 'Close preview'));
        assert.ok(keyboardDictationMessages[language]?.trim(), `${language}: keyboard dictation`);
        assert.ok(dictationErrorMessages[language]?.trim(), `${language}: dictation error`);
        assert.equal(fileLocales[language]?.length, fileMessageKeys.length, language);
        assert.ok(fileLocales[language].every(value => typeof value === 'string' && value.trim()), language);
        const base = localeKey(language);
        assert.equal(aboutTranslations[base]?.length, 5, `${language}: about`);
        assert.ok(aboutTranslations[base].every(value => typeof value === 'string' && value.trim()), `${language}: about`);
        assert.equal(communityTranslations[base]?.length, 2, `${language}: community`);
        assert.ok(communityTranslations[base].every(value => typeof value === 'string' && value.trim()), `${language}: community`);
        assert.ok(dictionarySideAlwaysLabels[base]?.trim(), `${language}: dictionary side default`);
        assert.ok(dictionarySideLabels[base]?.trim(), `${language}: dictionary side`);
        assert.equal(dictionaryVisibilityLabels[base]?.length, 2, `${language}: dictionary visibility`);
        assert.ok(dictionaryVisibilityLabels[base].every(value => typeof value === 'string' && value.trim()), `${language}: dictionary visibility`);
        for (const [name, entries, count] of [['dictionary', dictionaryMessages[base], 8], ['dictionary controls', dictionaryExtraControls[base], 6]]) {
            assert.equal(entries?.length, count, `${language}: ${name}`);
            assert.ok(entries.every(value => typeof value === 'string' && value.trim()), `${language}: ${name}`);
        }
    }
    const source = readFileSync(new URL('../src/fullscreen-controller.js', import.meta.url), 'utf8');
    for (const match of source.matchAll(/imageMessage\('([^']+)'\)/g)) assert.ok(fileMessageKeys.includes(match[1]), match[1]);
});

test('settings use neutral translations', () => {
    for (const [locale, listen] of Object.entries({ ko: '듣기', ru: 'Прослушать', hi: 'सुनें', uk: 'Прослухати' })) {
        assert.equal(fileMessage(locale, 'Listen'), listen);
    }
    for (const [locale, add] of Object.entries({ ar: 'إضافة', ko: '추가', ru: 'Добавить', hi: 'जोड़ें' })) {
        assert.equal(translationLibrary.languageNames[locale].settingsBlacklistAdd, add);
    }
    assert.equal(translationLibrary.languageNames.hi.settingsBlacklistLabel, 'अवरुद्ध साइटें');
});


test('dictionary, privacy and service labels cover every interface language', () => {
    const categories = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'article', 'determiner', 'proper noun', 'numeral'];
    for (const language of translationLibrary.supportedUiLanguages) {
        checkKeys(dictionaryPanelSizes[localeKey(language)], dictionaryPanelSizes.en, language + '.panelSizes');
        checkKeys(privacyLabels(language), privacyLabels('en'), language + '.privacy');
        checkKeys(serviceLabels(language), serviceLabels('en'), language + '.services');
        if (language !== 'en') assert.notEqual(serviceLabels(language), serviceLabels('en'), language);
        for (const category of categories) {
            const label = grammarLabel(category, language);
            assert.equal(label.source, language, language + '.' + category);
            assert.ok(label.text.trim(), language + '.' + category);
        }
    }
});
