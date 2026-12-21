import { userscriptApi } from './userscript-api.js';

export const GREASYFORK_ICON_URL = 'https://cdn.jsdelivr.net/npm/simple-icons@15.22.0/icons/greasyfork.svg';

export function greasyForkIconDataUrl(svg) {
    if (typeof svg !== 'string' || svg.length > 8192) return null;
    const match = svg.match(/^\s*<svg\b[^>]*>\s*<title>Greasy Fork<\/title>\s*<path\s+d="([MmLlHhVvCcSsQqTtAaZz0-9.,+\s-]+)"\s*\/>\s*<\/svg>\s*$/);
    if (!match) return null;
    const safeSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${match[1]}"/></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(safeSvg)}`;
}

export function loadGreasyForkIcon(container, request = userscriptApi.xmlHttpRequest) {
    const images = [...container.querySelectorAll('.utst-greasyfork-icon')];
    if (!images.length) return;
    try {
        request({
            method: 'GET', anonymous: true, timeout: 10000, url: GREASYFORK_ICON_URL,
            onload(response) {
                if (response.status < 200 || response.status >= 300) return;
                const icon = greasyForkIconDataUrl(response.responseText);
                if (!icon) return;
                for (const image of images) { image.src = icon; image.hidden = false; }
            }
        });
    } catch { /* The link remains usable when the icon cannot be loaded. */ }
}
