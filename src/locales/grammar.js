import { additional, localeKey } from './additional.js';
const categories = ['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'article', 'determiner', 'proper noun', 'numeral'];
const aliases = new Map(Object.entries({
    adj: 'adjective', adv: 'adverb', pron: 'pronoun', prep: 'preposition', conj: 'conjunction',
    intj: 'interjection', interj: 'interjection', det: 'determiner', name: 'proper noun', propn: 'proper noun', num: 'numeral'
}));

const labels = new Map(Object.entries({
    en: categories,
    fr: ['nom', 'verbe', 'adjectif', 'adverbe', 'pronom', 'préposition', 'conjonction', 'interjection', 'article', 'déterminant', 'nom propre', 'numéral'],
    es: ['sustantivo', 'verbo', 'adjetivo', 'adverbio', 'pronombre', 'preposición', 'conjunción', 'interjección', 'artículo', 'determinante', 'nombre propio', 'numeral'],
    de: ['Substantiv', 'Verb', 'Adjektiv', 'Adverb', 'Pronomen', 'Präposition', 'Konjunktion', 'Interjektion', 'Artikel', 'Determinativ', 'Eigenname', 'Zahlwort'],
    it: ['sostantivo', 'verbo', 'aggettivo', 'avverbio', 'pronome', 'preposizione', 'congiunzione', 'interiezione', 'articolo', 'determinante', 'nome proprio', 'numerale'],
    pt: ['substantivo', 'verbo', 'adjetivo', 'advérbio', 'pronome', 'preposição', 'conjunção', 'interjeição', 'artigo', 'determinante', 'nome próprio', 'numeral'],
    nl: ['zelfstandig naamwoord', 'werkwoord', 'bijvoeglijk naamwoord', 'bijwoord', 'voornaamwoord', 'voorzetsel', 'voegwoord', 'tussenwerpsel', 'lidwoord', 'determinator', 'eigennaam', 'telwoord'],
    ru: ['существительное', 'глагол', 'прилагательное', 'наречие', 'местоимение', 'предлог', 'союз', 'междометие', 'артикль', 'определитель', 'имя собственное', 'числительное'],
    uk: ['іменник', 'дієслово', 'прикметник', 'прислівник', 'займенник', 'прийменник', 'сполучник', 'вигук', 'артикль', 'детермінатив', 'власна назва', 'числівник'],
    pl: ['rzeczownik', 'czasownik', 'przymiotnik', 'przysłówek', 'zaimek', 'przyimek', 'spójnik', 'wykrzyknik', 'rodzajnik', 'określnik', 'nazwa własna', 'liczebnik'],
    zh: ['名词', '动词', '形容词', '副词', '代词', '介词', '连词', '感叹词', '冠词', '限定词', '专有名词', '数词'],
    ja: ['名詞', '動詞', '形容詞', '副詞', '代名詞', '前置詞', '接続詞', '感動詞', '冠詞', '限定詞', '固有名詞', '数詞'],
    ko: ['명사', '동사', '형용사', '부사', '대명사', '전치사', '접속사', '감탄사', '관사', '한정사', '고유 명사', '수사'],
    ar: ['اسم', 'فعل', 'صفة', 'ظرف', 'ضمير', 'حرف جر', 'حرف عطف', 'كلمة تعجب', 'أداة تعريف أو تنكير', 'محدد', 'اسم علم', 'عدد'],
    he: ['שם עצם', 'פועל', 'שם תואר', 'תואר הפועל', 'כינוי גוף', 'מילת יחס', 'מילת חיבור', 'מילת קריאה', 'תווית', 'מגדיר', 'שם פרטי', 'שם מספר'],
    hi: ['संज्ञा', 'क्रिया', 'विशेषण', 'क्रिया विशेषण', 'सर्वनाम', 'पूर्वसर्ग', 'समुच्चयबोधक', 'विस्मयादिबोधक', 'उपपद', 'निर्धारक', 'व्यक्तिवाचक संज्ञा', 'संख्यावाचक शब्द'],
    tr: ['isim', 'fiil', 'sıfat', 'zarf', 'zamir', 'edat', 'bağlaç', 'ünlem', 'tanımlık', 'belirleyici', 'özel isim', 'sayı sözcüğü'],
    id: ['nomina', 'verba', 'adjektiva', 'adverbia', 'pronomina', 'preposisi', 'konjungsi', 'interjeksi', 'artikula', 'penentu', 'nama diri', 'numeralia'],
    vi: ['danh từ', 'động từ', 'tính từ', 'trạng từ', 'đại từ', 'giới từ', 'liên từ', 'thán từ', 'mạo từ', 'từ hạn định', 'danh từ riêng', 'số từ']
}));

for (const [code, data] of Object.entries(additional)) labels.set(code, data.grammar);
labels.set('no', labels.get('nb'));
labels.set('tl', labels.get('fil'));

export function grammarLabel(raw, target) {
    const key = String(raw).trim().toLowerCase().replace(/\.$/, '');
    const canonical = aliases.get(key) || key;
    const index = categories.indexOf(canonical);
    const local = labels.get(localeKey(target))?.[index];
    return { text: local || (index >= 0 ? canonical : raw), source: local ? target : index >= 0 ? 'en' : 'auto' };
}
