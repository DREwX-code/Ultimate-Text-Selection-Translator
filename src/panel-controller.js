import { dictionaryExtraControls, dictionarySideAlwaysLabels, dictionaryMessages, dictionaryVisibilityLabels, dictionarySideLabels, formatDictionaryHeading } from './locales/dictionary-locales.js';
import { createDictionaryPanel, wordAtOffset } from './dictionary.js';
import { loadPopupExpanded, savePopupExpanded, loadDictionaryVisible, saveDictionaryVisible, loadDictionarySide, saveDictionarySide, loadDictionarySideAlwaysOpen, saveDictionarySideAlwaysOpen } from './storage.js';
import { getViewport, clampPosition } from './viewport.js';
import { fileMessage } from './locales/file-locales.js';
import { showMobileDictationHelp } from './mobile-dictation.js';

export function createPanelController({
    windowRef,
    documentRef,
    ui,
    languageApi,
    translationApi,
    speechApi,
    dictationApi,
    layoutApi,
    selectionApi,
    themeApi,
    runtimeState,
    setLoaderState,
    eventPathContains,
    writeClipboardText,
    closeOpenMenus = () => {}
}) {
    const {
        translationBox,
        sourceLangSelect,
        targetLangSelect,
        defaultTranslateLangSelect,
        translationText,
        panelSourceText,
        panelSourceLanguageLabel,
        panelTargetLanguageLabel,
        panelSourceCopy,
        panelSourceSpeak,
        panelSourceDictate,
        panelDictate,
        panelLoadingOverlay,
        panelLoadingTitle,
        speakButton,
        speakControl,
        speakTooltip,
        speakTranslated,
        speakOriginal,
        copyButton,
        settingsButton,
        backButton,
        closeButton,
        sourceAutoOption,
        translatorPanel,
        settingsPanel,
        settingsHeader,
        settingsHeaderTitle
    } = ui;
    const {
        getBrowserLanguage,
        getErrors,
        getPanelTexts,
        getSettingsTitle,
        getLoaderTitleByMode,
        getSavedTargetLanguage,
        ensureSelectValue,
        resolveSourceSpeechLanguage,
        resolveSourceDictationLanguage,
        resolveTargetSpeechLanguage,
        getLanguageLabel
    } = languageApi;
    const { translateText } = translationApi;
    const {
        stopSpeaking,
        speak,
        getSpeechState
    } = speechApi;
    const {
        isSupported: isDictationSupported = () => false,
        toggleDictation = () => false,
        stopDictation = () => false
    } = dictationApi || {};
    const { placeBoxAtSelection, restorePopupOverflow = () => {} } = layoutApi;
    const {
        hideSelectionBubble,
        hideBubbleCloseMenu,
        scheduleSelectionBubbleUpdate
    } = selectionApi;
    const {
        showCopyFeedback
    } = themeApi;
    const {
        getCurrentSelectedText,
        setCurrentSelectedText,
        getCurrentTranslatedText,
        setCurrentTranslatedText,
        getCurrentResolvedTargetLanguage,
        setCurrentResolvedTargetLanguage,
        setDetectedSourceLanguage,
        getDetectedSourceLanguage
    } = runtimeState;
    let panelTranslateRequestId = 0;
    let cancelTranslation = () => {};
    let sourceEditTimer = 0;
    let translatedTextIsManual = false;
    let lastPanelEditable = translationText;
    let sourceTextIsComposing = false;
    let translationTextIsComposing = false;
    const savedCaretPositions = new WeakMap();
    const retry = documentRef.createElement('button');
    const panelSourceClear = translationBox.querySelector('#panelSourceClear');
    let dictionaryHasEntries = false;
    let autoExpandWanted = false;
    let dictionarySideOpen = loadDictionarySideAlwaysOpen();
    const dictionary = createDictionaryPanel({ documentRef, container: translatorPanel, getLanguage: () => languageApi.getUiLanguage?.() || getBrowserLanguage(), speechApi, speakerId: 'panel-dictionary', isEnabled: () => loadDictionaryVisible('popup'), getSourceLanguage: () => sourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : sourceLangSelect.value, getTargetLanguage: () => languageApi.getUiLanguage?.() || getBrowserLanguage(), getWordTargetLanguage: () => resolveTargetSpeechLanguage(targetLangSelect.value, getCurrentResolvedTargetLanguage()), translateDictionary: translationApi.translateDictionary, onResultsChange: handleDictionaryResults });
    const dictionaryButton = documentRef.createElement('button');
    dictionaryButton.type = 'button';
    dictionaryButton.className = 'utst-dictionary-toggle';
    dictionaryButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"/></svg>';
    panelDictate.before(dictionaryButton);
    const expandButton = documentRef.createElement('button');
    expandButton.type = 'button';
    expandButton.className = 'utst-popup-expand';
    expandButton.hidden = true;
    expandButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
    translationBox.querySelector('.utst-dictionary').appendChild(expandButton);
    const expandedSetting = documentRef.createElement('label');
    expandedSetting.className = 'utst-toggle-row utst-popup-expanded-setting';
    const expandedCheckbox = documentRef.createElement('input');
    expandedCheckbox.type = 'checkbox';
    expandedCheckbox.checked = loadPopupExpanded();
    const dictionarySettingTitle = documentRef.createElement('div');
    dictionarySettingTitle.className = 'utst-dictionary-setting-title';
    const expandedLabel = documentRef.createElement('span');
    expandedSetting.append(expandedCheckbox, expandedLabel);
    const visibilitySettings = ['popup', 'panel'].map(surface => {
        const row = documentRef.createElement('label'); row.className = 'utst-toggle-row utst-dictionary-visibility';
        const input = documentRef.createElement('input'); input.type = 'checkbox'; input.checked = loadDictionaryVisible(surface);
        const label = documentRef.createElement('span'); row.append(input, label);
        input.addEventListener('change', () => {
            saveDictionaryVisible(surface, input.checked);
            documentRef.dispatchEvent(new windowRef.Event('utst-dictionary-visibility-change'));
        });
        return { row, input, label };
    });
    const sideSetting = documentRef.createElement('label'); sideSetting.className = 'utst-toggle-row utst-dictionary-side-setting';
    const sideCheckbox = documentRef.createElement('input'); sideCheckbox.type = 'checkbox'; sideCheckbox.checked = loadDictionarySide();
    const sideLabel = documentRef.createElement('span'); sideLabel.id = 'utstDictionarySideLabel'; sideSetting.append(sideCheckbox, sideLabel);
    const sideAlwaysSetting = documentRef.createElement('label'); sideAlwaysSetting.className = 'utst-toggle-row utst-dictionary-side-always-setting';
    const sideAlwaysCheckbox = documentRef.createElement('input'); sideAlwaysCheckbox.type = 'checkbox'; sideAlwaysCheckbox.checked = loadDictionarySideAlwaysOpen();
    const sideAlwaysLabel = documentRef.createElement('span'); sideAlwaysSetting.append(sideAlwaysCheckbox, sideAlwaysLabel);
    const sideGroup = documentRef.createElement('div'); sideGroup.className = 'utst-dictionary-side-group';
    sideGroup.setAttribute('role', 'group'); sideGroup.setAttribute('aria-labelledby', sideLabel.id);
    sideGroup.append(sideSetting, sideAlwaysSetting);
    function syncDictionarySide() {
        const enabled = loadDictionarySide() && loadDictionaryVisible('popup');
        sideAlwaysCheckbox.disabled = !enabled;
        sideAlwaysSetting.classList.toggle('utst-dictionary-side-setting-disabled', !enabled);
        translationBox.classList.toggle('utst-dictionary-side', enabled && dictionarySideOpen);
        translationBox.classList.toggle('utst-dictionary-side-closed', enabled && !dictionarySideOpen);
        translationBox.classList.toggle('utst-dictionary-below', !loadDictionarySide() && loadDictionaryVisible('popup'));
        dictionaryButton.hidden = !enabled;
        if (enabled && translationBox.classList.contains('utst-popup-expanded')) setPopupExpanded(false);
        updateExpandLabels();
        windowRef.requestAnimationFrame(updateExpandAvailability);
    }
    sideCheckbox.addEventListener('change', () => { saveDictionarySide(sideCheckbox.checked); dictionarySideOpen = loadDictionarySideAlwaysOpen(); syncDictionarySide(); });
    sideAlwaysCheckbox.addEventListener('change', () => { saveDictionarySideAlwaysOpen(sideAlwaysCheckbox.checked); dictionarySideOpen = sideAlwaysCheckbox.checked; syncDictionarySide(); });
    documentRef.addEventListener('utst-dictionary-visibility-change', syncDictionarySide);
    syncDictionarySide();
    settingsPanel.querySelector('#panelTheme').after(dictionarySettingTitle, ...visibilitySettings.map(item => item.row), sideGroup, expandedSetting);
    const sectionPicker = documentRef.createElement('div');
    sectionPicker.className = 'utst-settings-section-picker';
    const sectionTrigger = documentRef.createElement('button');
    sectionTrigger.type = 'button';
    sectionTrigger.className = 'utst-settings-section-trigger';
    sectionTrigger.setAttribute('aria-haspopup', 'menu');
    sectionTrigger.setAttribute('aria-expanded', 'false');
    sectionTrigger.innerHTML = '<span class="utst-settings-section-icon" aria-hidden="true"></span><span class="utst-settings-section-current"></span><svg class="utst-settings-section-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
    const sectionMenu = documentRef.createElement('div');
    sectionMenu.className = 'utst-settings-section-menu';
    sectionMenu.setAttribute('role', 'menu');
    sectionMenu.hidden = true;
    sectionPicker.append(sectionTrigger, sectionMenu);
    const sections = Array.from(settingsPanel.querySelectorAll('.utst-settings-card'));
    const sectionHeadings = sections.map(section => section.querySelector('.utst-settings-section-title'));
    const sectionIcons = [
        '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
        '<path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.3-3h1.7A3.3 3.3 0 0 0 21 11.4 8.6 8.6 0 0 0 12 3Z"/><circle cx="7.8" cy="11" r=".8"/><circle cx="10" cy="7.5" r=".8"/><circle cx="14" cy="7.5" r=".8"/><circle cx="17" cy="10.5" r=".8"/>',
        '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M7 9h1M11 9h1M15 9h1M7 12h1M11 12h1M15 12h1M8 15.5h8"/>',
        '<path d="M5 5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4 3v-3H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M8 10h8M8 13h5"/>',
        '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
    ];
    const iconMarkup = index => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sectionIcons[index] || sectionIcons[4]}</svg>`;
    const sectionItems = sections.map((section, index) => {
        const item = documentRef.createElement('button');
        item.type = 'button';
        item.className = 'utst-settings-section-item';
        item.setAttribute('role', 'menuitemradio');
        item.innerHTML = `<span class="utst-settings-section-item-icon">${iconMarkup(index)}</span><span class="utst-settings-section-item-label"></span><svg class="utst-settings-section-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>`;
        item.addEventListener('click', () => {
            closeOpenMenus();
            setSectionMenuOpen(false);
            settingsPanel.scrollTop += section.getBoundingClientRect().top - settingsPanel.getBoundingClientRect().top - 8;
            syncSettingsSectionFromScroll();
            sectionTrigger.focus({ preventScroll: true });
        });
        sectionMenu.appendChild(item);
        return item;
    });
    settingsHeader.appendChild(sectionPicker);
    let currentSection = 0;
    function setSectionMenuOpen(open) {
        sectionMenu.hidden = !open;
        sectionTrigger.setAttribute('aria-expanded', String(open));
    }
    function updateCurrentSettingsSection(index) {
        currentSection = index;
        const title = sectionHeadings[index]?.textContent.trim() || '';
        sectionTrigger.querySelector('.utst-settings-section-current').textContent = title;
        sectionTrigger.querySelector('.utst-settings-section-icon').innerHTML = iconMarkup(index);
        sectionTrigger.setAttribute('aria-label', `${settingsHeaderTitle.textContent.trim()} : ${title}`);
        sectionItems.forEach((item, itemIndex) => item.setAttribute('aria-checked', String(itemIndex === index)));
    }
    function syncSettingsSectionLabels() {
        sectionItems.forEach((item, index) => { item.querySelector('.utst-settings-section-item-label').textContent = sectionHeadings[index]?.textContent.trim() || ''; });
        sectionMenu.setAttribute('aria-label', settingsHeaderTitle.textContent.trim());
        updateCurrentSettingsSection(currentSection);
    }
    function syncSettingsSectionFromScroll() {
        if (settingsPanel.parentElement !== translationBox || settingsPanel.style.display === 'none') return;
        const panelTop = settingsPanel.getBoundingClientRect().top;
        let current = 0;
        sections.forEach((section, index) => {
            if (section.getBoundingClientRect().top <= panelTop + 28) current = index;
        });
        if (settingsPanel.scrollTop > 0 && settingsPanel.scrollTop + settingsPanel.clientHeight >= settingsPanel.scrollHeight - 2) current = sections.length - 1;
        updateCurrentSettingsSection(current);
    }
    sectionTrigger.addEventListener('click', () => {
        if (sectionMenu.hidden) closeOpenMenus();
        setSectionMenuOpen(sectionMenu.hidden);
    });
    sectionTrigger.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !sectionMenu.hidden) {
            event.preventDefault(); event.stopPropagation(); setSectionMenuOpen(false); return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
        event.preventDefault();
        setSectionMenuOpen(true);
        sectionItems[event.key === 'ArrowDown' ? 0 : sectionItems.length - 1]?.focus();
    });
    sectionMenu.addEventListener('keydown', event => {
        if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); setSectionMenuOpen(false); sectionTrigger.focus(); return; }
        if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const index = sectionItems.indexOf(sectionMenu.getRootNode().activeElement);
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? sectionItems.length - 1 : (index + (event.key === 'ArrowDown' ? 1 : -1) + sectionItems.length) % sectionItems.length;
        sectionItems[next]?.focus();
    });
    documentRef.addEventListener('click', event => { if (!eventPathContains(event, sectionPicker)) setSectionMenuOpen(false); });
    settingsPanel.addEventListener('scroll', syncSettingsSectionFromScroll, { passive: true });
    const sectionLabelObserver = new windowRef.MutationObserver(syncSettingsSectionLabels);
    sectionHeadings.filter(Boolean).forEach(heading => sectionLabelObserver.observe(heading, { childList: true, characterData: true, subtree: true }));
    sectionLabelObserver.observe(settingsHeaderTitle, { childList: true, characterData: true, subtree: true });
    syncSettingsSectionLabels();
    function updateExpandLabels() {
        const lang = String(languageApi.getUiLanguage?.() || getBrowserLanguage()).toLowerCase().split('-')[0];
        const [setting, expand, collapse, openDictionary, closeDictionary] = dictionaryExtraControls[lang] || dictionaryExtraControls.en;
        const expanded = translationBox.classList.contains('utst-popup-expanded');
        dictionarySettingTitle.textContent = formatDictionaryHeading((dictionaryMessages[lang] || dictionaryMessages.en)[0], lang);
        const sideMode = loadDictionarySide() && loadDictionaryVisible('popup');
        const sideLabelText = dictionarySideOpen ? closeDictionary : openDictionary;
        dictionaryButton.title = sideLabelText;
        dictionaryButton.setAttribute('aria-label', sideLabelText);
        dictionaryButton.setAttribute('aria-expanded', String(dictionarySideOpen));

        visibilitySettings.forEach((item, index) => { item.label.textContent = (dictionaryVisibilityLabels[lang] || dictionaryVisibilityLabels.en)[index]; });

        sideLabel.textContent = dictionarySideLabels[lang] || dictionarySideLabels.en;
        sideAlwaysLabel.textContent = dictionarySideAlwaysLabels[lang] || dictionarySideAlwaysLabels.en;
        expandedLabel.textContent = setting;
        expandButton.title = sideMode ? sideLabelText : expanded ? collapse : expand;
        expandButton.setAttribute('aria-label', expandButton.title);
        expandButton.setAttribute('aria-expanded', String(sideMode ? dictionarySideOpen : expanded));
    }
    let pendingExpandedSetting = null;
    function handleDictionaryResults(hasEntries) {
        dictionaryHasEntries = hasEntries;
        windowRef.requestAnimationFrame(updateExpandAvailability);
    }
    function updateExpandAvailability() {
        const expanded = translationBox.classList.contains('utst-popup-expanded');
        if (loadDictionarySide() && loadDictionaryVisible('popup')) {
            expandButton.hidden = !dictionarySideOpen || translationBox.style.display !== 'block';
            return;
        }
        if (translationBox.style.display !== 'block') { expandButton.hidden = true; return; }
        if (!dictionaryHasEntries) { expandButton.hidden = !expanded; return; }
        const extra = translatorPanel.scrollHeight - translatorPanel.clientHeight;
        expandButton.hidden = !expanded && extra <= 8;
        if (!expanded && !expandButton.hidden && autoExpandWanted) {
            autoExpandWanted = false;
            setPopupExpanded(true);
        }
    }
    const dictionaryObserver = new windowRef.MutationObserver(() => windowRef.requestAnimationFrame(updateExpandAvailability));
    dictionaryObserver.observe(translationBox.querySelector('.utst-dictionary-results'), { childList: true, subtree: true, characterData: true });
    function setPopupExpanded(expanded, reposition = true) {
        if (loadDictionarySide() && loadDictionaryVisible('popup')) expanded = false;
        const rect = translationBox.getBoundingClientRect();
        const wasExpanded = translationBox.classList.contains('utst-popup-expanded');
        if (expanded && !wasExpanded && translationBox.style.display === 'block') {
            const extra = Math.max(0, translatorPanel.scrollHeight - translatorPanel.clientHeight);
            if (!dictionaryHasEntries || extra <= 8) { updateExpandAvailability(); return; }
            translationBox.style.setProperty('--utst-expanded-popup-height', `${Math.ceil(rect.height + Math.min(extra, 220))}px`);
            const targetWrap = translationBox.querySelector('#translationTextWrap');
            const sourceSection = translationBox.querySelector('#panelSourceSection');
            translationBox.style.setProperty('--utst-collapsed-target-height', `${targetWrap.getBoundingClientRect().height}px`);
            translationBox.style.setProperty('--utst-collapsed-source-height', `${sourceSection.getBoundingClientRect().height}px`);
        }
        translationBox.classList.toggle('utst-popup-expanded', expanded);
        updateExpandLabels();
        windowRef.requestAnimationFrame(updateExpandAvailability);
        if (!reposition || translationBox.style.display !== 'block') return;
        const view = getViewport(windowRef);
        const position = clampPosition(rect.left + windowRef.scrollX, rect.top + windowRef.scrollY,
            translationBox.offsetWidth, translationBox.offsetHeight, view, 10);
        translationBox.style.left = `${position.left}px`;
        translationBox.style.top = `${position.top}px`;
    }
    function toggleDictionarySide() {
        const rect = translationBox.getBoundingClientRect();
        dictionarySideOpen = !dictionarySideOpen;
        syncDictionarySide();
        if (translationBox.style.display !== 'block') return;
        const position = clampPosition(rect.left + windowRef.scrollX, rect.top + windowRef.scrollY,
            translationBox.offsetWidth, translationBox.offsetHeight, getViewport(windowRef), 10);
        translationBox.style.left = `${position.left}px`;
        translationBox.style.top = `${position.top}px`;
    }
    dictionaryButton.addEventListener('click', toggleDictionarySide);
    expandButton.addEventListener('click', () => {
        if (loadDictionarySide() && loadDictionaryVisible('popup')) { toggleDictionarySide(); return; }
        autoExpandWanted = false; setPopupExpanded(!translationBox.classList.contains('utst-popup-expanded'));
    });
    expandedCheckbox.addEventListener('change', () => {
        savePopupExpanded(expandedCheckbox.checked);
        pendingExpandedSetting = expandedCheckbox.checked;
    });
    updateExpandLabels();
    retry.type = 'button';
    retry.className = 'utst-panel-retry';
    retry.textContent = '↻';
    retry.title = fileMessage(languageApi.getUiLanguage?.() || getBrowserLanguage(), 'Retry');
    retry.setAttribute('aria-label', retry.title);
    retry.hidden = true;
    translationText.after(retry);
    retry.addEventListener('click', handleLanguageChange);
    translationText.tabIndex = 0;
    translationText.setAttribute('dir', 'auto');
    translationText.setAttribute('aria-live', 'polite');

    function readEditorText(element) {
        return element.tagName === 'TEXTAREA' ? element.value : element.textContent;
    }

    function writeEditorText(element, text) {
        if (element.tagName === 'TEXTAREA') element.value = text;
        else element.textContent = text;
    }

    function isRangeInElement(range, element) {
        if (!range || !element) return false;
        const includes = node => node === element || element.contains(node);
        return includes(range.startContainer) && includes(range.endContainer);
    }

    function getRangeOffsets(element, range) {
        if (!isRangeInElement(range, element)) return null;
        const beforeStart = documentRef.createRange();
        beforeStart.selectNodeContents(element);
        beforeStart.setEnd(range.startContainer, range.startOffset);
        const beforeEnd = documentRef.createRange();
        beforeEnd.selectNodeContents(element);
        beforeEnd.setEnd(range.endContainer, range.endOffset);
        return { start: beforeStart.toString().length, end: beforeEnd.toString().length };
    }

    function rememberCaretPosition(element) {
        if (element.tagName === 'TEXTAREA') return;
        const selection = windowRef.getSelection();
        const offsets = selection?.rangeCount ? getRangeOffsets(element, selection.getRangeAt(0)) : null;
        if (offsets) savedCaretPositions.set(element, offsets);
    }

    function setContenteditableCaret(element, offset) {
        const textNode = element.firstChild || element.appendChild(documentRef.createTextNode(''));
        const range = documentRef.createRange();
        range.setStart(textNode, Math.min(offset, textNode.textContent.length));
        range.collapse(true);
        const selection = windowRef.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
    }

    function captureContenteditableInsertion(element) {
        if (element.tagName === 'TEXTAREA') {
            const initialText = element.value;
            return transcript => {
                const separator = initialText && !/\s$/.test(initialText) ? ' ' : '';
                element.value = `${initialText}${separator}${transcript}`;
                element.scrollTop = element.scrollHeight;
                element.dispatchEvent(new Event('input', { bubbles: true }));
            };
        }
        const text = element.textContent || '';
        const selection = windowRef.getSelection();
        const activeOffsets = selection?.rangeCount ? getRangeOffsets(element, selection.getRangeAt(0)) : null;
        const savedOffsets = savedCaretPositions.get(element);
        const offsets = activeOffsets || savedOffsets || { start: text.length, end: text.length };
        const start = Math.max(0, Math.min(text.length, offsets.start));
        const end = Math.max(start, Math.min(text.length, offsets.end));
        const prefix = text.slice(0, start);
        const suffix = text.slice(end);
        const followEnd = end === text.length;
        return transcript => {
            element.textContent = `${prefix}${transcript}${suffix}`;
            const caretOffset = prefix.length + transcript.length;
            element.focus({ preventScroll: true });
            setContenteditableCaret(element, caretOffset);
            savedCaretPositions.set(element, { start: caretOffset, end: caretOffset });
            if (followEnd) windowRef.requestAnimationFrame(() => { element.scrollTop = element.scrollHeight; });
            element.dispatchEvent(new Event('input', { bubbles: true }));
        };
    }

    function togglePanelDictation(element, targetId, language, buttonEl) {
        if (!element || buttonEl?.disabled) return;
        if (!isDictationSupported()) {
            if (isMobileEditor()) showMobileDictationHelp(element, languageApi.getUiLanguage?.() || getBrowserLanguage());
            return;
        }
        const writeTranscript = captureContenteditableInsertion(element);
        const mobile = isMobileEditor();
        toggleDictation({
            targetId,
            language,
            onTranscript: writeTranscript,
            continuous: !mobile,
            onError: () => { if (mobile) showMobileDictationHelp(element, languageApi.getUiLanguage?.() || getBrowserLanguage(), 'error'); },
            restartOnEnd: !mobile
        });
    }

    function getAutoLanguageLabel() {
        return getPanelTexts().autoLabel || 'Detect';
    }

    function syncCompactLanguageLabels() {
        const detected = getDetectedSourceLanguage();
        const sourceCode = sourceLangSelect.value || 'auto';
        const detectedLabel = detected && detected !== 'auto' ? getLanguageLabel(detected) : '';
        const sourceLabel = sourceCode === 'auto'
            ? `${getAutoLanguageLabel()} (${detectedLabel || '…'})`
            : getLanguageLabel(sourceCode);
        if (sourceAutoOption) {
            sourceAutoOption.textContent = sourceLabel;
            sourceAutoOption.label = sourceLabel;
        }
        const sourceTrigger = documentRef.getElementById('sourceLangTrigger');
        if (sourceTrigger) sourceTrigger.setAttribute('aria-label', sourceLabel);
        if (panelSourceLanguageLabel) panelSourceLanguageLabel.textContent = sourceLabel;
        const targetCode = targetLangSelect.value || getCurrentResolvedTargetLanguage();
        const targetLabel = getLanguageLabel(targetCode);
        if (panelTargetLanguageLabel) panelTargetLanguageLabel.textContent = targetLabel;
        const targetTrigger = documentRef.getElementById('targetLangTrigger');
        if (targetTrigger) targetTrigger.setAttribute('aria-label', targetLabel);
    }

    function syncPanelLoadingTitle() {
        if (panelLoadingTitle) {
            panelLoadingTitle.textContent = getLoaderTitleByMode(
                panelLoadingOverlay && panelLoadingOverlay.dataset.mode ? panelLoadingOverlay.dataset.mode : 'translate'
            );
        }
    }

    function setPanelLoading(active, mode = 'translate') {
        setLoaderState(panelLoadingOverlay, panelLoadingTitle, active, mode);
    }

    function runPanelTranslation(text, sourceLang, targetLang, callback, position, loadingMode = 'translate') {
        const requestId = ++panelTranslateRequestId;
        cancelTranslation();
        retry.hidden = true;
        setCurrentTranslatedText('');
        setPanelLoading(true, loadingMode);
        cancelTranslation = translateText(text, sourceLang, targetLang, (translation, pos, resolvedTargetLang, error) => {
            if (requestId !== panelTranslateRequestId) return;
            setPanelLoading(false, loadingMode);
            if (error) {
                writeEditorText(translationText, error.message);
                translatedTextIsManual = false;
                retry.hidden = false;
                return;
            }
            dictionary.refreshSource();
            callback(translation, pos, resolvedTargetLang);
        }, position);
    }

    function isMobileEditor() {
        return windowRef.matchMedia?.('(pointer: coarse), (max-width: 640px)').matches === true;
    }

    function cancelMobileTranslationWhileEditing() {
        if (!isMobileEditor()) return;
        cancelTranslation();
        panelTranslateRequestId++;
        setPanelLoading(false);
        retry.hidden = true;
    }

    function updateTranslatorTexts() {
        dictionary.refresh();
        updateExpandLabels();
        const {
            autoLabel,
            dragHandleLabel,
            listenTranslated,
            listenOriginal
        } = getPanelTexts();
        if (sourceAutoOption) sourceAutoOption.textContent = autoLabel;
        if (speakTranslated) speakTranslated.querySelector('span').textContent = listenTranslated;
        if (speakOriginal) speakOriginal.querySelector('span').textContent = listenOriginal;
        const dragLabelEl = translationBox.querySelector('#dragHandle [data-utst-drag-label]');
        if (dragLabelEl) dragLabelEl.textContent = dragHandleLabel;
        syncCompactLanguageLabels();
    }

    function updateNoTextErrorMessage(previousErrors) {
        if (translationText && previousErrors && readEditorText(translationText) === previousErrors.noText) {
            writeEditorText(translationText, getErrors().noText);
        }
    }

    function openTranslationPanelForText(selectedText, selectionPosition) {
        dictionarySideOpen = loadDictionarySideAlwaysOpen();
        syncDictionarySide();
        setPopupExpanded(false, false);
        dictionary.clear();
        autoExpandWanted = loadPopupExpanded();
        restorePopupOverflow();
        stopSpeaking();
        stopDictation();
        sourceLangSelect.value = 'auto';
        setDetectedSourceLanguage('auto');
        translatedTextIsManual = false;
        if (panelSourceText) writeEditorText(panelSourceText, (selectedText || '').trim());
        syncCompactLanguageLabels();

        if (translatorPanel) translatorPanel.style.display = 'block';
        if (settingsPanel) settingsPanel.style.display = 'none';
        if (settingsHeader) settingsHeader.style.display = 'none';
        translationBox.classList.remove('utst-settings-open');

        hideSelectionBubble();
        hideBubbleCloseMenu();

        const text = (selectedText || '').trim();
        if (!text) {
            const scrollX = windowRef.scrollX || documentRef.documentElement.scrollLeft || 0;
            const scrollY = windowRef.scrollY || documentRef.documentElement.scrollTop || 0;
            cancelTranslation();
            panelTranslateRequestId++;
            setPanelLoading(false);
            writeEditorText(translationText, getErrors().noText);
            translatedTextIsManual = false;
            translationBox.style.display = 'block';
            setCurrentSelectedText('');
            setCurrentTranslatedText('');
            retry.hidden = true;
            placeBoxAtSelection({ x: scrollX + 10, y: scrollY + 10 });
            translationBox.style.opacity = '1';
            translationBox.style.transform = 'translateY(0)';
            return;
        }

        setCurrentSelectedText(text);

        const savedTargetLang = getSavedTargetLanguage();
        const targetLangForSession = ensureSelectValue(targetLangSelect, savedTargetLang);
        ensureSelectValue(defaultTranslateLangSelect, savedTargetLang);
        syncCompactLanguageLabels();
        dictionary.search(text);

        const fallbackPosition = selectionPosition && Number.isFinite(selectionPosition.x) && Number.isFinite(selectionPosition.y)
            ? selectionPosition
            : { x: 0, y: 0 };

        writeEditorText(translationText, '');
        translatedTextIsManual = false;
        translationBox.style.display = 'block';
        placeBoxAtSelection(fallbackPosition);
        translationBox.style.opacity = '1';
        translationBox.style.transform = 'translateY(0)';

        runPanelTranslation(text, 'auto', targetLangForSession, (translation, pos, resolvedTargetLang) => {
            setCurrentTranslatedText(translation);
            writeEditorText(translationText, translation);
            translatedTextIsManual = false;
            setCurrentResolvedTargetLanguage(resolvedTargetLang || getCurrentResolvedTargetLanguage());
            syncCompactLanguageLabels();
            placeBoxAtSelection(pos || fallbackPosition);
            hideSelectionBubble();
        }, fallbackPosition, 'translate');
    }

    function handleLanguageChange(keepMobileDictation = false) {
        stopSpeaking();
        if (keepMobileDictation !== true) stopDictation();
        const targetVal = targetLangSelect.value;
        setCurrentResolvedTargetLanguage(targetVal === 'navigator' ? getBrowserLanguage() : targetVal);

        const sourceVal = sourceLangSelect.value;
        if (sourceVal !== 'auto') {
            setDetectedSourceLanguage(sourceVal);
        }
        syncCompactLanguageLabels();

        if (getCurrentSelectedText()) {
            runPanelTranslation(getCurrentSelectedText(), sourceVal, targetVal, (translation, pos, resolvedTargetLang) => {
                setCurrentTranslatedText(translation);
                writeEditorText(translationText, translation);
                translatedTextIsManual = false;
                setCurrentResolvedTargetLanguage(resolvedTargetLang || getCurrentResolvedTargetLanguage());
                syncCompactLanguageLabels();
            }, { x: parseFloat(translationBox.style.left), y: parseFloat(translationBox.style.top) }, 'language');
        }
    }

    function bindPanelActionControls() {
        translationBox.addEventListener('keydown', event => {
            if (event.key === 'Escape') { event.stopPropagation(); closeTranslationBoxFromOutside(); }
        });
        sourceLangSelect.addEventListener('change', () => {
            promoteManualTranslationToSource(sourceLangSelect.value);
            dictionary.reload();
            handleLanguageChange();
        });
        targetLangSelect.addEventListener('change', () => {
            ensureSelectValue(targetLangSelect, targetLangSelect.value);
            dictionary.reload();
            promoteManualTranslationToSource();
            handleLanguageChange();
        });

        [panelSourceText, translationText].filter(Boolean).forEach(element => {
            element.addEventListener('focus', () => {
                lastPanelEditable = element;
                rememberCaretPosition(element);
            });
            element.addEventListener('pointerup', () => rememberCaretPosition(element));
            element.addEventListener('keyup', () => rememberCaretPosition(element));
        });
        documentRef.addEventListener('selectionchange', () => {
            const selection = windowRef.getSelection();
            if (!selection?.rangeCount) return;
            [panelSourceText, translationText].filter(Boolean).forEach(element => {
                if (!isRangeInElement(selection.getRangeAt(0), element)) return;
                lastPanelEditable = element;
                rememberCaretPosition(element);
            });
        });

        function handleSourceTextInput() {
            dictionary.clear();
            cancelMobileTranslationWhileEditing();
            const editedText = readEditorText(panelSourceText).trim();
            setCurrentSelectedText(editedText);
            windowRef.clearTimeout(sourceEditTimer);
            if (!editedText) {
                cancelTranslation();
                panelTranslateRequestId++;
                setCurrentTranslatedText('');
                writeEditorText(translationText, '');
                sourceLangSelect.value = 'auto';
                setDetectedSourceLanguage('auto');
                translatedTextIsManual = false;
                syncCompactLanguageLabels();
                return;
            }
            sourceEditTimer = windowRef.setTimeout(() => handleLanguageChange(isMobileEditor()), 360);
        }

        function handleTranslationTextInput() {
            dictionary.clear();
            cancelMobileTranslationWhileEditing();
            if (isMobileEditor()) windowRef.clearTimeout(sourceEditTimer);
            setCurrentTranslatedText(readEditorText(translationText).trim());
            translatedTextIsManual = true;
        }

        [panelSourceText, translationText].filter(Boolean).forEach(element => {
            element.addEventListener('beforeinput', event => {
                cancelMobileTranslationWhileEditing();
                if (isMobileEditor() && event.isTrusted) stopDictation();
            });
        });

        function lookupWordInEditor(element, translated = false) {
            const text = readEditorText(element);
            let offset;
            if (element.tagName === 'TEXTAREA') offset = element.selectionStart;
            else {
                const selection = element.getRootNode().getSelection?.() || windowRef.getSelection();
                const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
                offset = range ? getRangeOffsets(element, range)?.start : null;
            }
            const wordLanguage = translated ? resolveTargetSpeechLanguage(targetLangSelect.value, getCurrentResolvedTargetLanguage()) : (sourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : sourceLangSelect.value);
            const word = wordAtOffset(text, offset, wordLanguage);
            if (!word) return;
            if (!translated) { dictionary.search(word); return; }
            dictionary.search(word, {
                getSourceLanguage: () => resolveTargetSpeechLanguage(targetLangSelect.value, getCurrentResolvedTargetLanguage()),
                getWordTargetLanguage: () => {
                    const source = sourceLangSelect.value === 'auto' ? getDetectedSourceLanguage() : sourceLangSelect.value;
                    return source && source !== 'auto' ? source : (languageApi.getUiLanguage?.() || getBrowserLanguage());
                }
            });
        }
        [panelSourceText, translationText].filter(Boolean).forEach(element => {
            const lookup = () => lookupWordInEditor(element, element === translationText);
            element.addEventListener('click', lookup);
            element.addEventListener('keyup', event => { if (event.key === 'Enter') lookup(); });
        });

        if (panelSourceText) {
            panelSourceText.addEventListener('compositionstart', () => {
                sourceTextIsComposing = true;
                cancelMobileTranslationWhileEditing();
            });
            panelSourceText.addEventListener('compositionend', () => {
                sourceTextIsComposing = false;
                handleSourceTextInput();
            });
            panelSourceText.addEventListener('input', () => {
                if (!sourceTextIsComposing) handleSourceTextInput();
            });
        }

        translationText.addEventListener('compositionstart', () => {
            translationTextIsComposing = true;
            cancelMobileTranslationWhileEditing();
        });
        translationText.addEventListener('compositionend', () => {
            translationTextIsComposing = false;
            handleTranslationTextInput();
        });
        translationText.addEventListener('input', () => {
            if (!translationTextIsComposing) handleTranslationTextInput();
        });

        function promoteManualTranslationToSource(sourceLanguage = null) {
            if (!translatedTextIsManual) return false;
            const manualText = readEditorText(translationText).trim();
            if (!manualText) return false;
            const nextSourceLanguage = sourceLanguage || getCurrentResolvedTargetLanguage() || getBrowserLanguage();
            ensureSelectValue(sourceLangSelect, nextSourceLanguage);
            setDetectedSourceLanguage(nextSourceLanguage);
            setCurrentSelectedText(manualText);
            setCurrentTranslatedText('');
            if (panelSourceText) writeEditorText(panelSourceText, manualText);
            writeEditorText(translationText, '');
            translatedTextIsManual = false;
            syncCompactLanguageLabels();
            return true;
        }

        let panelSwapRotation = 0;
        const panelSwapBtn = ui.panelSwap;
        if (panelSwapBtn) {
            panelSwapBtn.addEventListener('click', () => {
                const src = sourceLangSelect.value;
                const tgt = targetLangSelect.value;
                const detected = getDetectedSourceLanguage();
                const actualSource = src === 'auto'
                    ? ((detected && detected !== 'auto') ? detected : getBrowserLanguage())
                    : src;
                const actualTarget = tgt === 'navigator' ? getCurrentResolvedTargetLanguage() : tgt;
                const originalText = getCurrentSelectedText();
                const translatedTextValue = getCurrentTranslatedText();

                ensureSelectValue(sourceLangSelect, actualTarget);
                ensureSelectValue(targetLangSelect, actualSource);
                setDetectedSourceLanguage(sourceLangSelect.value);

                if (translatedTextValue) {
                    setCurrentSelectedText(translatedTextValue);
                    if (panelSourceText) writeEditorText(panelSourceText, translatedTextValue);
                    setCurrentTranslatedText(originalText);
                    writeEditorText(translationText, originalText);
                }
                translatedTextIsManual = false;

                panelSwapRotation += 180;
                panelSwapBtn.querySelector('svg').style.setProperty('--utst-panel-swap-rot', `${panelSwapRotation}deg`);
                handleLanguageChange();
            });
        }

        function setSpeakMenuOpen(open) {
            if (!speakTooltip || !speakControl) return;
            speakControl.classList.toggle('utst-speak-menu-open', open);
            speakButton.setAttribute('aria-expanded', String(open));
        }

        speakButton.addEventListener('click', (e) => {
            e.stopPropagation();
            const { playing, speakerId } = getSpeechState();
            const isCompactPopup = windowRef.matchMedia?.('(pointer: coarse), (max-width: 640px)').matches;
            if (isCompactPopup) {
                if (playing && speakerId === 'panel-translated') {
                    stopSpeaking();
                    return;
                }
                if (!getCurrentTranslatedText()) return;
                speak(
                    getCurrentTranslatedText(),
                    resolveTargetSpeechLanguage(targetLangSelect.value, getCurrentResolvedTargetLanguage()),
                    'panel-translated'
                );
                return;
            }
            if (playing && (speakerId === 'panel-original' || speakerId === 'panel-translated')) {
                setSpeakMenuOpen(false);
                stopSpeaking();
                return;
            }
            setSpeakMenuOpen(!speakControl?.classList.contains('utst-speak-menu-open'));
        });

        speakTranslated.addEventListener('click', (e) => {
            e.stopPropagation();
            setSpeakMenuOpen(false);
            if (getCurrentTranslatedText()) {
                const langForSpeech = resolveTargetSpeechLanguage(
                    targetLangSelect ? targetLangSelect.value : getCurrentResolvedTargetLanguage(),
                    getCurrentResolvedTargetLanguage()
                );
                speak(getCurrentTranslatedText(), langForSpeech, 'panel-translated');
            }
        });

        speakOriginal.addEventListener('click', (e) => {
            e.stopPropagation();
            setSpeakMenuOpen(false);
            if (getCurrentSelectedText()) {
                speak(
                    getCurrentSelectedText(),
                    resolveSourceSpeechLanguage(sourceLangSelect ? sourceLangSelect.value : 'auto'),
                    'panel-original'
                );
            }
        });

        translationBox.addEventListener('pointerdown', event => {
            if (!eventPathContains(event, speakControl)) setSpeakMenuOpen(false);
        });

        if (panelSourceSpeak) panelSourceSpeak.addEventListener('click', (event) => {
            event.stopPropagation();
            const { playing, speakerId } = getSpeechState();
            if (playing && speakerId === 'panel-original') {
                stopSpeaking();
                return;
            }
            if (getCurrentSelectedText()) {
                speak(getCurrentSelectedText(), resolveSourceSpeechLanguage(sourceLangSelect.value), 'panel-original');
            }
        });

        if (panelSourceDictate) panelSourceDictate.addEventListener('click', () => {
            togglePanelDictation(
                panelSourceText,
                'panel-source',
                resolveSourceDictationLanguage(sourceLangSelect.value, getDetectedSourceLanguage()),
                panelSourceDictate
            );
        });

        if (panelSourceClear) panelSourceClear.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            stopDictation('panel-source');
            writeEditorText(panelSourceText, '');
            panelSourceText.focus({ preventScroll: true });
            panelSourceText.dispatchEvent(new Event('input', { bubbles: true }));
        });

        if (panelDictate) panelDictate.addEventListener('click', () => {
            const target = lastPanelEditable === panelSourceText ? panelSourceText : translationText;
            const isSource = target === panelSourceText;
            togglePanelDictation(
                target,
                isSource ? 'panel-source' : 'panel-target',
                isSource
                    ? resolveSourceDictationLanguage(sourceLangSelect.value, getDetectedSourceLanguage())
                    : resolveTargetSpeechLanguage(targetLangSelect.value, getCurrentResolvedTargetLanguage()),
                panelDictate
            );
        });

        if (panelSourceCopy) panelSourceCopy.addEventListener('click', async () => {
            if (!getCurrentSelectedText()) return;
            const copied = await writeClipboardText(getCurrentSelectedText());
            if (!copied) return;
            showCopyFeedback(panelSourceCopy);
        });

        copyButton.addEventListener('click', async () => {
            if (getCurrentTranslatedText()) {
                const copied = await writeClipboardText(getCurrentTranslatedText());
                if (!copied) { translationText.focus(); return; }
                showCopyFeedback(copyButton);
            }
        });
    }

    function bindPanelNavigationControls() {
        const closeSettingsPanel = () => {
            closeOpenMenus();
            if (translatorPanel) translatorPanel.style.display = 'block';
            if (settingsPanel) settingsPanel.style.display = 'none';
            if (settingsHeader) settingsHeader.style.display = 'none';
            settingsButton.setAttribute('aria-expanded', 'false');
            translationBox.classList.remove('utst-settings-open');
            if (pendingExpandedSetting !== null) {
                autoExpandWanted = pendingExpandedSetting;
                if (!pendingExpandedSetting) setPopupExpanded(false);
                else updateExpandAvailability();
                pendingExpandedSetting = null;
            } else setPopupExpanded(translationBox.classList.contains('utst-popup-expanded'));
        };

        closeButton.addEventListener('click', () => {
            cancelTranslation();
            panelTranslateRequestId++;
            setPanelLoading(false);
            translationBox.style.display = 'none';
            translationBox.style.opacity = '0';
            translationBox.style.transform = 'translateY(10px)';
            sourceLangSelect.value = 'auto';
            setDetectedSourceLanguage('auto');
            stopSpeaking();
            stopDictation();

            if (translatorPanel) translatorPanel.style.display = 'block';
            if (settingsPanel) settingsPanel.style.display = 'none';
            if (settingsHeader) settingsHeader.style.display = 'none';
            settingsButton.setAttribute('aria-expanded', 'false');
            translationBox.classList.remove('utst-settings-open');
            restorePopupOverflow();
            scheduleSelectionBubbleUpdate(0);
        });

        settingsButton.addEventListener('click', () => {
            const isOpen = settingsPanel && settingsPanel.style.display === 'block';
            if (isOpen) {
                closeSettingsPanel();
                return;
            }
            closeOpenMenus();
            if (translatorPanel) translatorPanel.style.display = 'none';
            if (settingsPanel) settingsPanel.style.display = 'block';
            if (settingsHeaderTitle) settingsHeaderTitle.textContent = getSettingsTitle();
            if (settingsHeader) settingsHeader.style.display = 'flex';
            settingsButton.setAttribute('aria-expanded', 'true');
            translationBox.classList.add('utst-settings-open');
        });

        backButton.addEventListener('click', closeSettingsPanel);
        settingsHeaderTitle?.addEventListener('click', closeSettingsPanel);
    }

    function closeTranslationBoxFromOutside() {
        cancelTranslation();
        panelTranslateRequestId++;
        setPanelLoading(false);
        translationBox.style.display = 'none';
        translationBox.style.opacity = '0';
        translationBox.style.transform = 'translateY(10px)';
        sourceLangSelect.value = 'auto';
        setDetectedSourceLanguage('auto');
        if (settingsHeader) settingsHeader.style.display = 'none';
        settingsButton.setAttribute('aria-expanded', 'false');
        translationBox.classList.remove('utst-settings-open');
        restorePopupOverflow();
        stopSpeaking();
        stopDictation();
        scheduleSelectionBubbleUpdate(0);
    }

    function bindPanelOutsideControls(isClickInProtectedOverlay) {
        function handleOutsideMouseDown(event) {
            if (isClickInProtectedOverlay(event) || eventPathContains(event, translationBox)) return;
            if (translationBox.style.display === 'block') closeTranslationBoxFromOutside();
        }

        documentRef.addEventListener('pointerdown', handleOutsideMouseDown);
        documentRef.addEventListener('keydown', event => {
            if (event.key === 'Escape' && translationBox.style.display === 'block' && !isClickInProtectedOverlay(event)) {
                closeTranslationBoxFromOutside();
            }
        });

    }

    return {
        bindPanelActionControls,
        bindPanelNavigationControls,
        bindPanelOutsideControls,
        handleLanguageChange,
        openTranslationPanelForText,
        syncPanelLoadingTitle,
        updateNoTextErrorMessage,
        updateTranslatorTexts
    };
}
