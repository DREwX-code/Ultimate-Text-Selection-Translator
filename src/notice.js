import { fileMessage } from './locales/file-locales.js';

export function hideNotice(container) {
    container.hidden = true;
    container.replaceChildren();
}

export function showNotice(container, message, language, { action, onDismiss } = {}) {
    if (!message) return hideNotice(container);
    const doc = container.ownerDocument;
    const text = doc.createElement('span');
    text.className = 'utst-notice-text';
    text.textContent = message;
    const close = doc.createElement('button');
    close.type = 'button';
    close.className = 'utst-notice-close';
    close.title = fileMessage(language, 'Close');
    close.setAttribute('aria-label', close.title);
    close.addEventListener('click', () => {
        hideNotice(container);
        onDismiss?.();
    });
    container.classList.add('utst-notice');
    container.replaceChildren(text);
    if (action) container.append(action);
    container.append(close);
    container.hidden = false;
}
