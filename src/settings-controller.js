import { localeKey } from './locales/additional.js';
import { bindPrivacySettings } from './privacy-settings.js';
import { dictionaryLanguageLabels } from './locales/dictionary-locales.js';
import { aboutTranslations, communityTranslations } from './locales/about-locales.js';
import {
    loadDictionaryLanguage,
    saveDictionaryLanguage,
    normalizeToolLanguagePreference,
    readDefaultTargetLanguage,
    saveToolLanguagePreference
} from './storage.js';

export function createSettingsController({
    ui,
    languageApi,
    runtimeState,
    speechApi,
    panelApi,
    fullscreenApi,
    themeApi,
    shortcutApi,
    languagePanelsApi,
    selectionApi
}) {
    const {
        defaultTranslateLangSelect,
        toolLanguageSelect,
        sourceLangSelect,
        targetLangSelect,
        defaultTranslateLangLabel,
        toolLanguageLabel,
        panelThemeLabel,
        bubbleBlacklistLabel,
        bubbleBlacklistAddButton,
        settingsButton,
        settingsHeaderTitle,
        settingsPanel
    } = ui;
    const dictionaryLanguageSelect = settingsPanel.querySelector('#dictionaryLanguage');
    const dictionaryLanguageLabel = settingsPanel.querySelector('#dictionaryLanguageLabel');
    const {
        getBrowserLanguage,
        getUiLanguage,
        getDefaultTargetLanguage,
        getLanguageNames,
        getEnglishLanguageNames,
        getErrors,
        getLocalizedRuntimeState,
        getSupportedUiLanguages,
        getSavedTargetLanguage,
        persistDefaultTargetLanguage,
        getSettingsTextState,
        buildToolLanguageOptionsHtml,
        buildSourceLanguageOptionsHtml,
        buildTargetLanguageOptions,
        ensureSelectValue
    } = languageApi;
    const {
        getToolLanguagePreference,
        setToolLanguagePreference,
        setLocalizedRuntimeStateValues,
        setCurrentResolvedTargetLanguage
    } = runtimeState;
    const { stopSpeaking } = speechApi;
    const {
        handleLanguageChange,
        updateTranslatorTexts,
        updateNoTextErrorMessage
    } = panelApi;
    const {
        updateFullscreenTexts,
        refreshFullscreenLanguageSelects
    } = fullscreenApi;
    const {
        refreshThemeOptionsLabels,
        bindThemeControls,
        applyCurrentPanelTheme
    } = themeApi;
    const {
        updateShortcutSettingsUi,
        bindShortcutControls,
        refreshKeyboardLayoutMap
    } = shortcutApi;
    const { refreshInlineLanguagePlaceholders } = languagePanelsApi;
    const {
        syncSelectionBubbleSettingsUi,
        scheduleSelectionBubbleUpdate,
        bindSelectionBubbleControls
    } = selectionApi;

    function setLocalizedRuntimeState(normalizedSelection) {
        setToolLanguagePreference(normalizedSelection);
        const localizedState = getLocalizedRuntimeState(normalizedSelection);
        setLocalizedRuntimeStateValues(localizedState);
    }

    function getCurrentSettingsLabels() {
        const langNames = getLanguageNames();
        const englishLanguageNames = getEnglishLanguageNames();
        return {
            theme: langNames.settingsThemeLabel || englishLanguageNames.settingsThemeLabel || 'Theme:',
            blacklist: langNames.settingsBlacklistLabel || englishLanguageNames.settingsBlacklistLabel || 'Blacklist',
            blacklistAdd: langNames.settingsBlacklistAdd || englishLanguageNames.settingsBlacklistAdd || 'Add'
        };
    }

    const refreshPrivacy = bindPrivacySettings(settingsPanel, getUiLanguage);

    function updateSettingsTexts() {
        refreshPrivacy();
        const lang = localeKey(String(getUiLanguage() || 'en'));
        const about = aboutTranslations[lang] || aboutTranslations.en;

        ['utstAboutContribute', 'utstAboutFeedback'].forEach((id, index) => {
            const element = settingsPanel?.querySelector(`#${id}`);
            if (element) element.textContent = (communityTranslations[lang] || communityTranslations.en)[index];
        });
        ['utstAboutTitle', 'utstAboutOpenSource', 'utstAboutTools', 'utstAboutLibraries', 'utstAboutServices'].forEach((id, index) => {
            const element = settingsPanel?.querySelector(`#${id}`);
            if (element) element.textContent = about[index];
        });
        const labels = getCurrentSettingsLabels();
        const {
            settingsTitle,
            settingsDefaultLabel,
            settingsToolLabel
        } = getSettingsTextState();
        if (settingsHeaderTitle) settingsHeaderTitle.textContent = settingsTitle;
        if (defaultTranslateLangLabel) defaultTranslateLangLabel.textContent = settingsDefaultLabel;
        if (toolLanguageLabel) toolLanguageLabel.textContent = settingsToolLabel;
        if (dictionaryLanguageLabel) dictionaryLanguageLabel.textContent = (dictionaryLanguageLabels[lang] || dictionaryLanguageLabels.en)[0];
        if (panelThemeLabel) panelThemeLabel.textContent = labels.theme;
        if (bubbleBlacklistLabel) bubbleBlacklistLabel.textContent = labels.blacklist;
        if (bubbleBlacklistAddButton) bubbleBlacklistAddButton.textContent = labels.blacklistAdd;
        if (settingsButton) settingsButton.title = settingsTitle;
        if (settingsHeaderTitle) settingsHeaderTitle.title = settingsTitle;
    }

    function refreshToolLanguageSelect(normalizedSelection) {
        if (toolLanguageSelect) {
            toolLanguageSelect.innerHTML = buildToolLanguageOptionsHtml();
            toolLanguageSelect.value = normalizedSelection;
        }
    }

    function refreshTargetLanguageSelects() {
        const defaultTargetLang = getDefaultTargetLanguage();
        const currentTargetValue = targetLangSelect.value;
        const savedDefaultValue = readDefaultTargetLanguage(defaultTargetLang);
        const refreshedTargetOptions = buildTargetLanguageOptions(true);
        targetLangSelect.innerHTML = refreshedTargetOptions;
        ensureSelectValue(targetLangSelect, currentTargetValue);

        defaultTranslateLangSelect.innerHTML = refreshedTargetOptions;
        ensureSelectValue(defaultTranslateLangSelect, savedDefaultValue);
        if (dictionaryLanguageSelect) {
            dictionaryLanguageSelect.innerHTML = buildTargetLanguageOptions(false);
            const auto = dictionaryLanguageSelect.ownerDocument.createElement('option');
            auto.value = 'auto';
            const lang = localeKey(String(getUiLanguage() || 'en'));
            auto.textContent = (dictionaryLanguageLabels[lang] || dictionaryLanguageLabels.en)[1];
            dictionaryLanguageSelect.prepend(auto);
            const saved = loadDictionaryLanguage();
            dictionaryLanguageSelect.value = Array.from(dictionaryLanguageSelect.options).some(option => option.value === saved) ? saved : 'auto';
        }
    }

    function refreshSourceLanguageSelect() {
        if (!sourceLangSelect) return;
        const selected = sourceLangSelect.value;
        const autoOption = sourceLangSelect.querySelector('option[value="auto"]');
        sourceLangSelect.innerHTML = buildSourceLanguageOptionsHtml();
        const newAutoOption = sourceLangSelect.querySelector('option[value="auto"]');
        if (autoOption && newAutoOption) {
            autoOption.textContent = newAutoOption.textContent;
            newAutoOption.replaceWith(autoOption);
        }
        ensureSelectValue(sourceLangSelect, selected);
    }

    function applyToolLanguage(preference, { persist = false } = {}) {
        const normalizedSelection = normalizeToolLanguagePreference(preference, getSupportedUiLanguages());
        if (persist) saveToolLanguagePreference(normalizedSelection);

        const previousErrors = getErrors();
        setLocalizedRuntimeState(normalizedSelection);
        updateSettingsTexts();
        refreshSourceLanguageSelect();
        updateTranslatorTexts();
        updateFullscreenTexts();
        refreshFullscreenLanguageSelects();
        refreshToolLanguageSelect(normalizedSelection);
        refreshThemeOptionsLabels();
        updateShortcutSettingsUi();
        updateNoTextErrorMessage(previousErrors);
        syncSelectionBubbleSettingsUi();
        scheduleSelectionBubbleUpdate(0);
        refreshTargetLanguageSelects();
        refreshInlineLanguagePlaceholders();
    }

    function initializeSettingsControls() {
        const initialTargetLang = getSavedTargetLanguage();
        ensureSelectValue(targetLangSelect, initialTargetLang);
        ensureSelectValue(defaultTranslateLangSelect, initialTargetLang);
        setCurrentResolvedTargetLanguage(initialTargetLang === 'navigator' ? getBrowserLanguage() : initialTargetLang);
        if (toolLanguageSelect) {
            toolLanguageSelect.value = getToolLanguagePreference();
        }

        dictionaryLanguageSelect?.addEventListener('change', () => {
            saveDictionaryLanguage(dictionaryLanguageSelect.value);
            settingsPanel.ownerDocument.dispatchEvent(new settingsPanel.ownerDocument.defaultView.Event('utst-dictionary-language-change'));
        });

        defaultTranslateLangSelect.addEventListener('change', () => {
            stopSpeaking();
            const persisted = persistDefaultTargetLanguage(defaultTranslateLangSelect.value);
            ensureSelectValue(targetLangSelect, persisted);
            setCurrentResolvedTargetLanguage(persisted === 'navigator' ? getBrowserLanguage() : persisted);
            handleLanguageChange();
        });

        [defaultTranslateLangLabel, toolLanguageLabel].forEach((labelEl) => {
            if (!labelEl) return;
            labelEl.addEventListener('mousedown', (e) => {
                e.preventDefault();
            });
            labelEl.addEventListener('click', (e) => {
                e.preventDefault();
            });
        });

        if (toolLanguageSelect) {
            toolLanguageSelect.addEventListener('change', () => {
                const selected = toolLanguageSelect.value || 'browser';
                const supportedUiLanguages = getSupportedUiLanguages();
                const normalizedSelection = (selected === 'browser' || supportedUiLanguages.includes(selected)) ? selected : 'browser';
                applyToolLanguage(normalizedSelection, { persist: true });
            });
        }

        bindThemeControls();

        bindShortcutControls();

        bindSelectionBubbleControls();

        applyCurrentPanelTheme();
        applyToolLanguage(getToolLanguagePreference());
        syncSelectionBubbleSettingsUi();
        refreshKeyboardLayoutMap();
        scheduleSelectionBubbleUpdate(0);
    }

    return {
        applyToolLanguage,
        initializeSettingsControls,
        updateSettingsTexts
    };
}
