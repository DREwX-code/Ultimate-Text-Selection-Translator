import { localeKey } from './locales/additional.js';
import { dictionaryMessages, dictionaryPanelSizes } from './locales/dictionary-locales.js';

export function nearestDictionaryPosition(heights, height) {
    return heights.reduce((closest, value, index) => Math.abs(value - height) < Math.abs(heights[closest] - height) ? index : closest, 0);
}

export function positionAfterDictionaryDrag(heights, startPosition, delta) {
    const nearest = nearestDictionaryPosition(heights, heights[startPosition] + delta);
    if (nearest !== startPosition || Math.abs(delta) < 35) return nearest;
    return Math.max(0, Math.min(2, startPosition + Math.sign(delta)));
}

export function createDictionaryPanelResize({ windowRef, overlay, panel, area, title, getLanguage, isEnabled, onCollapse = () => {} }) {
    let position = 1;
    let drag = null;
    let suppressClick = false;

    function active() {
        return overlay.classList.contains('utst-side-panel') && isEnabled() && !area.hidden;
    }
    function heights() {
        const available = Math.max(100, panel.clientHeight - 90);
        const normal = Math.min(220, Math.max(100, Math.round(panel.clientHeight * 0.28)), available);
        const results = area.querySelector('.utst-dictionary-results');
        const lastChild = results?.lastElementChild;
        const contentHeight = lastChild
            ? lastChild.getBoundingClientRect().bottom - results.getBoundingClientRect().top + results.scrollTop
            : 0;
        const expanded = Math.min(available, Math.max(normal + 50, Math.ceil(contentHeight + 45)));
        return [38, normal, Math.max(normal, expanded)];
    }
    function setAria(effectivePosition) {
        const code = localeKey(String(getLanguage() || 'en'));
        title.setAttribute('role', 'slider');
        title.setAttribute('tabindex', '0');
        title.setAttribute('aria-label', (dictionaryMessages[code] || dictionaryMessages.en)[0]);
        title.setAttribute('aria-orientation', 'vertical');
        title.setAttribute('aria-valuemin', '0');
        title.setAttribute('aria-valuemax', '2');
        title.setAttribute('aria-valuenow', String(effectivePosition));
        title.setAttribute('aria-valuetext', (dictionaryPanelSizes[code] || dictionaryPanelSizes.en)[effectivePosition]);
        title.setAttribute('aria-disabled', String(area.classList.contains('utst-dictionary-empty')));
    }
    function sync() {
        const enabled = active();
        overlay.classList.toggle('utst-panel-dictionary-docked', enabled);
        overlay.classList.toggle('utst-panel-dictionary-expanded', enabled && position === 2 && !area.classList.contains('utst-dictionary-empty'));
        if (!enabled) {
            for (const attr of ['role', 'tabindex', 'aria-label', 'aria-orientation', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext', 'aria-disabled']) title.removeAttribute(attr);
            overlay.style.removeProperty('--utst-panel-dictionary-height');
            overlay.style.removeProperty('--utst-panel-dictionary-space');
            return;
        }
        const sizes = heights();
        const effectivePosition = area.classList.contains('utst-dictionary-empty') ? 0 : position;
        overlay.style.setProperty('--utst-panel-dictionary-height', `${sizes[effectivePosition]}px`);
        overlay.style.setProperty('--utst-panel-dictionary-space', `${sizes[Math.min(effectivePosition, 1)]}px`);
        setAria(effectivePosition);
    }
    function setPosition(next) {
        const previous = position;
        position = Math.max(0, Math.min(2, next));
        if (previous !== 0 && position === 0) onCollapse();
        sync();
    }
    function reset() { position = 1; sync(); }
    title.addEventListener('pointerdown', event => {
        if (!active() || area.classList.contains('utst-dictionary-empty') || event.button !== 0) return;
        suppressClick = false;
        const sizes = heights();
        drag = { startY: event.clientY, startHeight: sizes[position], sizes, position };
        area.classList.add('utst-panel-dictionary-dragging');
        title.setPointerCapture(event.pointerId);
        event.preventDefault();
    });
    title.addEventListener('pointermove', event => {
        if (!drag) return;
        const height = Math.max(drag.sizes[0], Math.min(drag.sizes[2], drag.startHeight + drag.startY - event.clientY));
        overlay.style.setProperty('--utst-panel-dictionary-height', `${height}px`);
        overlay.classList.toggle('utst-panel-dictionary-expanded', height > drag.sizes[1] + 8);
    });
    function finish(event, cancelled = false) {
        if (!drag) return;
        const delta = drag.startY - event.clientY;
        suppressClick = Math.abs(delta) > 5;
        const next = cancelled ? drag.position : positionAfterDictionaryDrag(drag.sizes, drag.position, delta);
        drag = null;
        area.classList.remove('utst-panel-dictionary-dragging');
        setPosition(next);
    }
    title.addEventListener('pointerup', event => finish(event));
    title.addEventListener('pointercancel', event => finish(event, true));
    title.addEventListener('click', () => {
        if (!active() || area.classList.contains('utst-dictionary-empty')) return;
        if (suppressClick) { suppressClick = false; return; }
        setPosition(position === 0 ? 1 : 0);
    });
    title.addEventListener('keydown', event => {
        if (!active() || area.classList.contains('utst-dictionary-empty')) return;
        const next = { ArrowUp: position + 1, ArrowDown: position - 1, Home: 0, End: 2 }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        setPosition(next);
    });
    windowRef.addEventListener('resize', sync, { passive: true });
    if (windowRef.ResizeObserver) new windowRef.ResizeObserver(() => { if (!drag) sync(); }).observe(panel);
    if (windowRef.MutationObserver) new windowRef.MutationObserver(() => { if (!drag) sync(); }).observe(area, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, characterData: true, subtree: true });
    return { reset, sync, isCollapsed: () => active() && position === 0 };
}
