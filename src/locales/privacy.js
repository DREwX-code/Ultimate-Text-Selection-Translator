import { additional, localeKey } from './additional.js';
const translations = {
    en: 'Privacy|Block online translation and dictionary lookups|Dictionary lookup|Single click|Double click|Text selection|Off|Cache duration|Clear cache|Cache cleared|Translation engine|Online translation disabled',
    fr: 'Confidentialité|Bloquer la traduction et le dictionnaire en ligne|Recherche dans le dictionnaire|Clic simple|Double-clic|Sélection de texte|Désactivé|Durée du cache|Vider le cache|Cache vidé|Moteur de traduction|Traduction en ligne désactivée',
    es: 'Privacidad|Bloquear la traducción y el diccionario en línea|Consulta del diccionario|Un clic|Doble clic|Selección de texto|Desactivado|Duración de la caché|Vaciar caché|Caché vaciada|Motor de traducción|Traducción en línea desactivada',
    de: 'Datenschutz|Online-Übersetzung und Wörterbuchabfragen blockieren|Wörterbuchsuche|Einfachklick|Doppelklick|Textauswahl|Aus|Cache-Dauer|Cache leeren|Cache geleert|Übersetzungsdienst|Online-Übersetzung deaktiviert',
    it: 'Privacy|Blocca traduzione e dizionario online|Ricerca nel dizionario|Clic singolo|Doppio clic|Selezione del testo|Disattivato|Durata della cache|Svuota cache|Cache svuotata|Motore di traduzione|Traduzione online disattivata',
    pt: 'Privacidade|Bloquear tradução e dicionário online|Pesquisa no dicionário|Clique simples|Clique duplo|Seleção de texto|Desativado|Duração do cache|Limpar cache|Cache limpo|Motor de tradução|Tradução online desativada',
    nl: 'Privacy|Online vertaling en woordenboek blokkeren|Woordenboek doorzoeken|Enkele klik|Dubbele klik|Tekstselectie|Uit|Cacheduur|Cache wissen|Cache gewist|Vertaaldienst|Online vertaling uitgeschakeld',
    ru: 'Конфиденциальность|Блокировать онлайн-перевод и поиск в словаре|Поиск в словаре|Один щелчок|Двойной щелчок|Выделение текста|Выкл.|Срок хранения кэша|Очистить кэш|Кэш очищен|Сервис перевода|Онлайн-перевод отключён',
    uk: 'Конфіденційність|Блокувати онлайн-переклад і пошук у словнику|Пошук у словнику|Один клік|Подвійний клік|Виділення тексту|Вимкнено|Термін зберігання кешу|Очистити кеш|Кеш очищено|Сервіс перекладу|Онлайн-переклад вимкнено',
    pl: 'Prywatność|Blokuj tłumaczenia i słownik online|Wyszukiwanie w słowniku|Kliknięcie|Dwukrotne kliknięcie|Zaznaczenie tekstu|Wyłączone|Czas przechowywania|Wyczyść pamięć podręczną|Pamięć wyczyszczona|Silnik tłumaczenia|Tłumaczenie online wyłączone',
    zh: '隐私|禁止在线翻译和查词|查词方式|单击|双击|选中文本|关闭|缓存时长|清除缓存|缓存已清除|翻译引擎|在线翻译已禁用',
    ja: 'プライバシー|オンライン翻訳と辞書検索をブロック|辞書検索|シングルクリック|ダブルクリック|テキスト選択|オフ|キャッシュ保持時間|キャッシュを消去|キャッシュを消去しました|翻訳エンジン|オンライン翻訳は無効です',
    ko: '개인정보 보호|온라인 번역 및 사전 검색 차단|사전 검색|한 번 클릭|두 번 클릭|텍스트 선택|끄기|캐시 보관 시간|캐시 삭제|캐시 삭제됨|번역 엔진|온라인 번역 꺼짐',
    ar: 'الخصوصية|حظر الترجمة والبحث في القاموس عبر الإنترنت|البحث في القاموس|نقرة واحدة|نقرتان|تحديد النص|إيقاف|مدة التخزين المؤقت|مسح ذاكرة التخزين المؤقت|تم المسح|محرك الترجمة|الترجمة عبر الإنترنت معطّلة',
    he: 'פרטיות|חסימת תרגום וחיפוש במילון באינטרנט|חיפוש במילון|לחיצה אחת|לחיצה כפולה|בחירת טקסט|כבוי|משך שמירת המטמון|ניקוי המטמון|המטמון נוקה|מנוע תרגום|תרגום מקוון מושבת',
    hi: 'गोपनीयता|ऑनलाइन अनुवाद और शब्दकोश खोज रोकें|शब्दकोश खोज|एक क्लिक|डबल क्लिक|पाठ चयन|बंद|कैश की अवधि|कैश साफ़ करें|कैश साफ़ हुआ|अनुवाद इंजन|ऑनलाइन अनुवाद बंद है',
    tr: 'Gizlilik|Çevrimiçi çeviriyi ve sözlük aramalarını engelle|Sözlükte arama|Tek tıklama|Çift tıklama|Metin seçimi|Kapalı|Önbellek süresi|Önbelleği temizle|Önbellek temizlendi|Çeviri motoru|Çevrimiçi çeviri kapalı',
    id: 'Privasi|Blokir terjemahan dan pencarian kamus daring|Pencarian kamus|Klik sekali|Klik dua kali|Pilihan teks|Nonaktif|Durasi cache|Hapus cache|Cache dihapus|Mesin penerjemah|Terjemahan daring dinonaktifkan',
    vi: 'Quyền riêng tư|Chặn dịch và tra từ điển trực tuyến|Tra từ điển|Nhấp một lần|Nhấp đúp|Chọn văn bản|Tắt|Thời gian lưu bộ nhớ đệm|Xóa bộ nhớ đệm|Đã xóa bộ nhớ đệm|Công cụ dịch|Đã tắt dịch trực tuyến'
};

export function privacyLabels(language) {
    const code = localeKey(language);
    if (additional[code]) return additional[code].privacy;
    const [title, global, trigger, click, dblclick, selection, off, cache, clear, cleared, engine, blocked] =
        (translations[code] || translations.en).split('|');
    return { title, global, trigger, click, dblclick, selection, off, cache, clear, cleared, engine, blocked };
}
