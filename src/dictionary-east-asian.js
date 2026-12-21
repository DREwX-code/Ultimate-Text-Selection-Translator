import { isDictionaryWord } from './dictionary-selection.js';

// A regional translation code must not become a Wiktionary subdomain.
export function dictionaryLanguage(source, word) {
    const code = String(source || 'auto').toLowerCase().split(/[-_]/)[0];
    if (code !== 'auto') return code;
    if (/[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word)) return 'ja';
    return /^\p{Script=Han}+$/u.test(word) ? 'zh' : 'auto';
}

export async function traditionalTitle(word, getJson) {
    if (!isDictionaryWord(word) || !/^\p{Script=Han}+$/u.test(word)) return null;
    const url = 'https://zh.wiktionary.org/w/api.php?action=parse&format=json&formatversion=2&contentmodel=wikitext&prop=text&variant=zh-hant&text=';
    const data = await getJson(url + encodeURIComponent(word));
    // Accept only the converted title, never render the returned markup.
    const html = data?.parse?.text;
    const title = typeof html === 'string' && /<p>\s*(\p{Script=Han}{1,80})\s*<\/p>/u.exec(html)?.[1];
    return title && title !== word && isDictionaryWord(title) ? title : null;
}

export function dictionaryExample(sense, spelling) {
    const examples = Array.isArray(sense.examples) ? sense.examples : [];
    const example = examples.find(item => spelling && typeof item?.text === 'string' && item.text.includes(spelling)) || examples[0];
    return {
        example: example?.text || '',
        exampleOffsets: example?.bold_text_offsets || [],
        exampleReference: typeof example?.ref === 'string' ? example.ref : ''
    };
}

// Keep the example with its own sense rather than guessing which Jisho gloss it matches.
export function japaneseExample(entries) {
    for (const entry of entries) {
        for (const meaning of entry.meanings) {
            const definition = meaning.definitions.find(item => /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(item.example));
            if (definition) return { ...entry, meanings: [{ ...meaning, definitions: [definition] }] };
        }
    }
    return null;
}
