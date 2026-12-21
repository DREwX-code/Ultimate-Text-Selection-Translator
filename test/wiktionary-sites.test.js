import test from 'node:test';
import assert from 'node:assert/strict';
import { wiktionaryEdition } from '../src/wiktionary-sites.js';
import { wiktEditions } from '../src/wikt-editions.js';
import { fetchRelations } from '../src/wikt-relations.js';

test('Wiktionary chooses a public edition independently of the WiktAPI index', () => {
    assert.deepEqual(wiktEditions('sv', 'fr'), ['fr']);
    assert.equal(wiktionaryEdition('sv-SE'), 'sv');
    assert.equal(wiktionaryEdition('zh-TW'), 'zh');
    assert.equal(wiktionaryEdition('nb'), 'no');
    assert.equal(wiktionaryEdition('jw'), 'jv');
    for (const code of ['auto', 'unknown', 'en.example.org', 'fr/path', 'ar@host', 'zz', null]) {
        assert.equal(wiktionaryEdition(code), 'en');
    }
});

test('native pages supply relations beyond the WiktAPI index', async () => {
    for (const [language, word, raw, expected] of [
        ['sv', 'snabb', '==Svenska==\n===Adjektiv===\n:{{synonymer|[[kvick]]}}', 'kvick'],
        ['fi', 'nopea', '==Suomi==\n===Adjektiivi===\n=====Synonyymit=====\n* [[nopsa]]', 'nopsa'],
        ['da', 'hurtig', '{{=da=}}\n{{-adj-|da}}\n{{-syn-}}\n* [[kvik]]', 'kvik']
    ]) {
        const hosts = [];
        const page = await fetchRelations(word, language, options => {
            hosts.push(new URL(options.url).hostname);
            options.onload({ status: 200, responseText: raw });
        });
        assert.deepEqual(hosts, [language + '.wiktionary.org']);
        assert.deepEqual([...page.groups[0].synonyms], [expected]);
    }
});

test('an unrecognized native layout falls back to the requested language on English Wiktionary', async () => {
    const hosts = [];
    const page = await fetchRelations('casa', 'ro', options => {
        hosts.push(new URL(options.url).hostname);
        const text = '==Romanian==\n===Noun===\n#: {{syn|ro|locuință}}\n==Italian==\n===Noun===\n#: {{syn|it|dimora}}';
        options.onload({ status: 200, responseText: hosts.length === 1 ? '' : text });
    });
    assert.deepEqual(hosts, ['ro.wiktionary.org', 'en.wiktionary.org']);
    assert.deepEqual([...page.groups[0].synonyms], ['locuință']);
});
