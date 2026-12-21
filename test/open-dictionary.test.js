import test from 'node:test';
import assert from 'node:assert/strict';
import { lookupOpenDictionary, lookupWithCaseFallback } from '../src/dictionary.js';
import { commonsAudioUrl, openTranslations, parseOpenDictionary } from '../src/open-dictionary.js';
import { createSpeechService } from '../src/speech-service.js';
import { save } from '../src/privacy.js';

const recording = 'https://upload.wikimedia.org/wikipedia/commons/transcoded/4/48/En-uk-hello.ogg/En-uk-hello.ogg.mp3';
const entry = {
    word: 'hello', etymology: 'From an earlier greeting.',
    audio: [{ mp3Url: recording, accents: ['UK'], author: 'Speaker', sourceUrl: 'https://commons.wikimedia.org/wiki/File:En-uk-hello.ogg',
        license: { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' } }],
    pronunciations: [{ ipa: '/hɛˈloʊ/', accents: ['US'] }, { ipa: '/həˈləʊ/', accents: ['UK'] }],
    partsOfSpeech: [{ partOfSpeech: 'interjection', relations: { synonyms: [{ word: 'hi' }] },
        senses: [{ definition: 'A greeting.', examples: [{ type: 'example', text: 'Hello, friends.' }] }] }]
};

test('English lookup uses Open Dictionary v3 first and matches the IPA to the recording', async () => {
    const calls = [];
    const [result] = await lookupWithCaseFallback('Hello', 'en', 'fr', String, {}, () => true, options => {
        calls.push(options.url);
        options.onload({ status: 200, responseText: JSON.stringify({ entries: [entry] }) });
    });
    assert.deepEqual(calls, ['https://api.opendictionary.dev/api/v3/entries/en/hello']);
    assert.equal(result.phonetic, '/həˈləʊ/');
    assert.equal(result.audio.url, recording);
    assert.equal(result.audio.author, 'Speaker');
    assert.equal(result.audio.license, 'CC BY 3.0');
    assert.equal(result.etymology, entry.etymology);
    assert.deepEqual(result.meanings[0].synonyms, ['hi']);
    assert.equal(result.meanings[0].definitions[0].example, 'Hello, friends.');
});

test('missing entries, untrusted audio and unrelated translations are excluded', async () => {
    assert.deepEqual(await lookupOpenDictionary('unknown', options => options.onload({ status: 404, responseText: 'Not Found' })), []);
    assert.deepEqual(parseOpenDictionary({ entries: [{}] }, 'hello'), []);
    for (const url of [recording.replace('https:', 'http:'), recording.replace('.org/', '.org.invalid/'),
        recording.replace('commons/', 'other/'), recording + '?next=elsewhere', 'data:audio/mp3,xyz']) {
        assert.equal(commonsAudioUrl(url), '');
    }
    const translations = ['fr', 'es', 'fr'].map(languageCode => ({ languageCode, translation: languageCode === 'fr' ? 'salut' : 'hola' }));
    assert.deepEqual(openTranslations({ translations }, 'fr-CA'), ['salut']);
});

test('Open Dictionary is skipped for non-English lookups and when disabled', async () => {
    const calls = [];
    const providers = Object.fromEntries(['openDictionary', 'dictionary', 'wiktApi'].map(name =>
        [name, async () => { calls.push(name); return [entry]; }]));
    await lookupWithCaseFallback('bonjour', 'fr', 'en', String, providers);
    save('openDictionary', false);
    try {
        await lookupWithCaseFallback('hello', 'en', 'fr', String, providers);
        assert.deepEqual(calls, ['wiktApi', 'dictionary']);
    } finally { save('openDictionary', true); }
});

test('recorded pronunciation falls back to synthesis on failure but not after cancellation', () => {
    const calls = [];
    const speech = createSpeechService({
        request(options) { calls.push(options); return { abort() {} }; },
        onStateChange() {}
    });
    speech.speak('hello', 'en', 'dictionary', recording);
    assert.equal(calls[0].url, recording);
    assert.equal(calls[0].anonymous, true);
    calls[0].onerror();
    assert.equal(new URL(calls[1].url).hostname, 'translate.googleapis.com');
    speech.stopSpeaking();
    speech.speak('hello', 'en', 'dictionary', recording);
    speech.stopSpeaking();
    calls[2].onerror();
    assert.equal(calls.length, 3);
});
