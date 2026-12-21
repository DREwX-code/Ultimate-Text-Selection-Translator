import { pagePinyin } from './mandarin.js';
import { wiktionaryEdition } from './wiktionary-sites.js';

const languages = {
    da: '{{=da=}}', sv: 'svenska', fi: 'suomi',
    cs: 'čeština', de: '{{sprache|deutsch}}', el: '{{-el-}}', es: '{{lengua|es}}',
    fr: '{{langue|fr}}', id: '{{bahasa|id}}', it: '{{-it-}}', ja: '{{l|ja}}',
    ko: '한국어', ku: '{{ziman|ku}}', ms: 'bahasamelayu', nl: '{{=nld=}}',
    pl: '{{językpolski}}', pt: '{{-pt-}}', ru: '{{-ru-}}', th: 'ภาษาไทย',
    tr: 'türkçe', vi: '{{-vi-}}', zh: '{{zh}}'
};

const parts = new Map([
    ['adj', ['adjektiivi', 'adjectif', 'adjetivo', 'adjective', 'adjektiv', 'прил', 'agg', 'adjetivo', 'adjc', 'a', 'přídavné', 'επίθετο', '형용사', 'przymiotnik', 'sıfat', '形容詞', '形容词', '形容動詞', 'rengdêr', 'adjektif', 'tính', 'คำคุณศัพท์']],
    ['noun', ['substantiivi', 'nom', 'sustantivo', 'noun', 'substantiv', 'сущ', 'sost', 'substantivo', 'noun', 'n', 'podstatné', 'ουσιαστικό', '명사', 'rzeczownik', 'isim', 'ad', '名詞', '名词', 'navdêr', 'danh', 'คำนาม']],
    ['verb', ['verbi', 'verbe', 'verbo', 'verb', 'гл', 'v', 'sloveso', 'ρήμα', '동사', 'czasownik', 'fiil', '動詞', '动词', 'lêker', 'động', 'คำกริยา']],
    ['adv', ['adverbi', 'adverbe', 'adverbio', 'adverb', 'нареч', 'avv', 'advérbio', 'příslovce', 'επίρρημα', '부사', 'przysłówek', 'zarf', '副詞', '副词', 'hoker']],
    ['pron', ['pronom', 'pronombre', 'pronoun', 'pronomen', 'мест', 'pron']],
    ['prep', ['préposition', 'preposición', 'preposition', 'präposition', 'предл', 'prep']],
    ['conj', ['conjonction', 'conjunción', 'conjunction', 'konjunktion', 'союз', 'cong']],
    ['intj', ['interjection', 'interjección', 'interjektion', 'межд', 'inter']]
].flatMap(([code, names]) => [code, ...names].map(name => [name, code])));

function partCode(name) {
    return parts.get(String(name).trim().toLowerCase());
}

function collect(group, key, values) {
    for (const value of values) {
        const word = value.trim().normalize('NFC');
        if (/^[\p{L}\p{M}][\p{L}\p{M} ’'‐-]{0,79}$/u.test(word)) group[key].add(word);
    }
}

function collectList(group, line, section, language) {
    const links = line.matchAll(/\[\[([^|#\]:\[]+)(?:[#|][^\]]*)?\]\]/g);
    collect(group, section, Array.from(links, link => link[1]));
    for (const match of line.matchAll(/\{\{(?:l|link|m|lien)\|([^{}]+)\}\}/gi)) {
        const [first, second] = match[1].split('|').map(value => value.trim());
        if (first === language && second) collect(group, section, [second]);
        else if (second === language) collect(group, section, [first]);
    }
}

function collectLine(group, line, section, edition, language) {
    if (section && /^[*#:]/.test(line)) collectList(group, line, section, language);
    for (const match of line.matchAll(/\{\{(sinónimos?|antónimos?|syn|ant|synonyms?|antonyms?)\s*\|([^{}]+)\}\}/gi)) {
        const values = match[2].split('|');
        const spanish = match[1].toLowerCase().includes('ó');
        if (spanish ? edition !== 'es' : values.shift().trim() !== language) continue;
        collect(group, /^s/i.test(match[1]) ? 'synonyms' : 'antonyms', values);
    }
}

function languageHeading(edition, title, language) {
    const compact = title.replace(/\s/g, '').toLowerCase();
    if (edition === 'zh') return ['漢語', '汉语', languages.zh].includes(compact);
    if (edition === 'de' || edition === 'pl') return compact.includes(languages[edition]);
    if (Object.hasOwn(languages, edition)) return compact === languages[edition];
    if (compact === '{{-' + language + '-}}' || compact === '{{l|' + language + '}}') return true;
    try {
        const name = new Intl.DisplayNames([edition], { type: 'language' }).of(language);
        return compact === name.replace(/\s/g, '').toLowerCase();
    } catch { return language === 'en' && title === 'English'; }
}

const sectionNames = new Map([
    ['synonyms', ['synonyymit', 'synonymer', 'synonymes', 'synonyms', 'синонимы', 'synonyme', '-sin-', '-syn-', 'synonyma', 'συνώνυμα',
        '-sinonim-', 'sinonim', 'sinônimo', 'sinônimos', 'sinónimos', 'synonimy', '유의어', '동의어', '類義語', '同義語',
        '近義詞', '同義詞', '近义词', 'eş anlamlılar', 'eş anlamlı sözcükler', 'hevmaneyên', 'đồng nghĩa', 'คำพ้องความ']],
    ['antonyms', ['vastakohta', 'vastakohdat', 'antonymer', 'antonymes', 'antonyms', 'антонимы', 'gegenwörter', '-ant-', 'antonyma', 'αντώνυμα',
        '-antonim-', 'antonim', 'antônimo', 'antônimos', 'antónimos', 'antonimy', '반의어', '対義語', '反意語',
        '反義詞', '反义词', 'zıt anlamlılar', 'karşıt anlamlılar', 'dijmane', 'trái nghĩa', 'คำตรงข้าม']]
].flatMap(([key, names]) => names.map(name => [name, key])));

function relationSection(title) {
    const name = title.toLowerCase().replace(/^\{\{(?:s\|)?/, '').replace(/}}$/, '').trim();
    return sectionNames.get(name);
}

function headingPart(title) {
    const name = title.toLowerCase().replace(/^-/, '').replace(/^\{\{(?:(?:s|wortart)\||-)?/, '');
    if (name.startsWith('kata ')) return ({ sifat: 'adj', kerja: 'verb', nama: 'noun' })[name.slice(5)];
    return partCode(name.split(/[ |}-]/)[0]);
}

function readHeading(state, title, depth) {
    state.section = null;
    if (depth === state.languageDepth) {
        state.active = languageHeading(state.edition, title, state.language);
        state.group = null;
        return;
    }
    if (!state.active) return;
    state.section = relationSection(title);
    if (state.section) return;
    const part = headingPart(title);
    if (part) {
        state.group = { part, synonyms: new Set(), antonyms: new Set() };
        state.groups.push(state.group);
        state.depth = depth;
    } else if (depth <= state.depth) state.group = null;
}

// Editions use different heading levels and sometimes standalone templates.
function templateHeading(line, edition) {
    if (edition === 'ru') return /^\{\{(сущ|гл|прил|нареч|мест|предл|союз|межд)\s+ru\b/i.exec(line)?.[1];
    if (['it', 'id', 'nl', 'da'].includes(edition)) return /^\{\{(-[a-z]+-)[|}]/i.exec(line)?.[1];
    if (edition === 'pl') return /^''([\p{L}]+)/u.exec(line)?.[1] || /^\{\{([^|{}]+)\}\}$/.exec(line)?.[1];
    if (edition === 'de') return /^\{\{([^|{}]+)\}\}$/.exec(line)?.[1];
}

function parseContent(state, line) {
    const template = templateHeading(line, state.edition);
    if (template) {
        if (template === '-pron-') state.section = null;
        else if (headingPart(template)) readHeading(state, template, state.languageDepth + 1);
        else state.section = relationSection(template);
        return;
    }
    if (!state.group) return;
    const inline = state.edition === 'ko' && /^\*\s*(유의어|동의어|반의어)\s*:/.exec(line);
    const swedish = state.edition === 'sv' && /^:\s*\{\{(synonymer|antonymer)\|/.exec(line);
    const label = inline || swedish;
    const section = label ? relationSection(label[1]) : state.section;
    collectLine(state.group, line, section, state.edition, state.language);
}

// Only explicit lexical relations count. Translations and alternative spellings do not.
export function parseRelations(text, edition, language) {
    const languageDepth = ['ru', 'pt'].includes(edition) ? 1 : 2;
    const state = { edition, language, groups: [], languageDepth };
    for (const raw of text.split(/\r?\n/)) {
        const line = raw.trim();
        const heading = /^(={1,6})([^=].*?)\1$/.exec(line);
        if (heading) readHeading(state, heading[2].trim(), heading[1].length);
        else if (['nl', 'da'].includes(edition) && /^\{\{=[a-z]+=\}\}$/.test(line)) readHeading(state, line, 2);
        else if (state.active) parseContent(state, line);
    }
    return state.groups;
}

function fetchPage(word, language, request, edition) {
    const url = 'https://' + edition + '.wiktionary.org/w/index.php?title=' + encodeURIComponent(word) + '&action=raw';
    return new Promise(resolve => {
        const skip = () => resolve(null);
        request({ url, method: 'GET', anonymous: true, timeout: 3500,
            onload({ status, responseText }) {
                if (status === 404) return resolve({ edition, groups: [] });
                if (status !== 200 || typeof responseText !== 'string' || responseText.length > 500000) return skip();
                if (edition === 'zh') {
                    const redirect = /^\s*#(?:redirect|重定向|重新導向)\s*\[\[(\p{Script=Han}{1,80})\]\]/iu.exec(responseText)?.[1];
                    if (redirect) return resolve({ edition, redirect, groups: [] });
                }
                const pinyin = edition === 'zh' ? pagePinyin(responseText) : '';
                resolve({ edition, pinyin, groups: parseRelations(responseText, edition, language) });
            },
            onabort: skip, onerror: skip, ontimeout: skip
        });
    }).catch(() => null);
}

// Follow at most one local Chinese title, never a URL supplied by the page.
export async function fetchRelations(word, language, request) {
    const edition = wiktionaryEdition(language);
    const page = await fetchPage(word, language, request, edition);
    if (page?.redirect && page.redirect !== word) return fetchPage(page.redirect, language, request, edition);
    if (page && edition !== 'en' && !Object.hasOwn(languages, edition) && !page.groups.length) {
        return fetchPage(word, language, request, 'en');
    }
    return page;
}

function mergeWords(existing, words) {
    return [...new Set([...(existing || []), ...words])];
}

export function applyRelations(entry, data, counts = new Map()) {
    if (!data) return entry;
    const meanings = entry.meanings.map(meaning => {
        const part = partCode(meaning.partOfSpeech);
        const index = counts.get(part) || 0;
        counts.set(part, index + 1);
        const group = data.groups.filter(item => item.part === part)[index];
        if (!group || !(group.synonyms.size || group.antonyms.size)) return meaning;
        return { ...meaning, synonyms: mergeWords(meaning.synonyms, group.synonyms), antonyms: mergeWords(meaning.antonyms, group.antonyms) };
    });
    if (meanings.every((item, index) => item === entry.meanings[index])) return entry;
    return { ...entry, meanings, relationEdition: data.edition };
}
