// Keep native selections and IME composition on touch devices.
export function usesMobileEditors(view) {
    return view?.matchMedia?.('(pointer: coarse), (max-width: 640px)').matches;
}

// Use real text nodes when the browser can paint native text highlights.
export function supportsNativeTextHighlights(documentRef) {
    const view = documentRef.defaultView;
    const probe = documentRef.createElement('div');
    probe.contentEditable = 'plaintext-only';
    return probe.contentEditable === 'plaintext-only' && !!view?.CSS?.highlights && !!view.Highlight;
}

function textNodePosition(element, offset) {
    const documentRef = element.ownerDocument;
    const walker = documentRef.createTreeWalker(element, 4);
    let node;
    let remaining = Math.max(0, offset);
    let last = null;
    while ((node = walker.nextNode())) {
        last = node;
        if (remaining <= node.data.length) return [node, remaining];
        remaining -= node.data.length;
    }
    return last ? [last, last.data.length] : [element, 0];
}

export function textRange(element, start, end) {
    if (!element || element.tagName === 'TEXTAREA') return null;
    const range = element.ownerDocument.createRange();
    range.setStart(...textNodePosition(element, start));
    range.setEnd(...textNodePosition(element, end));
    return range;
}

export function upgradeTextEditor(element) {
    const documentRef = element.ownerDocument;
    const view = documentRef.defaultView;
    const editor = element.tagName === 'TEXTAREA' ? documentRef.createElement('div') : element;
    if (editor !== element) {
        for (const attr of element.attributes) editor.setAttribute(attr.name, attr.value);
        editor.textContent = element.value;
        element.replaceWith(editor);
    }
    editor.contentEditable = 'plaintext-only';
    editor.classList.add('utst-highlight-editor');
    editor.setAttribute('role', 'textbox');
    editor.setAttribute('aria-multiline', 'true');
    editor.style.whiteSpace = 'pre-wrap';
    editor.style.overflowWrap = 'anywhere';
    editor.style.overflowY = 'auto';
    const selection = () => editor.getRootNode().getSelection?.() || view.getSelection();
    function selectionOffset(end) {
        const selected = selection();
        if (!selected?.rangeCount) return 0;
        const range = selected.getRangeAt(0);
        const node = end ? range.endContainer : range.startContainer;
        if (!editor.contains(node)) return 0;
        const prefix = documentRef.createRange();
        prefix.selectNodeContents(editor);
        prefix.setEnd(node, end ? range.endOffset : range.startOffset);
        return prefix.toString().length;
    }
    Object.defineProperties(editor, {
        value: { get: () => editor.textContent, set: value => { editor.textContent = String(value ?? ''); } },
        selectionStart: { get: () => selectionOffset(false) },
        selectionEnd: { get: () => selectionOffset(true) },
    });
    editor.setSelectionRange = (start, end) => {
        const range = textRange(editor, start, end);
        const selected = selection();
        selected.removeAllRanges();
        selected.addRange(range);
    };
    editor.select = () => editor.setSelectionRange(0, editor.value.length);
    let previousSelection = '';
    documentRef.addEventListener('selectionchange', () => {
        if (editor.getRootNode().activeElement !== editor) return;
        const start = editor.selectionStart;
        const end = editor.selectionEnd;
        const key = `${start}:${end}`;
        if (start !== end && key !== previousSelection) editor.dispatchEvent(new view.Event('select', { bubbles: true }));
        previousSelection = key;
    });
    return editor;
}
