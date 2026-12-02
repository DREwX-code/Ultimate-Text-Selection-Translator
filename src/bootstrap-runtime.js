import { translationLibrary } from './library/translation.js';
import logoUrl from '../assets/icons/utst-icon-small.png?inline';

export const UTST_LOGO_URL = logoUrl;

export function createBootstrapRuntime({
    documentRef,
    getShadowSafeStyleText,
    setImportantStyle
}) {
    function createIsolatedUiRoot(cssText) {
        if (documentRef.getElementById('utstShadowHost')) return null;
        const host = documentRef.createElement('div');
        if (!host.attachShadow) return null;
        host.id = 'utstShadowHost';
        const hostStyles = {
            all: 'initial',
            position: 'static',
            display: 'contents',
            visibility: 'hidden',
            'pointer-events': 'none',
            'font-size': '14px',
            'line-height': 'normal',
            color: '#fff',
            'z-index': '2147483647',
            'color-scheme': 'normal'
        };
        for (const [property, value] of Object.entries(hostStyles)) {
            setImportantStyle(host, property, value);
        }
        const root = host.attachShadow({ mode: 'open' });
        const css = getShadowSafeStyleText(cssText);
        const Sheet = documentRef.defaultView?.CSSStyleSheet;
        let adopted = false;
        if (Sheet && 'adoptedStyleSheets' in root && Sheet.prototype.replaceSync) {
            try {
                const sheet = new Sheet();
                sheet.replaceSync(css);
                root.adoptedStyleSheets = [sheet];
                adopted = true;
            } catch { /* Older browsers can reject constructed stylesheets. */ }
        }
        if (!adopted) {
            const style = documentRef.createElement('style');
            style.textContent = css;
            root.appendChild(style);
        }
        documentRef.documentElement.appendChild(host);
        return { host, root, usesShadow: true };
    }
    function eventPathContains(event, element) {
        if (!event || !element) return false;
        const path = typeof event.composedPath === 'function' ? event.composedPath() : null;
        return (path && path.includes(element)) || (event.target && element.contains(event.target));
    }
    function connectLogoHydration(root) {
        root.querySelectorAll('img[data-utst-logo-src]').forEach(img => {
            img.src = UTST_LOGO_URL;
        });
    }
    return {
        connectLogoHydration,
        createIsolatedUiRoot,
        eventPathContains,
        getTranslationLibrary: () => translationLibrary
    };
}
