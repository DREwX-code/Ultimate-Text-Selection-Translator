import { extendLabels } from './additional.js';

export const dictionaryLanguageLabels = {
    en: ['Dictionary language:', 'Automatic'], fr: ['Langue du dictionnaire :', 'Automatique'],
    es: ['Idioma del diccionario:', 'Automático'], de: ['Wörterbuchsprache:', 'Automatisch'],
    it: ['Lingua del dizionario:', 'Automatico'], pt: ['Idioma do dicionário:', 'Automático'],
    ru: ['Язык словаря:', 'Автоматически'], zh: ['词典语言：', '自动'], ja: ['辞書の言語：', '自動'],
    ar: ['لغة القاموس:', 'تلقائي'], hi: ['शब्दकोश की भाषा:', 'स्वचालित'], ko: ['사전 언어:', '자동'],
    tr: ['Sözlük dili:', 'Otomatik'], nl: ['Woordenboektaal:', 'Automatisch'],
    pl: ['Język słownika:', 'Automatycznie'], id: ['Bahasa kamus:', 'Otomatis'],
    vi: ['Ngôn ngữ từ điển:', 'Tự động'], uk: ['Мова словника:', 'Автоматично'],
    he: ['שפת המילון:', 'אוטומטי']
};

export const dictionaryHighlightLabels = {
    en: 'Highlight the selected word', fr: 'Surligner le mot sélectionné',
    es: 'Resaltar la palabra seleccionada', de: 'Ausgewähltes Wort hervorheben',
    it: 'Evidenzia la parola selezionata', pt: 'Destacar a palavra selecionada',
    ru: 'Подсвечивать выбранное слово', zh: '突出显示选中的单词', ja: '選択した単語を強調表示',
    ar: 'تمييز الكلمة المحددة', hi: 'चुने गए शब्द को हाइलाइट करें', ko: '선택한 단어 강조 표시',
    tr: 'Seçilen kelimeyi vurgula', nl: 'Geselecteerd woord markeren', pl: 'Wyróżnij wybrane słowo',
    id: 'Sorot kata yang dipilih', vi: 'Tô sáng từ được chọn', uk: 'Виділяти вибране слово',
    he: 'הדגשת המילה שנבחרה'
};

export const dictionarySideAlwaysLabels = {
    en: 'Always open the dictionary', fr: 'Toujours ouvrir le dictionnaire', es: 'Abrir siempre el diccionario',
    de: 'Wörterbuch immer öffnen', it: 'Apri sempre il dizionario', pt: 'Sempre abrir o dicionário',
    ru: 'Всегда открывать словарь', zh: '始终打开词典', ja: '辞書を常に開く', ar: 'فتح القاموس دائمًا',
    hi: 'शब्दकोश हमेशा खोलें', ko: '사전을 항상 열기', tr: 'Sözlüğü her zaman aç', nl: 'Woordenboek altijd openen',
    pl: 'Zawsze otwieraj słownik', id: 'Selalu buka kamus', vi: 'Luôn mở từ điển',
    uk: 'Завжди відкривати словник', he: 'פתיחת המילון תמיד'
};

const dictionaryExtraMessages = {
    ru: ['Словарь', 'Поиск…', 'Для этого слова статья не найдена.', 'Словарь недоступен. Попробуйте ещё раз.', 'Синонимы', 'Антонимы', 'Прослушать произношение', 'Викисловарь'],
    ar: ['القاموس', 'جارٍ البحث…', 'لم يُعثر على مدخل لهذه الكلمة.', 'القاموس غير متاح. حاول مرة أخرى.', 'المرادفات', 'الأضداد', 'استمع إلى النطق', 'ويكاموس'],
    hi: ['शब्दकोश', 'खोज रहे हैं…', 'इस शब्द के लिए कोई प्रविष्टि नहीं मिली।', 'शब्दकोश उपलब्ध नहीं है। फिर से प्रयास करें।', 'पर्यायवाची', 'विलोम', 'उच्चारण सुनें', 'विक्षनरी'],
    ko: ['사전', '검색 중…', '이 단어의 항목을 찾을 수 없습니다.', '사전을 사용할 수 없습니다. 다시 시도하세요.', '동의어', '반의어', '발음 듣기', '위키낱말사전'],
    tr: ['Sözlük', 'Aranıyor…', 'Bu kelime için madde bulunamadı.', 'Sözlük kullanılamıyor. Tekrar deneyin.', 'Eş anlamlılar', 'Zıt anlamlılar', 'Telaffuzu dinle', 'Vikisözlük'],
    pl: ['Słownik', 'Wyszukiwanie…', 'Nie znaleziono hasła dla tego słowa.', 'Słownik jest niedostępny. Spróbuj ponownie.', 'Synonimy', 'Antonimy', 'Posłuchaj wymowy', 'Wikisłownik'],
    id: ['Kamus', 'Mencari…', 'Entri untuk kata ini tidak ditemukan.', 'Kamus tidak tersedia. Coba lagi.', 'Sinonim', 'Antonim', 'Dengarkan pelafalan', 'Wikikamus'],
    vi: ['Từ điển', 'Đang tìm…', 'Không tìm thấy mục cho từ này.', 'Từ điển không khả dụng. Vui lòng thử lại.', 'Từ đồng nghĩa', 'Từ trái nghĩa', 'Nghe phát âm', 'Wiktionary'],
    uk: ['Словник', 'Пошук…', 'Статтю для цього слова не знайдено.', 'Словник недоступний. Спробуйте ще раз.', 'Синоніми', 'Антоніми', 'Прослухати вимову', 'Вікісловник'],
    he: ['מילון', 'מחפש…', 'לא נמצאה רשומה למילה זו.', 'המילון אינו זמין. יש לנסות שוב.', 'מילים נרדפות', 'מילים מנוגדות', 'השמעת ההגייה', 'ויקימילון']
};

export const dictionaryExtraControls = {
    en: ['Always expand the translation popup', 'Expand popup', 'Collapse popup', 'Open dictionary', 'Close dictionary', 'Machine translation'],
    fr: ['Toujours agrandir la bulle de traduction', 'Agrandir la bulle', 'Réduire la bulle', 'Ouvrir le dictionnaire', 'Fermer le dictionnaire', 'Traduction automatique'],
    es: ['Ampliar siempre la ventana de traducción', 'Ampliar ventana', 'Reducir ventana', 'Abrir diccionario', 'Cerrar diccionario', 'Traducción automática'],
    de: ['Übersetzungsfenster immer vergrößern', 'Fenster vergrößern', 'Fenster verkleinern', 'Wörterbuch öffnen', 'Wörterbuch schließen', 'Maschinelle Übersetzung'],
    it: ['Espandi sempre la finestra di traduzione', 'Espandi finestra', 'Riduci finestra', 'Apri dizionario', 'Chiudi dizionario', 'Traduzione automatica'],
    pt: ['Sempre expandir a janela de tradução', 'Expandir janela', 'Reduzir janela', 'Abrir dicionário', 'Fechar dicionário', 'Tradução automática'],
    ru: ['Всегда увеличивать окно перевода', 'Увеличить окно', 'Уменьшить окно', 'Открыть словарь', 'Закрыть словарь', 'Машинный перевод'],
    zh: ['始终展开翻译弹窗', '展开弹窗', '收起弹窗', '打开词典', '关闭词典', '机器翻译'],
    ja: ['翻訳ポップアップを常に拡大', 'ポップアップを拡大', 'ポップアップを縮小', '辞書を開く', '辞書を閉じる', '機械翻訳'],
    ar: ['تكبير نافذة الترجمة دائمًا', 'تكبير النافذة', 'تصغير النافذة', 'فتح القاموس', 'إغلاق القاموس', 'ترجمة آلية'],
    hi: ['अनुवाद पॉपअप हमेशा बड़ा करें', 'पॉपअप बड़ा करें', 'पॉपअप छोटा करें', 'शब्दकोश खोलें', 'शब्दकोश बंद करें', 'मशीनी अनुवाद'],
    ko: ['번역 팝업 항상 확장', '팝업 확장', '팝업 축소', '사전 열기', '사전 닫기', '기계 번역'],
    tr: ['Çeviri penceresini her zaman genişlet', 'Pencereyi genişlet', 'Pencereyi daralt', 'Sözlüğü aç', 'Sözlüğü kapat', 'Makine çevirisi'],
    nl: ['Vertaalvenster altijd vergroten', 'Venster vergroten', 'Venster verkleinen', 'Woordenboek openen', 'Woordenboek sluiten', 'Automatische vertaling'],
    pl: ['Zawsze powiększaj okno tłumaczenia', 'Powiększ okno', 'Zmniejsz okno', 'Otwórz słownik', 'Zamknij słownik', 'Tłumaczenie maszynowe'],
    id: ['Selalu perbesar jendela terjemahan', 'Perbesar jendela', 'Perkecil jendela', 'Buka kamus', 'Tutup kamus', 'Terjemahan mesin'],
    vi: ['Luôn mở rộng cửa sổ dịch', 'Mở rộng cửa sổ', 'Thu nhỏ cửa sổ', 'Mở từ điển', 'Đóng từ điển', 'Bản dịch máy'],
    uk: ['Завжди розгортати вікно перекладу', 'Розгорнути вікно', 'Згорнути вікно', 'Відкрити словник', 'Закрити словник', 'Машинний переклад'],
    he: ['הרחב תמיד את חלונית התרגום', 'הרחב חלונית', 'כווץ חלונית', 'פתיחת המילון', 'סגירת המילון', 'תרגום מכונה']
};

export const dictionaryMessages = {
            en: ['Dictionary', 'Searching…', 'No entry found for this word.', 'Dictionary unavailable. Try again.', 'Synonyms', 'Antonyms', 'Play pronunciation', 'Wiktionary'],
            fr: ['Dictionnaire', 'Recherche…', 'Aucune entrée trouvée pour ce mot.', 'Dictionnaire indisponible. Réessayez.', 'Synonymes', 'Antonymes', 'Écouter la prononciation', 'Wiktionnaire'],
            es: ['Diccionario', 'Buscando…', 'No se encontró ninguna entrada.', 'Diccionario no disponible. Inténtalo de nuevo.', 'Sinónimos', 'Antónimos', 'Escuchar pronunciación', 'Wikcionario'],
            de: ['Wörterbuch', 'Suche…', 'Kein Eintrag gefunden.', 'Wörterbuch nicht verfügbar. Erneut versuchen.', 'Synonyme', 'Antonyme', 'Aussprache anhören', 'Wiktionary'],
            it: ['Dizionario', 'Ricerca…', 'Nessuna voce trovata.', 'Dizionario non disponibile. Riprova.', 'Sinonimi', 'Contrari', 'Ascolta la pronuncia', 'Wikizionario'],
            pt: ['Dicionário', 'Pesquisando…', 'Nenhuma entrada encontrada.', 'Dicionário indisponível. Tente novamente.', 'Sinônimos', 'Antônimos', 'Ouvir pronúncia', 'Wikcionário'],
            nl: ['Woordenboek', 'Zoeken…', 'Geen woord gevonden.', 'Woordenboek niet beschikbaar. Probeer opnieuw.', 'Synoniemen', 'Antoniemen', 'Uitspraak beluisteren', 'WikiWoordenboek'],
            ja: ['辞書', '検索中…', '項目が見つかりません。', '辞書を利用できません。もう一度お試しください。', '類義語', '対義語', '発音を聞く', 'ウィクショナリー'],
            zh: ['词典', '搜索中…', '未找到词条。', '词典不可用，请重试。', '同义词', '反义词', '听发音', '维基词典'],
    ...dictionaryExtraMessages
};

export const dictionaryVisibilityLabels = {
            en: ['Show in translation popup', 'Show in translation panel'], fr: ['Afficher dans la bulle de traduction', 'Afficher dans le panneau'],
            es: ['Mostrar en la ventana de traducción', 'Mostrar en el panel'], de: ['Im Übersetzungsfenster anzeigen', 'Im Seitenbereich anzeigen'],
            it: ['Mostra nella finestra di traduzione', 'Mostra nel pannello'], pt: ['Mostrar na janela de tradução', 'Mostrar no painel'],
            nl: ['Tonen in het vertaalvenster', 'Tonen in het paneel'], ja: ['翻訳ポップアップに表示', 'パネルに表示'], zh: ['在翻译弹窗中显示', '在面板中显示'],
            ru: ['Показывать во всплывающем окне', 'Показывать в панели'], ar: ['إظهار في نافذة الترجمة', 'إظهار في اللوحة'],
            hi: ['अनुवाद पॉपअप में दिखाएँ', 'पैनल में दिखाएँ'], ko: ['번역 팝업에 표시', '패널에 표시'],
            tr: ['Çeviri penceresinde göster', 'Panelde göster'], pl: ['Pokaż w oknie tłumaczenia', 'Pokaż w panelu'],
            id: ['Tampilkan di jendela terjemahan', 'Tampilkan di panel'], vi: ['Hiện trong cửa sổ dịch', 'Hiện trong bảng'],
            uk: ['Показувати у вікні перекладу', 'Показувати на панелі'], he: ['הצגה בחלונית התרגום', 'הצגה בלוח']
};

export const dictionarySideLabels = {
            en: 'Show dictionary to the right of the popup', fr: 'Afficher le dictionnaire à droite de la bulle',
            es: 'Mostrar el diccionario a la derecha', de: 'Wörterbuch rechts vom Fenster anzeigen',
            it: 'Mostra il dizionario a destra', pt: 'Mostrar o dicionário à direita', nl: 'Woordenboek rechts tonen',
            ja: '辞書をポップアップの右側に表示', zh: '在弹窗右侧显示词典', ru: 'Показывать словарь справа',
            ar: 'إظهار القاموس على يمين النافذة', hi: 'शब्दकोश पॉपअप के दाईं ओर दिखाएँ', ko: '팝업 오른쪽에 사전 표시',
            tr: 'Sözlüğü pencerenin sağında göster', pl: 'Pokaż słownik po prawej stronie okna',
            id: 'Tampilkan kamus di kanan jendela', vi: 'Hiện từ điển bên phải cửa sổ',
            uk: 'Показувати словник праворуч від вікна', he: 'הצגת המילון מימין לחלונית'
};

export const dictionaryPanelSizes = {
    en: ['Collapsed', 'Normal', 'Expanded'], fr: ['Replié', 'Normal', 'Agrandi'],
    es: ['Contraído', 'Normal', 'Ampliado'], de: ['Eingeklappt', 'Normal', 'Vergrößert'],
    it: ['Ridotto', 'Normale', 'Espanso'], pt: ['Recolhido', 'Normal', 'Expandido'],
    ru: ['Свёрнут', 'Обычный', 'Развёрнут'], zh: ['已收起', '正常', '已展开'],
    ja: ['折りたたみ', '通常', '拡大'], ar: ['مطوي', 'عادي', 'موسّع'],
    hi: ['समेटा हुआ', 'सामान्य', 'विस्तृत'], ko: ['접힘', '기본', '확장됨'],
    tr: ['Daraltılmış', 'Normal', 'Genişletilmiş'], nl: ['Ingeklapt', 'Normaal', 'Uitgeklapt'],
    pl: ['Zwinięty', 'Normalny', 'Powiększony'], id: ['Diciutkan', 'Normal', 'Diperluas'],
    vi: ['Thu gọn', 'Bình thường', 'Mở rộng'], uk: ['Згорнуто', 'Звичайний', 'Розгорнуто'],
    he: ['מכווץ', 'רגיל', 'מורחב']
};

extendLabels(dictionaryLanguageLabels, 'dictionaryLanguageLabels');
extendLabels(dictionaryHighlightLabels, 'dictionaryHighlightLabels');
extendLabels(dictionarySideAlwaysLabels, 'dictionarySideAlwaysLabels');
extendLabels(dictionaryExtraControls, 'dictionaryExtraControls');
extendLabels(dictionaryMessages, 'dictionaryMessages');
extendLabels(dictionaryVisibilityLabels, 'dictionaryVisibilityLabels');
extendLabels(dictionarySideLabels, 'dictionarySideLabels');
extendLabels(dictionaryPanelSizes, 'dictionaryPanelSizes');
