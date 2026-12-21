const base = 'https://api.opendictionary.dev/api/v3';
const list = value => Array.isArray(value) ? value : [];
const text = value => typeof value === 'string' ? value.trim() : '';

function allowedLink(value, origin, prefix) {
    try {
        const url = new URL(value);
        if (url.origin === origin && !url.username && !url.password && url.pathname.startsWith(prefix)) return url.href;
    } catch { /* Missing or malformed optional metadata. */ }
    return '';
}

export function commonsAudioUrl(value) {
    const url = allowedLink(value, 'https://upload.wikimedia.org', '/wikipedia/commons/');
    return /\.(?:mp3|ogg|oga|wav)$/i.test(url) ? url : '';
}

function recording(clips) {
    for (const clip of list(clips)) {
        const url = commonsAudioUrl(clip?.mp3Url) || commonsAudioUrl(clip?.oggUrl);
        const source = allowedLink(clip?.sourceUrl, 'https://commons.wikimedia.org', '/wiki/File:');
        if (!url || !source) continue;
        return {
            url, source, author: text(clip.author), file: text(clip.file),
            accent: text(clip.accents?.[0]), license: text(clip.license?.name),
            licenseUrl: allowedLink(clip.license?.url, 'https://creativecommons.org', '/')
        };
    }
}

function related(item, key) {
    return list(item.relations?.[key]).map(term => text(term?.word)).filter(Boolean).slice(0, 8);
}

function meaning(part) {
    const definitions = list(part.senses).filter(sense => text(sense?.definition)).slice(0, 3).map(sense => {
        const examples = list(sense.examples).filter(example => text(example?.text));
        const example = examples.find(item => item.type === 'example') || examples[0];
        return {
            definition: sense.definition, example: text(example?.text), exampleReference: text(example?.reference),
            synonyms: related(sense, 'synonyms'), antonyms: related(sense, 'antonyms')
        };
    });
    return { partOfSpeech: text(part.partOfSpeech), definitions, synonyms: related(part, 'synonyms'), antonyms: related(part, 'antonyms') };
}

export function parseOpenDictionary(data, word) {
    return list(data?.entries).filter(Boolean).map(entry => {
        const audio = recording(entry.audio);
        const pronunciations = list(entry.pronunciations).filter(item => text(item?.ipa));
        const match = pronunciations.find(item => audio?.accent && list(item.accents).includes(audio.accent));
        return {
            word: text(entry.word) || word, source: 'openDictionary', sourceLanguage: 'en', definitionLanguage: 'en',
            phonetic: (match || pronunciations[0])?.ipa, audio, etymology: text(entry.etymology),
            meanings: list(entry.partsOfSpeech).filter(Boolean).map(meaning).filter(item => item.definitions.length).slice(0, 4)
        };
    }).filter(entry => entry.meanings.length).slice(0, 3);
}

export function openDictionaryEndpoint(word, translations = false) {
    return base + (translations ? '/translations/en/' : '/entries/en/') + encodeURIComponent(word.toLowerCase());
}

export function openTranslations(data, target) {
    const language = target.split('-')[0].toLowerCase();
    const code = ({ tl: 'fil', no: 'nb' })[language] || language;
    const matches = list(data?.translations).filter(item => [code, language].includes(item?.languageCode));
    return [...new Set(matches.map(item => text(item.translation)).filter(Boolean))].slice(0, 12);
}
