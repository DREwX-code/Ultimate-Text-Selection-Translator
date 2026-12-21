function cleanPinyin(value) {
    if (typeof value !== 'string') return '';
    const pinyin = value.replace(/\s*\([^()]*\)\s*$/, '').trim().normalize('NFC');
    return /^[\p{Script=Latin}\p{M}][\p{Script=Latin}\p{M} '’·-]{0,159}$/u.test(pinyin) ? pinyin : '';
}

// Some editions (including French) identify Mandarin pinyin only by the transcription system.
function unqualifiedPinyin(records) {
    for (const record of records) {
        if (!Array.isArray(record?.sounds)) continue;
        for (const sound of record.sounds) {
            if (sound?.tags?.length !== 1 || sound.tags[0] !== 'Pinyin') continue;
            const pinyin = cleanPinyin(sound.zh_pron);
            if (pinyin) return { pinyin };
        }
    }
    return null;
}

// Keep the source's reading order. A character can have several unrelated readings.
export function mandarinReading(records, ipa = '') {
    if (!Array.isArray(records)) return null;
    for (const record of records) {
        if (!Array.isArray(record?.sounds)) continue;
        const sounds = record.sounds.filter(sound => Array.isArray(sound?.tags) && sound.tags.includes('Mandarin'));
        const phonetic = sounds.find(sound => typeof sound.ipa === 'string' && sound.ipa && (!ipa || sound.ipa === ipa))?.ipa;
        if (ipa && !phonetic) continue;
        for (const sound of sounds) {
            if (!sound.tags.includes('Pinyin')) continue;
            const pinyin = cleanPinyin(sound.zh_pron);
            if (pinyin) return { pinyin, phonetic };
        }
    }
    return ipa ? null : unqualifiedPinyin(records);
}

// Read only Mandarin (m), not the Cantonese or historical transcriptions.
export function pagePinyin(text) {
    const section = text.split(/^==(?!=)/m).find(value => /^\s*(?:漢語|汉语|\{\{zh\}\})\s*==/.test(value));
    const pronunciation = section?.match(/\{\{zh-pron\s*\|([^{}]*)\}\}/)?.[1];
    return cleanPinyin(pronunciation?.match(/(?:^|\|)\s*m\s*=\s*([^|\n]+)/)?.[1]);
}
