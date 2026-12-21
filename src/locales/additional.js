import be from './additional/be.js';
import bg from './additional/bg.js';
import ckb from './additional/ckb.js';
import cs from './additional/cs.js';
import da from './additional/da.js';
import el from './additional/el.js';
import eo from './additional/eo.js';
import fi from './additional/fi.js';
import fil from './additional/fil.js';
import hr from './additional/hr.js';
import hu from './additional/hu.js';
import ka from './additional/ka.js';
import mr from './additional/mr.js';
import nb from './additional/nb.js';
import ne from './additional/ne.js';
import ro from './additional/ro.js';
import sk from './additional/sk.js';
import sr from './additional/sr.js';
import sv from './additional/sv.js';
import th from './additional/th.js';
import ug from './additional/ug.js';
import zhTW from './additional/zh-TW.js';

export const additional = {
    be, bg, ckb, cs, da, el, eo, fi, fil, hr, hu, ka, mr, nb, ne, ro, sk, sr, sv, th, ug, 'zh-TW': zhTW
};
export const regional = { 'fr-CA': 'fr', 'es-419': 'es', 'pt-BR': 'pt' };

export function extendLabels(table, key) {
    for (const [code, data] of Object.entries(additional)) table[code] = data[key];
}

export function localeKey(code = 'en') {
    return code.toLowerCase() === 'zh-tw' ? 'zh-TW' : code.toLowerCase().split('-')[0];
}
