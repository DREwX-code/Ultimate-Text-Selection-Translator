import { hideNotice, showNotice } from './notice.js';
import { localeKey } from './locales/additional.js';
import { serviceLabels } from './locales/services.js';
import { toolEnabled, onPreferenceChange, bindDictionaryTrigger, dictionaryEnabled, trigger } from './privacy.js';
import { createWorker } from 'tesseract.js';
import { extractDocumentText } from './document-import.js';
import { fileMessage, keyboardDictationMessages } from './locales/file-locales.js';
import { showMobileDictationHelp } from './mobile-dictation.js';
import { loadDictionaryVisible, loadDictionaryHighlight, resolveDictionaryLanguage } from './storage.js';
import { createDictionaryPanel } from './dictionary.js';
import { usesMobileEditors } from './native-text-editor.js';
import { editorWordRange, isDictionaryWord } from './dictionary-selection.js';
import { createDictionaryHighlighter } from './dictionary-highlight.js';
import { createDictionaryPanelResize, positionAfterDictionaryDrag } from './dictionary-panel-resize.js';
import { dictionaryMessages, dictionaryExtraControls } from './locales/dictionary-locales.js';

const OCR_LANGUAGES = Object.freeze({
    en: 'eng', fr: 'fra', es: 'spa', de: 'deu', it: 'ita', pt: 'por', nl: 'nld',
    ru: 'rus', uk: 'ukr', pl: 'pol', tr: 'tur', ar: 'ara', hi: 'hin', ja: 'jpn',
    ko: 'kor', 'zh-CN': 'chi_sim', 'zh-TW': 'chi_tra', sv: 'swe', da: 'dan',
    fi: 'fin', cs: 'ces', el: 'ell', he: 'heb', vi: 'vie', th: 'tha', id: 'ind'
});

export function createFullscreenController({
    ui,
    panelUi,
    languageApi,
    translationApi,
    speechApi,
    dictationApi,
    layoutApi,
    selectionApi,
    languagePanelsApi,
    themeApi,
    panelApi,
    runtimeState,
    setLoaderState,
    writeSourceClipboardText,
    writeTargetClipboardText,
    setTranslationTimer,
    clearTimer
}) {
    const {
        fullscreenOverlay,
        fullscreenTitleEl,
        fullscreenClose,
        fullscreenSettings,
        fullscreenResizeHandle,
        fullscreenSourceLangSelect,
        fullscreenTargetLangSelect,
        fullscreenSourceLangCurrent,
        fullscreenTargetLangCurrent,
        fullscreenSourceLangSearch,
        fullscreenTargetLangSearch,
        fullscreenSourceLangGrid,
        fullscreenTargetLangGrid,
        fullscreenSourceLangPanel,
        fullscreenTargetLangPanel,
        fullscreenSourceLabel,
        fullscreenTargetLabel,
        fullscreenSwap,
        fullscreenSource,
        fullscreenTarget,
        fullscreenLoadingOverlay,
        fullscreenLoadingTitle,
        fullscreenSourceCopy,
        fullscreenSourceSpeak,
        fullscreenSourceDictate,
        fullscreenTargetCopy,
        fullscreenTargetSpeak,
        fullscreenToggle,
        translationBox,
        settingsPanel
    } = ui;
    const { sourceLangSelect, targetLangSelect } = panelUi;
    const {
        getBrowserLanguage,
        getUiLanguage,
        getDefaultTargetLanguage,
        getOverlayLabels,
        getLanguageNames,
        getLanguageLabel,
        buildSourceLanguageOptionsHtml,
        buildTargetLanguageOptions,
        resolveTargetLanguageValue,
        resolveSourceSpeechLanguage,
        resolveSourceDictationLanguage,
        resolveTargetSpeechLanguage,
        ensureSelectValue,
        getLoaderTitleByMode
    } = languageApi;
    const { translateText } = translationApi;
    const { stopSpeaking, speak, getSpeechState } = speechApi;
    const {
        isSupported: isDictationSupported = () => false,
        toggleDictation = () => false,
        stopDictation = () => false
    } = dictationApi || {};
    const {
        lockPageScrollForFullscreen,
        unlockPageScrollForFullscreen,
        resetFullscreenTextareaResize,
        syncFullscreenTextareaHeights,
        markFullscreenResizeStart,
        isSidePanelViewport = () => false,
        getSidePanelWidth = () => 0,
        setSidePanelWidth = () => 0
    } = layoutApi;
    const {
        hideSelectionBubble,
        hideBubbleCloseMenu,
        scheduleSelectionBubbleUpdate
    } = selectionApi;
    const {
        hideLanguagePanels,
        renderLanguageGrid,
        bindFullscreenPanelTriggers
    } = languagePanelsApi;
    const {
        refreshLanguagePanelTheme,
        applyIconThemeColors,
        showCopyFeedback
    } = themeApi;
    const { syncPanelLoadingTitle } = panelApi;
    const {
        getDetectedSourceLanguage,
        setDetectedSourceLanguage,
        getCurrentResolvedTargetLanguage,
        setCurrentResolvedTargetLanguage,
        getCurrentSelectedText,
        getCurrentTranslatedText
    } = runtimeState;
    let cancelTranslation = () => {};
    let composing = false;
    let previousFocus = null;
    const retry = fullscreenSource.ownerDocument.createElement('button');
    retry.type = 'button';
    retry.textContent = '↻';
    retry.title = fileMessage(getUiLanguage(), 'Retry');
    retry.setAttribute('aria-label', retry.title);
    const errorStatus = fullscreenSource.ownerDocument.createElement('div');
    errorStatus.setAttribute('role', 'alert');
    errorStatus.hidden = true;
    fullscreenTarget.parentElement.after(errorStatus);
    retry.addEventListener('click', () => scheduleFullscreenTranslate(0));
    fullscreenSource.dir = fullscreenTarget.dir = 'auto';
    let fullscreenSwapRotation = 0;
    let fullscreenTranslateTimer = null;
    let fullscreenTranslateReason = 'translate';
    let fullscreenTranslateRequestId = 0;
    let popupSnapshot = null;
    let drawerSettingsParent = null;
    let drawerSettingsNextSibling = null;
    let drawerSettingsDisplay = '';
    let drawerResizeActive = false;
    let drawerResizeWidth = 0;
    let actionControlsBound = false;
    const documentRef = fullscreenOverlay.ownerDocument;
    const windowRef = documentRef.defaultView;
    const isMobileFullscreen = () => windowRef.matchMedia('(max-width: 640px), (pointer: coarse) and (max-height: 500px)').matches;
    const wordHighlight = createDictionaryHighlighter({ documentRef, windowRef, source: fullscreenSource, target: fullscreenTarget, scope: 'panel', isEnabled: () => loadDictionaryHighlight() && (isMobileFullscreen() ? fullscreenOverlay.classList.contains('utst-mobile-dictionary-open') : !desktopDictionary.isCollapsed()) });
    documentRef.addEventListener('utst-dictionary-highlight-change', () => { if (!loadDictionaryHighlight()) wordHighlight.clear(); });
    const dictionary = createDictionaryPanel({
        documentRef, container: fullscreenOverlay.querySelector('#fullscreenPanel'),
        getLanguage: getUiLanguage, speechApi, speakerId: 'fullscreen-dictionary',
        isEnabled: () => loadDictionaryVisible('panel'),
        getSourceLanguage: () => fullscreenSourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : fullscreenSourceLangSelect.value,
        getTargetLanguage: () => resolveDictionaryLanguage(getUiLanguage()),
        getWordTargetLanguage: () => resolveTargetSpeechLanguage(fullscreenTargetLangSelect.value, getCurrentResolvedTargetLanguage()),
        translateDictionary: translationApi.translateDictionary, onClear: wordHighlight.clear,
        onActivityChange: active => {
            if (isMobileFullscreen()) syncMobileDictionary(active ? 1 : 0);
        }
    });
    const mobileDictionaryToggle = documentRef.createElement('button');
    mobileDictionaryToggle.type = 'button'; mobileDictionaryToggle.className = 'utst-mobile-dictionary-toggle';
    mobileDictionaryToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"/></svg>';
    fullscreenSettings.before(mobileDictionaryToggle);
    let mobilePosition = 0;
    const mobileDictionaryArea = fullscreenOverlay.querySelector('#fullscreenPanel > .utst-dictionary');
    const mobileDictionaryTitle = mobileDictionaryArea.querySelector('.utst-dictionary-title');
    const mobileDictionaryHandle = documentRef.createElement('button');
    mobileDictionaryHandle.type = 'button';
    mobileDictionaryHandle.className = 'utst-mobile-dictionary-handle';
    mobileDictionaryHandle.innerHTML = '<span aria-hidden="true"></span>';
    mobileDictionaryArea.prepend(mobileDictionaryHandle);
    mobileDictionaryArea.id = 'utst-fullscreen-dictionary';
    mobileDictionaryHandle.setAttribute('aria-controls', mobileDictionaryArea.id);
    mobileDictionaryToggle.setAttribute('aria-controls', mobileDictionaryArea.id);
    const desktopDictionary = createDictionaryPanelResize({
        windowRef, overlay: fullscreenOverlay, panel: fullscreenOverlay.querySelector('#fullscreenPanel'),
        area: mobileDictionaryArea, title: mobileDictionaryTitle, getLanguage: getUiLanguage,
        isEnabled: () => loadDictionaryVisible('panel') && !isMobileFullscreen(),
        onCollapse: wordHighlight.clear
    });
    function syncMobileDictionary(position) {
        const available = loadDictionaryVisible('panel') && !mobileDictionaryArea.classList.contains('utst-dictionary-empty');
        mobilePosition = available ? position : 0;
        const open = mobilePosition > 0;
        if (!open && isMobileFullscreen()) wordHighlight.clear();
        fullscreenOverlay.classList.toggle('utst-mobile-dictionary-expanded', mobilePosition === 2);
        fullscreenOverlay.classList.toggle('utst-mobile-dictionary-available', available);
        fullscreenOverlay.classList.toggle('utst-mobile-dictionary-open', open);
        mobileDictionaryToggle.hidden = !available;
        const code = localeKey(String(getUiLanguage() || 'en'));
        const title = (dictionaryMessages[code] || dictionaryMessages.en)[0];
        const controls = dictionaryExtraControls[code] || dictionaryExtraControls.en;
        const action = controls[open ? 4 : 3];
        mobileDictionaryToggle.title = title;
        mobileDictionaryToggle.setAttribute('aria-label', title);
        mobileDictionaryToggle.setAttribute('aria-expanded', String(open));
        mobileDictionaryHandle.title = action;
        mobileDictionaryHandle.setAttribute('aria-label', action);
        mobileDictionaryHandle.setAttribute('aria-expanded', String(open));
    }
    const toggleMobileDictionary = () => syncMobileDictionary(mobilePosition ? 0 : 1);
    mobileDictionaryToggle.addEventListener('click', toggleMobileDictionary);
    let dictionaryDrag = null;
    let suppressHandleClick = false;
    function startDictionaryDrag(event) {
        if (!isMobileFullscreen() || event.button !== 0 || dictionaryDrag) return;
        suppressHandleClick = false;
        const panel = mobileDictionaryArea.parentElement;
        const style = windowRef.getComputedStyle(panel);
        const available = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const header = mobileDictionaryHandle.offsetHeight + mobileDictionaryTitle.offsetHeight;
        const content = header + mobileDictionaryArea.querySelector('.utst-dictionary-results').scrollHeight;
        const limit = fraction => Math.max(header, Math.min(content, available * fraction));
        const sizes = [header, limit(.35), limit(.75)];
        dictionaryDrag = { id: event.pointerId, y: event.clientY, height: mobileDictionaryArea.offsetHeight, sizes };
        mobileDictionaryArea.classList.add('utst-dictionary-dragging');
        event.currentTarget.setPointerCapture(event.pointerId);
    }
    function moveDictionaryDrag(event) {
        if (dictionaryDrag?.id !== event.pointerId) return;
        const { sizes, height, y } = dictionaryDrag;
        const next = Math.max(sizes[0], Math.min(sizes[2], height + y - event.clientY));
        mobileDictionaryArea.style.setProperty('--utst-mobile-dictionary-height', `${next}px`);
    }
    function finishDictionaryDrag(event, cancelled = false) {
        if (dictionaryDrag?.id !== event.pointerId) return;
        const delta = dictionaryDrag.y - event.clientY;
        const { sizes } = dictionaryDrag;
        dictionaryDrag = null;
        suppressHandleClick = Math.abs(delta) > 8;
        mobileDictionaryArea.classList.remove('utst-dictionary-dragging');
        mobileDictionaryArea.style.removeProperty('--utst-mobile-dictionary-height');
        if (cancelled || !suppressHandleClick) return;
        const next = positionAfterDictionaryDrag(sizes, mobilePosition, delta);
        syncMobileDictionary(sizes[2] <= sizes[1] ? Math.min(1, next) : next);
    }
    for (const grip of [mobileDictionaryHandle, mobileDictionaryTitle]) {
        grip.addEventListener('pointerdown', startDictionaryDrag);
        grip.addEventListener('pointermove', moveDictionaryDrag);
        grip.addEventListener('pointerup', event => finishDictionaryDrag(event));
        grip.addEventListener('pointercancel', event => finishDictionaryDrag(event, true));
        grip.addEventListener('click', () => {
            if (isMobileFullscreen() && !suppressHandleClick) toggleMobileDictionary();
            suppressHandleClick = false;
        });
    }
    documentRef.addEventListener('utst-dictionary-visibility-change', () => { syncMobileDictionary(0); desktopDictionary.sync(); });
    syncMobileDictionary(0);
    const imageButton = fullscreenOverlay.querySelector('#fullscreenImageImport');
    const imageInput = fullscreenOverlay.querySelector('#fullscreenImageFile');
    const imageStatus = fullscreenOverlay.querySelector('#fullscreenImageStatus');
    const fileBadge = fullscreenOverlay.querySelector('#fullscreenFileBadge');
    const preview = fullscreenOverlay.querySelector('#fullscreenFilePreview');
    const previewName = fullscreenOverlay.querySelector('#fullscreenFilePreviewName');
    const previewImage = fullscreenOverlay.querySelector('#fullscreenFilePreviewImage');
    const previewImageWrap = fullscreenOverlay.querySelector('#fullscreenFilePreviewImageWrap');
    const previewTextLayer = fullscreenOverlay.querySelector('#fullscreenFilePreviewTextLayer');
    const previewExtracted = fullscreenOverlay.querySelector('#fullscreenFilePreviewExtracted');
    const previewText = fullscreenOverlay.querySelector('#fullscreenFilePreviewText');
    const previewClose = fullscreenOverlay.querySelector('#fullscreenFilePreviewClose');
    let imageRequestId = 0;
    let fileBatchId = 0;
    let imageWorker = null;
    let importedFiles = [];
    let previewOpener = null;
    let previewEntry = null;
    let previewResizeObserver = null;

    function imageMessage(en) {
        return fileMessage(getUiLanguage(), en);
    }

    function showImageStatus(message) {
        showNotice(imageStatus, message, getUiLanguage());
    }

    function closeFilePreview() {
        const wasOpen = !preview.hidden;
        preview.hidden = true;
        previewResizeObserver?.disconnect();
        previewResizeObserver = null;
        previewEntry = null;
        previewTextLayer.replaceChildren();
        previewExtracted.open = false;
        previewImage.removeAttribute('src');
        if (wasOpen && previewOpener?.isConnected) previewOpener.focus({ preventScroll: true });
        previewOpener = null;
    }

    function renderImageTextLayer() {
        previewTextLayer.replaceChildren();
        if (!previewEntry || !previewImage.naturalWidth || !previewImage.naturalHeight || !previewImage.clientWidth) return;
        const width = previewImage.naturalWidth;
        const height = previewImage.naturalHeight;
        const scale = previewImage.clientWidth / width;
        const canvas = documentRef.createElement('canvas');
        const context = canvas.getContext('2d');
        for (const word of previewEntry.words || []) {
            const { x0, y0, x1, y1 } = word.bbox || {};
            if (![x0, y0, x1, y1].every(Number.isFinite) || x1 <= x0 || y1 <= y0 || !word.text?.trim()) continue;
            const span = documentRef.createElement('span');
            span.textContent = `${word.text.trim()} `;
            span.style.left = `${x0 / width * 100}%`;
            span.style.top = `${y0 / height * 100}%`;
            const fontSize = Math.max(1, (y1 - y0) * scale);
            span.style.fontSize = `${fontSize}px`;
            if (context) {
                context.font = `${fontSize}px sans-serif`;
                const measured = context.measureText(span.textContent).width;
                if (measured) span.style.transform = `scaleX(${(x1 - x0) * scale / measured})`;
            }
            previewTextLayer.append(span);
        }
    }

    function renderFiles() {
        fileBadge.replaceChildren();
        fileBadge.hidden = !importedFiles.length;
        for (const entry of importedFiles) {
            const badge = documentRef.createElement('div');
            badge.className = 'utst-file-badge';
            const icon = documentRef.createElement('span');
            icon.className = 'utst-file-badge-icon';
            icon.setAttribute('aria-hidden', 'true');
            const extension = entry.file.name.split('.').pop().toLowerCase();
            const type = entry.file.type.startsWith('image/') ? 'image' :
                ({ docx: 'docx', odt: 'odt', csv: 'table', tsv: 'table', md: 'markdown', txt: 'text' }[extension] || 'text');
            icon.dataset.fileType = type;
            const svg = documentRef.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('width', '17');
            svg.setAttribute('height', '17');
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '1.8');
            svg.setAttribute('stroke-linecap', 'round');
            svg.setAttribute('stroke-linejoin', 'round');
            const path = documentRef.createElementNS('http://www.w3.org/2000/svg', 'path');
            const paths = {
                image: 'M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4 M15 8h.01',
                docx: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12l1 5 2-4 2 4 1-5',
                odt: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 15h6 M9 18h4',
                table: 'M5 4h14v16H5z M5 10h14 M5 15h14 M12 10v10',
                markdown: 'M4 6h16v12H4z M7 15V9l2 3 2-3v6 M15 10v5 M13 13l2 2 2-2',
                text: 'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 15h6 M9 18h4'
            };
            path.setAttribute('d', paths[type]);
            svg.append(path);
            icon.append(svg);
            const name = documentRef.createElement('button');
            name.type = 'button';
            name.className = 'utst-file-name';
            name.textContent = entry.file.name;
            name.title = entry.file.name;
            name.addEventListener('click', () => {
                closeFilePreview();
                previewOpener = name;
                previewName.textContent = entry.file.name;
                const isImage = entry.file.type.startsWith('image/');
                previewImageWrap.hidden = !isImage;
                previewExtracted.hidden = !isImage;
                previewText.hidden = isImage;
                if (isImage) {
                    previewEntry = entry;
                    previewExtracted.querySelector('summary').textContent = imageMessage('Show recognized text');
                    previewExtracted.querySelector('pre').textContent = entry.text;
                    const reader = new windowRef.FileReader();
                    reader.addEventListener('load', () => {
                        if (previewEntry === entry && typeof reader.result === 'string') previewImage.src = reader.result;
                    });
                    reader.readAsDataURL(entry.file);
                    previewImage.alt = entry.file.name;
                    if (windowRef.ResizeObserver) {
                        previewResizeObserver = new windowRef.ResizeObserver(renderImageTextLayer);
                        previewResizeObserver.observe(previewImage);
                    }
                } else previewText.textContent = entry.text;
                preview.hidden = false;
                previewClose.focus({ preventScroll: true });
            });
            const remove = documentRef.createElement('button');
            remove.type = 'button';
            remove.className = 'utst-file-remove';
            remove.textContent = '×';
            remove.setAttribute('aria-label', `${imageMessage('Remove')} ${entry.file.name}`);
            remove.addEventListener('click', () => {
                const value = fullscreenSource.value;
                const index = value.indexOf(entry.text);
                importedFiles = importedFiles.filter(item => item !== entry);
                if (index >= 0 && value.indexOf(entry.text, index + 1) < 0) {
                    if (isMobileFullscreen()) dictionary.clear();
                    fullscreenSource.value = (value.slice(0, index) + value.slice(index + entry.text.length)).replace(/^\n+|\n+$/g, '').replace(/\n{3,}/g, '\n\n');
                    scheduleFullscreenTranslate(0);
                } else showImageStatus(imageMessage('File removed; edited text was kept.'));
                closeFilePreview();
                renderFiles();
            });
            badge.append(icon, name, remove);
            fileBadge.append(badge);
        }
    }

    function setImportedText(file, text, originalText, words = []) {
        if (fullscreenSource.value !== originalText) {
            showImageStatus(imageMessage('The source text changed; the file was not inserted.'));
            return;
        }
        if (!text.trim() || text.length + originalText.length + 2 > 50000) {
            showImageStatus(imageMessage('The file is empty or the text exceeds 50,000 characters.'));
            return;
        }
        if (isMobileFullscreen()) dictionary.clear();
        importedFiles.push({ file, text, words });
        fullscreenSource.value = originalText ? `${originalText}\n\n${text}` : text;
        fullscreenTarget.value = '';
        renderFiles();
        scheduleFullscreenTranslate(0);
        showImageStatus('');
    }

    function updateImportTypes() {
        const types = ['text/plain', '.txt', '.md', '.csv', '.tsv'];
        if (toolEnabled('ocr')) types.push('image/png', 'image/jpeg', 'image/webp', 'image/bmp');
        if (toolEnabled('documents')) types.push('.odt', '.docx');
        imageInput.accept = types.join(',');
    }
    updateImportTypes();
    onPreferenceChange(key => {
        if (key !== 'ocr' && key !== 'documents') return;
        updateImportTypes();
        if (key === 'ocr' && !toolEnabled(key) && imageButton.classList.contains('utst-image-loading')) {
            imageRequestId++;
            imageWorker?.terminate().catch(() => {});
            imageWorker = null;
            imageButton.disabled = false;
            imageButton.classList.remove('utst-image-loading');
            showImageStatus(serviceLabels(getUiLanguage()).disabled);
        }
    });

    function getOcrLanguage() {
        const source = fullscreenSourceLangSelect.value;
        const browserCode = (getBrowserLanguage() || 'en').split('-')[0].toLowerCase();
        return OCR_LANGUAGES[source] || OCR_LANGUAGES[source.split('-')[0]] || [...new Set(['eng', OCR_LANGUAGES[browserCode]].filter(Boolean))].join('+');
    }

    async function importTextFile(file) {
        const isDocument = /\.(odt|docx)$/i.test(file.name);
        if (isDocument && !toolEnabled('documents')) {
            showImageStatus(serviceLabels(getUiLanguage()).disabled);
            return;
        }
        if (!isDocument && file.size > 1024 * 1024) {
            showImageStatus(imageMessage('Text files must be smaller than 1 MB.'));
            return;
        }
        const requestId = ++imageRequestId;
        const originalText = fullscreenSource.value;
        try {
            const text = isDocument ? await extractDocumentText(file, windowRef.DOMParser) : await file.text();
            if (requestId !== imageRequestId || (isDocument && !toolEnabled('documents'))) return;
            setImportedText(file, text, originalText);
        } catch {
            if (requestId === imageRequestId) showImageStatus(imageMessage('Could not read this file.'));
        }
    }

    async function recognizeImage(file) {
        if (!toolEnabled('ocr')) return showImageStatus(serviceLabels(getUiLanguage()).disabled);
        const requestId = ++imageRequestId;
        const originalText = fullscreenSource.value;
        const language = getOcrLanguage();
        if (!file.type.startsWith('image/') || file.size > 15 * 1024 * 1024) {
            showImageStatus(imageMessage('Choose an image smaller than 15 MB.'));
            return;
        }
        imageButton.disabled = true;
        imageButton.classList.add('utst-image-loading');
        showImageStatus(imageMessage('Preparing image recognition…'));
        let worker;
        try {
            worker = await createWorker(language, 1, {
                workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js',
                corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.1.2',
                logger: ({ status, progress }) => {
                    if (requestId === imageRequestId && status === 'recognizing text' && !imageStatus.hidden) {
                        imageStatus.querySelector('.utst-notice-text').textContent = `${imageMessage('Reading image')}… ${Math.round(progress * 100)} %`;
                    }
                }
            });
            if (requestId !== imageRequestId) return;
            imageWorker = worker;
            const result = await worker.recognize(file, {}, { text: true, blocks: true });
            if (requestId !== imageRequestId) return;
            const text = result.data.text.trim();
            if (!text) {
                showImageStatus(imageMessage('No text found in this image.'));
            } else {
                const words = (result.data.blocks || []).flatMap(block =>
                    (block.paragraphs || []).flatMap(paragraph =>
                        (paragraph.lines || []).flatMap(line => line.words || [])));
                setImportedText(file, text, originalText, words);
            }
        } catch {
            if (requestId === imageRequestId) showImageStatus(imageMessage('Image recognition failed. Check your connection or try another site.'));
        } finally {
            if (worker) await worker.terminate().catch(() => {});
            if (imageWorker === worker) imageWorker = null;
            if (requestId === imageRequestId) {
                imageButton.disabled = false;
                imageButton.classList.remove('utst-image-loading');
            }
        }
    }

    function captureTextareaInsertion(textarea) {
        const text = textarea.value || '';
        const start = Number.isInteger(textarea.selectionStart) ? textarea.selectionStart : text.length;
        const end = Number.isInteger(textarea.selectionEnd) ? textarea.selectionEnd : start;
        const safeStart = Math.max(0, Math.min(text.length, start));
        const safeEnd = Math.max(safeStart, Math.min(text.length, end));
        const prefix = text.slice(0, safeStart);
        const suffix = text.slice(safeEnd);
        const followEnd = safeEnd === text.length;
        return transcript => {
            textarea.value = `${prefix}${transcript}${suffix}`;
            const caret = prefix.length + transcript.length;
            textarea.focus({ preventScroll: true });
            textarea.setSelectionRange(caret, caret);
            if (followEnd) windowRef.requestAnimationFrame(() => { textarea.scrollTop = textarea.scrollHeight; });
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
        };
    }

    function usePopupSettingsIcon() {
        const popupIcon = translationBox?.querySelector('#settingsButton svg');
        if (!popupIcon || !fullscreenSettings) return;
        fullscreenSettings.replaceChildren(popupIcon.cloneNode(true));
        applyIconThemeColors();
    }

    usePopupSettingsIcon();

    function getSidePanelLabels(overlayLabels) {
        return {
            title: overlayLabels.sidePanelTitle || 'Translation panel',
            open: overlayLabels.sidePanelOpen || 'Open translation panel'
        };
    }

    function getDetectedSourceLanguageLabel() {
        const detectedSourceLang = getDetectedSourceLanguage();
        if (!detectedSourceLang || detectedSourceLang === 'auto') return '';
        return getLanguageLabel(detectedSourceLang);
    }

    function getFullscreenSourceCurrentLabel(code) {
        if (code === 'auto') {
            const detectedLabel = getDetectedSourceLanguageLabel();
            const langNames = getLanguageNames();
            return detectedLabel ? `${langNames.auto} (${detectedLabel})` : (langNames.auto || 'Detect language');
        }
        return getLanguageLabel(code);
    }

    function updateFullscreenSourceCurrentLabel() {
        if (!fullscreenSourceLangCurrent || !fullscreenSourceLangSelect) return;
        const sourceCode = fullscreenSourceLangSelect.value || 'auto';
        fullscreenSourceLangCurrent.textContent = getFullscreenSourceCurrentLabel(sourceCode);
        fullscreenSourceLangCurrent.closest('button')?.setAttribute('aria-label', `${getOverlayLabels().sourceLangLabel}, ${fullscreenSourceLangCurrent.textContent}`);
    }

    function updateFullscreenTargetCurrentLabel() {
        if (!fullscreenTargetLangCurrent || !fullscreenTargetLangSelect) return;
        const targetCode = fullscreenTargetLangSelect.value || getDefaultTargetLanguage();
        fullscreenTargetLangCurrent.textContent = getLanguageLabel(targetCode);
        fullscreenTargetLangCurrent.closest('button')?.setAttribute('aria-label', `${getOverlayLabels().targetLangLabel}, ${fullscreenTargetLangCurrent.textContent}`);
    }

    function ensureFullscreenTargetLanguageValid(preferred) {
        const defaultTargetLang = getDefaultTargetLanguage();
        if (!fullscreenTargetLangSelect) return resolveTargetLanguageValue(preferred, defaultTargetLang);
        const candidate = resolveTargetLanguageValue(preferred, defaultTargetLang);
        return ensureSelectValue(fullscreenTargetLangSelect, candidate);
    }

    function syncLoadingTitles() {
        syncPanelLoadingTitle();
        if (fullscreenLoadingTitle) {
            fullscreenLoadingTitle.textContent = getLoaderTitleByMode(
                fullscreenLoadingOverlay && fullscreenLoadingOverlay.dataset.mode ? fullscreenLoadingOverlay.dataset.mode : 'translate'
            );
        }
    }

    function setFullscreenLoading(active, mode = 'translate') {
        setLoaderState(fullscreenLoadingOverlay, fullscreenLoadingTitle, active, mode);
    }

    function updateFileAndSettingsLabels() {
        const headings = translationBox.querySelectorAll('#settingsPanel .utst-settings-card:not(.utst-settings-dictionary) > .utst-settings-section-title');
        ['Languages', 'Appearance', 'Shortcut', 'Selection bubble'].forEach((label, index) => {
            if (headings[index]) headings[index].textContent = imageMessage(label);
        });
        const importLabel = imageMessage('Import a file');
        imageButton.title = importLabel;
        imageButton.setAttribute('aria-label', importLabel);
        previewClose.setAttribute('aria-label', imageMessage('Close preview'));
        retry.title = imageMessage('Retry');
        retry.setAttribute('aria-label', retry.title);
        for (const root of [translationBox, fullscreenOverlay]) {
            for (const close of root.querySelectorAll('.utst-notice-close')) {
                close.title = imageMessage('Close');
                close.setAttribute('aria-label', close.title);
            }
        }
        previewExtracted.querySelector('summary').textContent = imageMessage('Show recognized text');
    }

    function updateActionLabels(langNames) {
        const actionLabels = {
            '#settingsButton': 'Settings', '#closeButton': 'Close', '#backButton': 'Back',
            '#panelSwap': 'Swap languages', '#fullscreenSwap': 'Swap languages',
            '#fullscreenClose': 'Close', '#panelSourceClear': 'Clear source text',
            '#panelSourceCopy': 'Copy source', '#copyButton': 'Copy translation',
            '#fullscreenSourceCopy': 'Copy source', '#fullscreenTargetCopy': 'Copy translation',
            '#speakButton': 'Listen', '#fullscreenResizeHandle': 'Resize translation panel'
        };
        for (const [selector, message] of Object.entries(actionLabels)) {
            const element = translationBox.querySelector(selector) || fullscreenOverlay.querySelector(selector);
            if (!element) continue;
            const label = imageMessage(message);
            element.title = label;
            element.setAttribute('aria-label', label);
        }
        for (const selector of ['#panelSourceDictate', '#panelDictate', '#fullscreenSourceDictate']) {
            const element = translationBox.querySelector(selector) || fullscreenOverlay.querySelector(selector);
            if (!element) continue;
            if (isMobileFullscreen() && !isDictationSupported()) {
                element.title = keyboardDictationMessages[getUiLanguage()] || keyboardDictationMessages.en;
                element.setAttribute('aria-label', element.title);
                continue;
            }
            const key = element.disabled ? 'Voice dictation is not supported by this browser' :
                element.getAttribute('aria-pressed') === 'true' ? 'Stop dictation' : 'Start dictation';
            element.title = imageMessage(key);
            element.setAttribute('aria-label', element.title);
        }
        for (const [selector, label] of [['#panelSourceSpeak', langNames.tooltips.listenOriginal], ['#fullscreenSourceSpeak', langNames.tooltips.listenOriginal], ['#fullscreenTargetSpeak', langNames.tooltips.listenTranslated]]) {
            const element = translationBox.querySelector(selector) || fullscreenOverlay.querySelector(selector);
            if (element) { element.title = label; element.setAttribute('aria-label', label); }
        }
    }

    function updateFullscreenTexts() {
        dictionary.refresh();
        desktopDictionary.sync();
        const overlayLabels = getOverlayLabels();
        const langNames = getLanguageNames();
        const sidePanelLabels = getSidePanelLabels(overlayLabels);
        const settingsTitle = translationBox?.querySelector('#settingsHeaderTitle')?.textContent || 'Settings';
        updateFileAndSettingsLabels();
        updateActionLabels(langNames);
        const sourceSection = translationBox.querySelector('#panelSourceSection');
        const sourceActions = translationBox.querySelector('#panelSourceActions');
        sourceSection?.setAttribute('aria-label', overlayLabels.source);
        sourceActions?.setAttribute('aria-label', imageMessage('Source actions'));
        fileBadge.setAttribute('aria-label', imageMessage('Imported files'));
        if (fullscreenTitleEl) fullscreenTitleEl.textContent = isSidePanelViewport() ? 'UTST' : overlayLabels.title;
        if (fullscreenSourceLabel) fullscreenSourceLabel.textContent = overlayLabels.source;
        if (fullscreenTargetLabel) fullscreenTargetLabel.textContent = overlayLabels.target;
        if (fullscreenToggle) {
            fullscreenToggle.title = isSidePanelViewport() ? sidePanelLabels.open : overlayLabels.open;
            fullscreenToggle.setAttribute('aria-label', fullscreenToggle.title);
        }
        if (fullscreenSettings) {
            fullscreenSettings.title = settingsTitle;
            fullscreenSettings.setAttribute('aria-label', settingsTitle);
        }
        if (fullscreenSourceLangSearch) fullscreenSourceLangSearch.placeholder = langNames.navigator;
        if (fullscreenTargetLangSearch) fullscreenTargetLangSearch.placeholder = langNames.navigator;
        syncLoadingTitles();
    }

    function hidePopupForSidePanel() {
        if (!translationBox || popupSnapshot) return;
        popupSnapshot = {
            display: translationBox.style.display,
            opacity: translationBox.style.opacity,
            transform: translationBox.style.transform
        };
        translationBox.style.display = 'none';
        translationBox.style.opacity = '0';
        translationBox.style.transform = 'translateY(10px)';
    }

    function restorePopupAfterSidePanel() {
        if (!translationBox || !popupSnapshot) return;
        translationBox.style.display = popupSnapshot.display;
        translationBox.style.opacity = popupSnapshot.opacity;
        translationBox.style.transform = popupSnapshot.transform;
        popupSnapshot = null;
    }

    function showDrawerSettings() {
        if ((!isSidePanelViewport() && !isMobileFullscreen()) || !settingsPanel || !translationBox) return;
        if (fullscreenOverlay.classList.contains('utst-drawer-settings-open')) {
            hideDrawerSettings();
            return;
        }
        drawerSettingsParent = settingsPanel.parentNode;
        drawerSettingsNextSibling = settingsPanel.nextSibling;
        drawerSettingsDisplay = settingsPanel.style.display;
        fullscreenOverlay.classList.add('utst-drawer-settings-open');
        hideLanguagePanels();
        settingsPanel.style.display = 'block';
        fullscreenOverlay.querySelector('#fullscreenPanel').appendChild(settingsPanel);
        fullscreenSettings?.setAttribute('aria-pressed', 'true');
        fullscreenSettings?.focus({ preventScroll: true });
    }

    function hideDrawerSettings() {
        if (!settingsPanel || !drawerSettingsParent) return;
        drawerSettingsParent.insertBefore(settingsPanel, drawerSettingsNextSibling);
        settingsPanel.style.display = drawerSettingsDisplay || 'none';
        fullscreenOverlay.classList.remove('utst-drawer-settings-open');
        fullscreenSettings?.setAttribute('aria-pressed', 'false');
        drawerSettingsParent = null;
        drawerSettingsNextSibling = null;
        drawerSettingsDisplay = '';
    }

    function updateDrawerWidth(clientX, persist = false) {
        if (!windowRef) return;
        drawerResizeWidth = setSidePanelWidth(windowRef.innerWidth - clientX, { persist });
        fullscreenOverlay.style.setProperty('--utst-side-panel-width', `${drawerResizeWidth}px`);
    }

    function stopDrawerResize() {
        if (!drawerResizeActive) return;
        drawerResizeActive = false;
        fullscreenOverlay.classList.remove('utst-side-resizing');
        if (drawerResizeWidth) setSidePanelWidth(drawerResizeWidth, { persist: true });
        documentRef.removeEventListener('pointermove', onDrawerResizeMove);
        documentRef.removeEventListener('pointerup', stopDrawerResize);
        documentRef.removeEventListener('pointercancel', stopDrawerResize);
    }

    function onDrawerResizeMove(event) {
        if (!drawerResizeActive) return;
        event.preventDefault();
        updateDrawerWidth(event.clientX);
    }

    function startDrawerResize(event) {
        if (!isSidePanelViewport() || !fullscreenOverlay.classList.contains('utst-side-panel')) return;
        if (event.button !== 0) return;
        event.preventDefault();
        drawerResizeActive = true;
        fullscreenOverlay.classList.add('utst-side-resizing');
        try {
            fullscreenResizeHandle?.setPointerCapture?.(event.pointerId);
        } catch {
            // Document listeners continue the resize when pointer capture is unavailable.
        }
        updateDrawerWidth(event.clientX);
        documentRef.addEventListener('pointermove', onDrawerResizeMove);
        documentRef.addEventListener('pointerup', stopDrawerResize);
        documentRef.addEventListener('pointercancel', stopDrawerResize);
    }

    function refreshFullscreenLanguageSelects() {
        const defaultTargetLang = getDefaultTargetLanguage();
        if (fullscreenSourceLangSelect) {
            const prev = fullscreenSourceLangSelect.value || 'auto';
            const sourceLanguageOptionsHtml = buildSourceLanguageOptionsHtml();
            fullscreenSourceLangSelect.innerHTML = sourceLanguageOptionsHtml;
            fullscreenSourceLangSelect.value = Array.from(fullscreenSourceLangSelect.options).some(option => option.value === prev) ? prev : 'auto';
        }
        if (fullscreenTargetLangSelect) {
            const prev = fullscreenTargetLangSelect.value || defaultTargetLang;
            const refreshedTargetOptionsOverlay = buildTargetLanguageOptions(true);
            fullscreenTargetLangSelect.innerHTML = refreshedTargetOptionsOverlay;
            ensureFullscreenTargetLanguageValid(prev);
        }
        updateFullscreenSourceCurrentLabel();
        updateFullscreenTargetCurrentLabel();
    }

    function initializeFullscreenEditors(defaultTargetLang) {
        fullscreenSource.value = getCurrentSelectedText() || '';
        dictionary.clear();
        fullscreenTarget.value = getCurrentTranslatedText() || '';
        if (fullscreenSourceLangSelect) {
            const srcVal = sourceLangSelect ? sourceLangSelect.value : 'auto';
            fullscreenSourceLangSelect.value = Array.from(fullscreenSourceLangSelect.options).some(option => option.value === srcVal) ? srcVal : 'auto';
        }
        if (fullscreenTargetLangSelect) {
            const tgtVal = targetLangSelect ? targetLangSelect.value : defaultTargetLang;
            ensureFullscreenTargetLanguageValid(tgtVal);
        }
        if (dictionaryEnabled() && trigger() === 'selection' && !isMobileFullscreen() && loadDictionaryVisible('panel') && isDictionaryWord(fullscreenSource.value.trim())) {
            dictionary.search(fullscreenSource.value.trim());
            const text = fullscreenSource.value;
            const range = editorWordRange(fullscreenSource, text, { start: 0, end: text.length }, fullscreenSourceLangSelect.value, null, true);
            wordHighlight.selectRange(fullscreenSource, range);
        }
    }

    function openFullscreenOverlay() {
        if (fullscreenSourceDictate && !isDictationSupported()) {
            fullscreenSourceDictate.disabled = !isMobileFullscreen();
            fullscreenSourceDictate.setAttribute('aria-disabled', String(fullscreenSourceDictate.disabled));
        }
        const defaultTargetLang = getDefaultTargetLanguage();
        const sidePanel = isSidePanelViewport();
        stopDictation();
        hideSelectionBubble();
        hideBubbleCloseMenu();
        previousFocus = fullscreenOverlay.getRootNode().activeElement;
        fullscreenOverlay.classList.remove('utst-side-panel-entering');
        fullscreenOverlay.classList.toggle('utst-side-panel', sidePanel);
        if (sidePanel) {
            fullscreenOverlay.classList.add('utst-side-panel-entering');
            fullscreenOverlay.style.setProperty('--utst-side-panel-width', `${getSidePanelWidth()}px`);
        }
        updateFullscreenTexts();
        lockPageScrollForFullscreen();
        if (sidePanel) hidePopupForSidePanel();
        fullscreenOverlay.style.display = 'flex';
        desktopDictionary.reset();
        fullscreenClose.focus({ preventScroll: true });
        initializeFullscreenEditors(defaultTargetLang);
        updateFullscreenSourceCurrentLabel();
        updateFullscreenTargetCurrentLabel();
        hideLanguagePanels();
        refreshLanguagePanelTheme();
        renderLanguageGrid(fullscreenSourceLangGrid, fullscreenSourceLangSearch, fullscreenSourceLangSelect, fullscreenSourceLangCurrent, fullscreenSourceLangPanel);
        renderLanguageGrid(fullscreenTargetLangGrid, fullscreenTargetLangSearch, fullscreenTargetLangSelect, fullscreenTargetLangCurrent, fullscreenTargetLangPanel);
        syncFullscreenTextareaHeights();
        if (!fullscreenTarget.value && fullscreenSource.value.trim()) {
            scheduleFullscreenTranslate(350, 'translate');
        }
    }

    function closeFullscreenOverlay() {
        dictionary.clear();
        imageRequestId++;
        fileBatchId++;
        imageWorker?.terminate().catch(() => {});
        imageWorker = null;
        imageButton.disabled = false;
        imageButton.classList.remove('utst-image-loading');
        showImageStatus('');
        importedFiles = [];
        renderFiles();
        closeFilePreview();
        cancelFullscreenTranslation();
        hideNotice(errorStatus);
        composing = false;
        resetFullscreenTextareaResize();
        stopDrawerResize();
        hideDrawerSettings();
        fullscreenOverlay.style.display = 'none';
        fullscreenOverlay.classList.remove('utst-side-panel-entering');
        fullscreenOverlay.classList.remove('utst-side-panel');
        desktopDictionary.sync();
        unlockPageScrollForFullscreen();
        restorePopupAfterSidePanel();
        previousFocus?.focus?.({ preventScroll: true });
        stopSpeaking();
        stopDictation('fullscreen-source');
        scheduleSelectionBubbleUpdate(0);
    }

    function translateInFullscreen(reason = 'translate') {
        const defaultTargetLang = getDefaultTargetLanguage();
        const text = fullscreenSource.value || '';
        const target = fullscreenTargetLangSelect
            ? ensureFullscreenTargetLanguageValid(fullscreenTargetLangSelect.value)
            : (targetLangSelect ? targetLangSelect.value : defaultTargetLang);
        const srcLang = fullscreenSourceLangSelect ? fullscreenSourceLangSelect.value || 'auto' : 'auto';
        const requestId = ++fullscreenTranslateRequestId;
        if (!text.trim()) {
            setFullscreenLoading(false, reason === 'language' ? 'language' : 'translate');
            fullscreenTarget.value = '';
            return;
        }
        setFullscreenLoading(true, reason === 'language' ? 'language' : 'translate');
        cancelTranslation = translateText(text, srcLang, target, (translation, _pos, resolvedTargetLang, error) => {
            if (requestId !== fullscreenTranslateRequestId) return;
            setFullscreenLoading(false, reason === 'language' ? 'language' : 'translate');
            if (!error) dictionary.refreshSource();
            fullscreenTarget.value = error ? '' : translation;
            wordHighlight.refresh();
            showNotice(errorStatus, error?.message, getUiLanguage(), { action: retry });
            setCurrentResolvedTargetLanguage(resolvedTargetLang || getCurrentResolvedTargetLanguage());
            updateFullscreenSourceCurrentLabel();
            updateFullscreenTargetCurrentLabel();
        }, { x: 0, y: 0 });
    }

    function cancelFullscreenTranslation() {
        fullscreenTranslateRequestId++;
        clearTimer(fullscreenTranslateTimer);
        fullscreenTranslateTimer = null;
        cancelTranslation();
        setFullscreenLoading(false);
    }

    function scheduleFullscreenTranslate(delay = 250, reason = 'translate') {
        cancelTranslation();
        fullscreenTranslateRequestId++;
        hideNotice(errorStatus);
        if (fullscreenTranslateTimer) clearTimer(fullscreenTranslateTimer);
        fullscreenTranslateReason = reason === 'language' ? 'language' : 'translate';
        fullscreenTranslateTimer = setTranslationTimer(() => {
            fullscreenTranslateTimer = null;
            translateInFullscreen(fullscreenTranslateReason);
        }, delay);
    }

    function updateLanguageGridCurrentLabel(currentLabelEl, code) {
        if (currentLabelEl === fullscreenSourceLangCurrent) {
            updateFullscreenSourceCurrentLabel();
        } else if (currentLabelEl === fullscreenTargetLangCurrent) {
            updateFullscreenTargetCurrentLabel();
        } else if (currentLabelEl) {
            currentLabelEl.textContent = getLanguageLabel(code);
        }
    }

    function applyLanguageGridSelection(code, selectEl) {
        const defaultTargetLang = getDefaultTargetLanguage();
        stopSpeaking();
        selectEl.value = code;
        if (selectEl === fullscreenTargetLangSelect) {
            const validTarget = ensureFullscreenTargetLanguageValid(code);
            setCurrentResolvedTargetLanguage(resolveTargetLanguageValue(
                validTarget,
                getCurrentResolvedTargetLanguage() || defaultTargetLang
            ));
        } else if (selectEl === fullscreenSourceLangSelect && code !== 'auto') {
            setDetectedSourceLanguage(code);
        }
    }

    function bindFullscreenActionControls() {
        if (actionControlsBound) return;
        actionControlsBound = true;
        const imageLabel = imageMessage('Import a file');
        imageButton.title = imageLabel;
        imageButton.setAttribute('aria-label', imageLabel);
        imageButton.addEventListener('click', () => {
            showImageStatus('');
            imageInput.click();
        });
        previewClose.setAttribute('aria-label', imageMessage('Close preview'));
        previewClose.addEventListener('click', closeFilePreview);
        previewImage.addEventListener('load', renderImageTextLayer);
        windowRef.addEventListener('resize', renderImageTextLayer);
        preview.addEventListener('click', event => {
            if (event.target === preview) closeFilePreview();
        });
        preview.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                closeFilePreview();
            } else if (event.key === 'Tab') {
                const body = preview.querySelector('.utst-file-preview-body');
                const active = preview.getRootNode().activeElement;
                const last = previewExtracted.hidden ? body : previewExtracted.querySelector('summary');
                if (event.shiftKey && active === previewClose) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && active === last) {
                    event.preventDefault();
                    previewClose.focus();
                }
            }
        });
        imageInput.addEventListener('change', async () => {
            const files = [...imageInput.files];
            imageInput.value = '';
            const batchId = ++fileBatchId;
            for (const file of files) {
                if (batchId !== fileBatchId) break;
                if (file.type.startsWith('image/')) {
                    await recognizeImage(file);
                } else if (/\.(txt|md|csv|tsv|odt|docx)$/i.test(file.name) || file.type === 'text/plain') {
                    await importTextFile(file);
                } else {
                    showImageStatus(imageMessage('Unsupported file type.'));
                }
            }
        });
        if (fullscreenSourceDictate) fullscreenSourceDictate.addEventListener('click', () => {
            if (!isDictationSupported() && isMobileFullscreen()) { showMobileDictationHelp(fullscreenSource, getUiLanguage()); return; }
            if (!isDictationSupported() || fullscreenSourceDictate.disabled) return;
            const selectedSource = fullscreenSourceLangSelect ? fullscreenSourceLangSelect.value : 'auto';
            const detectedSource = getDetectedSourceLanguage();
            const recognitionLanguage = resolveSourceDictationLanguage(selectedSource, detectedSource);
            const mobile = windowRef.matchMedia?.('(pointer: coarse) and (hover: none)').matches === true;
            toggleDictation({
                targetId: 'fullscreen-source',
                language: recognitionLanguage,
                onTranscript: captureTextareaInsertion(fullscreenSource),
                continuous: !mobile,
            onError: () => { if (isMobileFullscreen()) showMobileDictationHelp(fullscreenSource, getUiLanguage(), 'error'); },
                restartOnEnd: !mobile
            });
        });

        if (fullscreenSourceCopy) fullscreenSourceCopy.addEventListener('click', async () => {
            const text = fullscreenSource.value || '';
            if (!text) return;
            if (!await writeSourceClipboardText(text)) { fullscreenSource.focus(); fullscreenSource.select(); return; }
            showCopyFeedback(fullscreenSourceCopy);
        });

        if (fullscreenTargetCopy) fullscreenTargetCopy.addEventListener('click', async () => {
            const text = fullscreenTarget.value || '';
            if (!text) return;
            if (!await writeTargetClipboardText(text)) { fullscreenTarget.focus(); fullscreenTarget.select(); return; }
            showCopyFeedback(fullscreenTargetCopy);
        });

        if (fullscreenSourceSpeak) fullscreenSourceSpeak.addEventListener('click', () => {
            const text = fullscreenSource.value.trim();
            if (!text) return;
            const { playing, speakerId } = getSpeechState();
            if (playing && speakerId === 'fs-source') {
                stopSpeaking();
                return;
            }
            const selectedSrc = fullscreenSourceLangSelect ? fullscreenSourceLangSelect.value : 'auto';
            const langForSpeech = resolveSourceSpeechLanguage(selectedSrc);
            speak(text, langForSpeech, 'fs-source');
        });

        if (fullscreenTargetSpeak) fullscreenTargetSpeak.addEventListener('click', () => {
            const defaultTargetLang = getDefaultTargetLanguage();
            const text = fullscreenTarget.value.trim();
            if (!text) return;
            const { playing, speakerId } = getSpeechState();
            if (playing && speakerId === 'fs-target') {
                stopSpeaking();
                return;
            }
            const selectedTarget = fullscreenTargetLangSelect ? fullscreenTargetLangSelect.value : (targetLangSelect ? targetLangSelect.value : defaultTargetLang);
            const tgtLang = resolveTargetSpeechLanguage(selectedTarget, getCurrentResolvedTargetLanguage());
            speak(text, tgtLang || getBrowserLanguage(), 'fs-target');
        });

    }

    function bindFullscreenInputControls() {
        const selectedRange = (editor, language, event) => editorWordRange(editor, editor.value,
            { start: editor.selectionStart, end: editor.selectionEnd }, language, event, trigger() === 'selection');
        if (fullscreenSource) fullscreenSource.addEventListener('pointerdown', markFullscreenResizeStart);
        if (fullscreenTarget) fullscreenTarget.addEventListener('pointerdown', markFullscreenResizeStart);
        if (fullscreenSource) {
            const lookupSourceWord = event => {
                const language = fullscreenSourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : fullscreenSourceLangSelect.value;
                const range = selectedRange(fullscreenSource, language, event);
                const word = range?.word;
                if (!word) return;
                dictionary.searchOnClick(word);
                if (loadDictionaryVisible('panel')) wordHighlight.selectRange(fullscreenSource, range);
            };
            bindDictionaryTrigger(fullscreenSource, lookupSourceWord, () =>
                isDictionaryWord(fullscreenSource.value.slice(fullscreenSource.selectionStart, fullscreenSource.selectionEnd)), isMobileFullscreen);
            fullscreenSource.addEventListener('beforeinput', event => {
                if (event.isTrusted && usesMobileEditors(windowRef)) stopDictation('fullscreen-source');
            });
            fullscreenSource.addEventListener('input', dictionary.clear);
            fullscreenSource.addEventListener('compositionstart', () => { composing = true; cancelFullscreenTranslation(); });
            fullscreenSource.addEventListener('compositionend', () => { composing = false; scheduleFullscreenTranslate(350); });
            fullscreenSource.addEventListener('input', () => {
                if (!(fullscreenSource.value || '').trim()) {
                    if (fullscreenSourceLangSelect) fullscreenSourceLangSelect.value = 'auto';
                    setDetectedSourceLanguage('auto');
                    updateFullscreenSourceCurrentLabel();
                }
                if (!composing) scheduleFullscreenTranslate(350);
            });
        }
        if (fullscreenTarget) {
            const lookupTargetWord = event => {
                const range = selectedRange(fullscreenTarget, resolveTargetSpeechLanguage(fullscreenTargetLangSelect.value, getCurrentResolvedTargetLanguage()), event);
                const word = range?.word;
                if (!word) return;
                dictionary.searchOnClick(word, {
                    getSourceLanguage: () => resolveTargetSpeechLanguage(fullscreenTargetLangSelect.value, getCurrentResolvedTargetLanguage()),
                    getWordTargetLanguage: () => {
                        const source = fullscreenSourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : fullscreenSourceLangSelect.value;
                        return source && source !== 'auto' ? source : getUiLanguage();
                    }
                });
                if (loadDictionaryVisible('panel')) wordHighlight.selectRange(fullscreenTarget, range);
            };
            bindDictionaryTrigger(fullscreenTarget, lookupTargetWord, () =>
                isDictionaryWord(fullscreenTarget.value.slice(fullscreenTarget.selectionStart, fullscreenTarget.selectionEnd)), isMobileFullscreen);
            // A delayed response must not replace a manual edit or an IME candidate.
            const protectEdit = () => {
                if (usesMobileEditors(windowRef)) cancelFullscreenTranslation();
            };
            fullscreenTarget.addEventListener('compositionstart', protectEdit);
            fullscreenTarget.addEventListener('beforeinput', protectEdit);
            fullscreenTarget.addEventListener('input', () => {
                protectEdit();
                dictionary.clear();
            });
        }
        fullscreenOverlay.addEventListener('keydown', event => {
            if (event.key === 'Escape') { event.stopPropagation(); closeFullscreenOverlay(); }
        });
        if (fullscreenSourceLangSelect) fullscreenSourceLangSelect.addEventListener('change', () => {
            dictionary.reload();
            stopDictation('fullscreen-source');
            if (fullscreenSourceLangSelect.value !== 'auto') {
                setDetectedSourceLanguage(fullscreenSourceLangSelect.value);
            }
            updateFullscreenSourceCurrentLabel();
            scheduleFullscreenTranslate(0, 'language');
        });
        if (fullscreenTargetLangSelect) fullscreenTargetLangSelect.addEventListener('change', () => {
            dictionary.reload();
            const defaultTargetLang = getDefaultTargetLanguage();
            const validTarget = ensureFullscreenTargetLanguageValid(fullscreenTargetLangSelect.value);
            setCurrentResolvedTargetLanguage(resolveTargetLanguageValue(
                validTarget,
                getCurrentResolvedTargetLanguage() || defaultTargetLang
            ));
            updateFullscreenTargetCurrentLabel();
            scheduleFullscreenTranslate(0, 'language');
        });
    }

    function swapFullscreenContent() {
        if (!fullscreenSource || !fullscreenTarget || !fullscreenSourceLangSelect || !fullscreenTargetLangSelect) return;
        const defaultTargetLang = getDefaultTargetLanguage();
        stopSpeaking();

        dictionary.clear();
        const srcText = fullscreenSource.value;
        fullscreenSource.value = fullscreenTarget.value;
        fullscreenTarget.value = srcText;

        const srcLang = fullscreenSourceLangSelect.value || 'auto';
        const tgtLang = fullscreenTargetLangSelect.value || defaultTargetLang;
        fullscreenSourceLangSelect.value = Array.from(fullscreenSourceLangSelect.options).some(option => option.value === tgtLang) ? tgtLang : 'auto';

        let swappedTargetLang = srcLang;
        if (swappedTargetLang === 'auto') {
            const detectedSourceLang = getDetectedSourceLanguage();
            swappedTargetLang = resolveTargetLanguageValue(
                (detectedSourceLang && detectedSourceLang !== 'auto') ? detectedSourceLang : getCurrentResolvedTargetLanguage(),
                defaultTargetLang
            );
        }

        const validTarget = ensureFullscreenTargetLanguageValid(swappedTargetLang);
        setCurrentResolvedTargetLanguage(resolveTargetLanguageValue(validTarget, defaultTargetLang));
        if (fullscreenSourceLangSelect.value !== 'auto') {
            setDetectedSourceLanguage(fullscreenSourceLangSelect.value);
        }

        updateFullscreenSourceCurrentLabel();
        updateFullscreenTargetCurrentLabel();

        scheduleFullscreenTranslate(0, 'language');
    }

    function bindFullscreenLanguageControls() {
        if (fullscreenSwap) {
            fullscreenSwap.addEventListener('click', () => {
                swapFullscreenContent();
                fullscreenSwapRotation += 180;
                fullscreenSwap.style.setProperty('--utst-swap-rot', `${fullscreenSwapRotation}deg`);
            });
        }

        bindFullscreenPanelTriggers();
    }

    function bindFullscreenNavigationControls() {
        if (fullscreenToggle) fullscreenToggle.addEventListener('click', openFullscreenOverlay);
        if (fullscreenClose) fullscreenClose.addEventListener('click', closeFullscreenOverlay);
        if (fullscreenSettings) fullscreenSettings.addEventListener('click', showDrawerSettings);
        if (fullscreenResizeHandle) fullscreenResizeHandle.addEventListener('pointerdown', startDrawerResize);
    }

    return {
        applyLanguageGridSelection,
        bindFullscreenActionControls,
        bindFullscreenInputControls,
        bindFullscreenLanguageControls,
        bindFullscreenNavigationControls,
        closeFullscreenOverlay,
        openFullscreenOverlay,
        refreshFullscreenLanguageSelects,
        scheduleFullscreenTranslate,
        updateFullscreenSourceCurrentLabel,
        updateFullscreenTexts,
        updateLanguageGridCurrentLabel
    };
}
