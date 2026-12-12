import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { translationLibrary } from '../src/locales/translation.js';
import { dictationErrorMessages, fileLocales, fileMessage, fileMessageKeys, keyboardDictationMessages } from '../src/locales/file-locales.js';
import { aboutTranslations, communityTranslations } from '../src/locales/about-locales.js';
import { dictionaryMessages, dictionaryExtraControls, dictionarySideAlwaysLabels, dictionarySideLabels, dictionaryVisibilityLabels, formatDictionaryHeading } from '../src/locales/dictionary-locales.js';

test('all supported locales provide the same interface keys', () => {
    const english = translationLibrary.languageNames.en;
    for (const language of translationLibrary.supportedUiLanguages) {
        const strings = translationLibrary.languageNames[language];
        for (const [key, value] of Object.entries(english)) {
            assert.ok(strings[key], `${language}: ${key}`);
            if (value && typeof value === 'object' && !Array.isArray(value)) {
                for (const nested of Object.keys(value)) assert.ok(strings[key][nested], `${language}: ${key}.${nested}`);
            }
        }
        assert.ok(fileMessage(language, 'Import a file'));
        assert.ok(fileMessage(language, 'Close preview'));
        assert.ok(keyboardDictationMessages[language]?.trim(), `${language}: keyboard dictation`);
        assert.ok(dictationErrorMessages[language]?.trim(), `${language}: dictation error`);
        assert.equal(fileLocales[language]?.length, fileMessageKeys.length, language);
        assert.ok(fileLocales[language].every(value => typeof value === 'string' && value.trim()), language);
        const base = language.toLowerCase().split('-')[0];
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

test('settings use neutral translations and locale-appropriate dictionary punctuation', () => {
    for (const [locale, listen] of Object.entries({ ko: '듣기', ru: 'Прослушать', hi: 'सुनें', uk: 'Прослухати' })) {
        assert.equal(fileMessage(locale, 'Listen'), listen);
    }
    for (const [locale, add] of Object.entries({ ar: 'إضافة', ko: '추가', ru: 'Добавить', hi: 'जोड़ें' })) {
        assert.equal(translationLibrary.languageNames[locale].settingsBlacklistAdd, add);
    }
    assert.equal(translationLibrary.languageNames.hi.settingsBlacklistLabel, 'अवरुद्ध साइटें');
    assert.equal(formatDictionaryHeading('Dictionnaire', 'fr'), 'Dictionnaire :');
    assert.equal(formatDictionaryHeading('Dictionary', 'en'), 'Dictionary:');
    assert.equal(formatDictionaryHeading('词典', 'zh'), '词典：');
});

