import { mandarinReading } from './mandarin.js';

// Language editions from /v1/editions. "simple" is Simple English, not a language code.
export const WIKTAPI_EDITIONS = new Set(['cs', 'de', 'el', 'en', 'es', 'fr', 'id', 'it', 'ja', 'ko', 'ku', 'ms', 'nl', 'pl', 'pt', 'ru', 'th', 'tr', 'vi', 'zh']);

export function wiktEditions(source, target) {
    const native = source.toLowerCase().split('-')[0];
    const display = target.toLowerCase().split('-')[0];
    const editions = [native, display].filter(code => WIKTAPI_EDITIONS.has(code));
    return editions.length ? [...new Set(editions)] : ['en'];
}

function definitions(entry) {
    return entry.meanings.flatMap(meaning => meaning.definitions);
}

function richness(entry) {
    return definitions(entry).reduce((score, item) => {
        if (item.isInflection) return score;
        return score + 2 + Number(Boolean(item.example)) + Number(item.definition.length > 35);
    }, 0);
}

export function combineEditions(native, localized, translate) {
    if (!localized || native.definitionLanguage === localized.definitionLanguage) return native;
    const preferLocal = !translate || richness(localized) > richness(native);
    const [main, other] = preferLocal ? [localized, native] : [native, localized];
    const known = new Set(definitions(main).map(item => item.definition));
    const meanings = other.meanings.map(meaning => ({
        ...meaning,
        definitions: meaning.definitions.filter(item => item.example || !known.has(item.definition))
    })).filter(meaning => meaning.definitions.length);
    return {
        ...main,
        phonetic: native.phonetic || localized.phonetic,
        pinyin: native.pinyin || localized.pinyin,
        alternate: meanings.length ? { ...other, meanings } : null
    };
}

export function addWiktDetails(entry, full) {
    const records = Array.isArray(full?.entries) ? full.entries : [];
    const sounds = records.flatMap(record => record?.sounds || []);
    entry.phonetic = sounds.find(sound => typeof sound?.ipa === 'string' && sound.ipa.trim())?.ipa;
    if (entry.sourceLanguage === 'zh') {
        const reading = mandarinReading(records);
        if (reading) Object.assign(entry, reading);
    }
    const senses = records.flatMap(record => record?.senses || []).filter(sense => Array.isArray(sense?.tags) && sense.tags.includes('form-of'));
    for (const item of definitions(entry).filter(definition => definition.isInflection)) {
        const match = senses.find(sense => Array.isArray(sense.glosses) && sense.glosses.join('; ') === item.definition) || (senses.length === 1 ? senses[0] : null);
        const lemma = match?.form_of?.[0]?.word;
        if (typeof lemma === 'string' && lemma.toLowerCase() !== entry.word.toLowerCase()) item.lemma = lemma;
    }
}
