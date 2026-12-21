// Public Wiktionaries from https://meta.wikimedia.org/w/api.php?action=sitematrix
// Keep host selection local and independent of the editions indexed by WiktAPI.
const sites = new Set(`
af am an ang ar ast ay az bcl be bew bg bjn blk bn br btm ca chr ckb co cs csb cy da de diq dv el en
eo es et eu fa fi fj fo fr fy ga gd gl gn gom gor gu guw gv ha he hi hif hr hsb hu hy ia id ie ig io
is it iu ja jbo jv ka kaa kbd kcg kk kl km kn ko ks ku kw ky la lb li lmo ln lo lt lv mad mg mi min
mk ml mn mni mnw mr ms mt my na nah nds ne nia nl nn no oc om or pa pl pnb ps pt qu ro roa-rup ru rw
sa sat scn sd sg sh shn shy si simple sk skr sl sm so sq sr ss st su sv sw ta tcy te tg th ti tk tl
tn tpi tr ts tt ug uk ur uz vec vi vo wa wo yi yue zgh zh zh-min-nan zu
`.trim().split(/\s+/));

const aliases = new Map([['iw', 'he'], ['jw', 'jv'], ['nb', 'no'], ['fil', 'tl'], ['nan', 'zh-min-nan']]);

export function wiktionaryEdition(language) {
    const tag = String(language || '').toLowerCase().replaceAll('_', '-');
    if (sites.has(tag)) return tag;
    if (!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(tag)) return 'en';
    const base = tag.split('-')[0];
    return aliases.get(base) || (sites.has(base) ? base : 'en');
}
