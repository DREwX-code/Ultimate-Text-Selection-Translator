// Setting individual CSS properties avoids CSP's inline style attribute checks.
export function applyDeclarations(element, declarations) {
    for (const declaration of declarations.split(';')) {
        const colon = declaration.indexOf(':');
        if (colon < 1) continue;
        const property = declaration.slice(0, colon).trim();
        let value = declaration.slice(colon + 1).trim();
        const important = /\s*!important\s*$/i.test(value);
        if (important) value = value.replace(/\s*!important\s*$/i, '');
        if (property && value) element.style.setProperty(property, value, important ? 'important' : '');
    }
}

// Templates are trusted project markup; defer their static inline styles to CSSOM.
export function setStyledHtml(element, markup) {
    element.innerHTML = markup.replace(/\sstyle="([^"]*)"/g, ' data-utst-style="$1"');
    element.querySelectorAll('[data-utst-style]').forEach(node => {
        applyDeclarations(node, node.getAttribute('data-utst-style'));
        node.removeAttribute('data-utst-style');
    });
}
