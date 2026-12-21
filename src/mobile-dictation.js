import { hideNotice, showNotice } from './notice.js';
import { dictationErrorMessages, fileMessage, keyboardDictationMessages } from './locales/file-locales.js';

// Browsers cannot programmatically activate the microphone on the system keyboard.
export function showMobileDictationHelp(editor, language, reason = 'unsupported') {
    const container = editor.closest('#panelSourceSection, #translationTextWrap, .utst-fullscreen-column') || editor.parentElement;
    if (!container) return;
    let status = container.querySelector('.utst-mobile-dictation-help');
    if (!status) {
        status = editor.ownerDocument.createElement('div');
        status.className = 'utst-mobile-dictation-help';
        status.setAttribute('role', 'status');
        container.append(status);
        editor.addEventListener('input', () => hideNotice(status));
    }
    const keyboardHelp = keyboardDictationMessages[language] || keyboardDictationMessages.en;
    const explanation = reason === 'unsupported'
        ? fileMessage(language, 'Voice dictation is not supported by this browser')
        : (dictationErrorMessages[language] || dictationErrorMessages.en);
    showNotice(status, `${explanation}. ${keyboardHelp}.`, language);
    editor.focus();
}
