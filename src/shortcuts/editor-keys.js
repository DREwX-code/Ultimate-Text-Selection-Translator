const keyboardEvents = ['keydown', 'keypress', 'keyup'];

function isEditor(element) {
    return element?.isContentEditable || element?.matches('textarea, input[type="text"], input[type="search"], input:not([type])');
}

function needsLocalHandler(event, editor) {
    if (event.type !== 'keydown' || event.isComposing || event.keyCode === 229) return false;
    return event.key === 'Escape' || event.key === 'Tab' ||
        (event.key === 'Enter' && editor.id === 'bubbleBlacklistInput');
}

// Install before the page registers shortcuts, even if UTST is still loading settings.
export function isolateEditorKeys(windowRef) {
    let root;
    function capture(event) {
        if (!root || event.target !== root.host) return;
        const editor = root.activeElement;
        if (!isEditor(editor) || needsLocalHandler(event, editor)) return;
        // Keep native editing, IME and clipboard defaults. Only stop keyboard listeners.
        event.stopImmediatePropagation();
    }
    for (const type of keyboardEvents) windowRef.addEventListener(type, capture, true);

    return shadowRoot => {
        root = shadowRoot;
        if (!root) {
            for (const type of keyboardEvents) windowRef.removeEventListener(type, capture, true);
            return;
        }
        // Local navigation handlers run inside the shadow tree before this boundary.
        root.addEventListener('keydown', event => {
            if (isEditor(event.target)) event.stopPropagation();
        });
    };
}
