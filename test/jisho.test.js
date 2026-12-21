import test from 'node:test';
import assert from 'node:assert/strict';
import { wordRangeAtOffset } from '../src/dictionary-selection.js';
import { lookupJisho, lookupWithCaseFallback } from '../src/dictionary.js';
import { parseJisho } from '../src/jisho.js';
import { save } from '../src/privacy.js';

const verb = {
    japanese: [{ word: '食べる', reading: 'たべる' }], jlpt: ['jlpt-n5'],
    senses: [{ parts_of_speech: ['Ichidan verb'], english_definitions: ['to eat'] }],
    attribution: { jmdict: true }
};
const payload = { meta: { status: 200 }, data: [verb, { ...verb, japanese: [{ word: '食べるラー油' }] }] };

test('Jisho encodes the Japanese term and keeps the reading, grammar, level and credits', async () => {
    const [result] = await lookupJisho('食べる', options => {
        assert.equal(options.url, 'https://jisho.org/api/v1/search/words?keyword=' + encodeURIComponent('食べる'));
        assert.equal(options.anonymous, true);
        options.onload({ status: 200, responseText: JSON.stringify(payload) });
    });
    assert.equal(result.sourceLanguage, 'ja');
    assert.equal(result.definitionLanguage, 'en');
    assert.equal(result.phonetic, 'たべる');
    assert.equal(result.jlpt, 'JLPT N5');
    assert.equal(result.meanings[0].partOfSpeech, 'verb');
    assert.equal(result.meanings[0].definitions[0].definition, 'to eat');
    assert.deepEqual(result.dictionaries, ['jmdict']);
});

test('Jisho distinguishes readings and inflections from unrelated prefix suggestions', () => {
    assert.equal(parseJisho(payload, '食べる').length, 1);
    assert.equal(parseJisho(payload, 'たべる')[0].word, '食べる');
    assert.equal(parseJisho(payload, '食べました')[0].word, '食べる');
    assert.deepEqual(parseJisho(payload, '食'), []);
    assert.deepEqual(parseJisho({ meta: { status: 200 }, data: [] }, '猫'), []);
    assert.throws(() => parseJisho({ meta: { status: 500 } }, '猫'), /Invalid Jisho/);
});

test('Japanese lookups prefer Jisho and respect the source switch', async () => {
    const providers = { jisho: async () => [verb], wiktApi: async () => [{ source: 'fallback' }] };
    const run = lang => lookupWithCaseFallback('食べる', lang, 'fr', String, providers);
    assert.deepEqual(await run('ja'), [verb]);
    assert.deepEqual(await run('auto'), [verb]);
    assert.deepEqual(await run('zh-CN'), [{ source: 'fallback' }]);
    save('jisho', false);
    try { assert.deepEqual(await run('ja'), [{ source: 'fallback' }]); }
    finally { save('jisho', true); }
});

test('Japanese clicks and highlights share word boundaries in unspaced text', () => {
    const text = '私は寿司を食べる。';
    assert.deepEqual(wordRangeAtOffset(text, 3, 'ja'), { word: '寿司', start: 2, end: 4 });
    assert.equal(wordRangeAtOffset(text, 3, 'auto')?.word, '寿司');
    assert.equal(wordRangeAtOffset(text, 6, 'ja-JP')?.word, '食べる');
    assert.equal(wordRangeAtOffset(text, 8, 'ja')?.word, undefined);
});
