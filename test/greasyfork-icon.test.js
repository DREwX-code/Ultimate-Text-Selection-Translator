import test from 'node:test';
import assert from 'node:assert/strict';
import { GREASYFORK_ICON_URL, greasyForkIconDataUrl, loadGreasyForkIcon } from '../src/greasyfork-icon.js';

const validSvg = '<svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><title>Greasy Fork</title><path d="M1 2h3v4Z"/></svg>';

test('icon loader requests the pinned asset and displays a safe data URL', () => {
    const image = { hidden: true, src: '' };
    const container = { querySelectorAll: () => [image] };
    loadGreasyForkIcon(container, options => {
        assert.equal(options.url, GREASYFORK_ICON_URL);
        assert.equal(options.anonymous, true);
        options.onload({ status: 200, responseText: validSvg });
    });
    assert.equal(image.hidden, false);
    assert.match(image.src, /^data:image\/svg\+xml,/);
    assert.match(decodeURIComponent(image.src), /<path d="M1 2h3v4Z"\/>/);
});

test('icon loader rejects malformed or unsafe responses', () => {
    assert.equal(greasyForkIconDataUrl(validSvg.replace('<path', '<script>alert(1)</script><path')), null);
    assert.equal(greasyForkIconDataUrl(validSvg.replace('M1 2h3v4Z', 'M1 2" onload="alert(1)')), null);
    assert.equal(greasyForkIconDataUrl('x'.repeat(8193)), null);
    const image = { hidden: true, src: '' };
    loadGreasyForkIcon({ querySelectorAll: () => [image] }, options => options.onload({ status: 404, responseText: validSvg }));
    assert.deepEqual(image, { hidden: true, src: '' });
});
