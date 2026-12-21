import { textRange } from './native-text-editor.js';

export function createDictionaryHighlighter({ windowRef, source, target, scope = 'popup', isEnabled = () => true }) {
    const registry = windowRef.CSS?.highlights;
    const name = `utst-${scope}-selected`;
    let selected = null;
    let frame = null;
    const textOf = element => element.tagName === 'TEXTAREA' ? element.value : element.textContent;
    function mark(highlightName, element, offsets) {
        registry?.delete(highlightName);
        if (!registry || !windowRef.Highlight || !offsets) return;
        const range = textRange(element, offsets.start, offsets.end);
        if (range) registry.set(highlightName, new windowRef.Highlight(range));
    }
    function clear() {
        selected = null;
        registry?.delete(name);
    }
    function update() {
        frame = null;
        if (!selected) return;
        if (textOf(selected.element) !== selected.text) { clear(); return; }
        mark(name, selected.element, selected.range);
    }
    function refresh() {
        if (selected && frame === null) frame = windowRef.requestAnimationFrame(update);
    }
    function selectRange(element, range) {
        clear();
        if (!isEnabled()) return;
        const text = textOf(element) || '';
        if (!range || text.slice(range.start, range.end) !== range.word) return;
        selected = { element, range, text };
        mark(name, element, range);
    }
    for (const element of [source, target].filter(Boolean)) {
        element.addEventListener('input', clear);
        if (windowRef.MutationObserver) new windowRef.MutationObserver(refresh).observe(element, { subtree: true, childList: true, characterData: true });
    }
    return { clear, selectRange, refresh };
}
