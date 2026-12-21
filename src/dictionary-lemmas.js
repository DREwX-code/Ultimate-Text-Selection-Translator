// Some dictionaries mark stress on Cyrillic vowels in the displayed headword.
// Preserve lexical accents in other scripts and letters such as ё and й.
export function lemmaTitle(value) {
    return value.replace(/([\p{Script=Cyrillic}])\u0301/gu, '$1').normalize('NFC');
}

function taggedForm(sense) {
    return Array.isArray(sense?.tags) && sense.tags.some(tag => tag === 'form of' || tag === 'form-of');
}

// FreeDictionaryAPI uses English glosses even for non-English headwords.
// A form tag can belong to a nested grammatical sense rather than its parent.
export function freeDictionaryLemma(sense) {
    const gloss = sense?.definition;
    if (typeof gloss !== 'string' || gloss.length > 300) return null;
    const tagged = taggedForm(sense) || (Array.isArray(sense.subsenses) && sense.subsenses.some(taggedForm));
    if (!tagged && !/^(?:inflection|plural|conjugation|singular) of /i.test(gloss)) return null;
    const match = /\bof\s+([\p{L}\p{M}’'-]+)(?:\s*\([^()]*\))?[:.]?$/iu.exec(gloss.trim());
    return match ? lemmaTitle(match[1]) : null;
}
