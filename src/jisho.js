const strings = values => Array.isArray(values) ? values.filter(value => typeof value === 'string' && value.trim()) : [];

function summarizeSenses(senses) {
    const groups = new Map();
    for (const sense of senses) {
        const definition = strings(sense?.english_definitions).join(', ');
        if (!definition) continue;
        const tag = strings(sense.parts_of_speech)[0] || '';
        const partOfSpeech = tag.match(/\b(verb|adjective|adverb|noun|pronoun|conjunction|interjection)\b/i)?.[0].toLowerCase() || tag;
        if (!groups.has(partOfSpeech)) groups.set(partOfSpeech, { partOfSpeech, definitions: [] });
        groups.get(partOfSpeech).definitions.push({ definition, antonyms: strings(sense.antonyms) });
    }
    return [...groups.values()];
}

function matchEntry(item, word) {
    if (!Array.isArray(item?.japanese) || !Array.isArray(item.senses)) return null;
    const forms = item.japanese.filter(form => typeof form?.word === 'string' || typeof form?.reading === 'string');
    const exact = forms.find(form => form.word === word || form.reading === word);
    const form = exact || forms[0];
    if (!form) return null;
    const headword = strings([form.word, form.reading])[0];
    const meanings = summarizeSenses(item.senses);
    if (!meanings.length || !headword) return null;
    return {
        word: headword, source: 'jisho', sourceLanguage: 'ja', definitionLanguage: 'en', meanings,
        phonetic: form.reading !== headword ? strings([form.reading])[0] : '',
        jlpt: strings(item.jlpt).find(tag => /^jlpt-n[1-5]$/i.test(tag))?.toUpperCase().replace('-', ' '),
        dictionaries: ['jmdict', 'jmnedict'].filter(key => item.attribution?.[key] === true)
    };
}

export function parseJisho(data, word) {
    if (!data) return [];
    if (data.meta?.status !== 200 || !Array.isArray(data.data)) throw new Error('Invalid Jisho response');
    const entries = data.data.map(item => matchEntry(item, word)).filter(Boolean);
    const exact = entries.filter(entry => entry.word === word || entry.phonetic === word);
    // Keep Jisho's first lemma for conjugated forms, but ignore longer prefix suggestions.
    if (exact.length) return exact.slice(0, 3);
    return entries.slice(0, 1).filter(entry => !entry.word.startsWith(word) && !entry.phonetic?.startsWith(word));
}
