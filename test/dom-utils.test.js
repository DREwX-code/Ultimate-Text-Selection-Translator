import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDeclarations } from '../src/dom-styles.js';
import { escapeHtml } from '../src/utils.js';

test('CSS declarations preserve colons and important priority', () => {
    const calls = [];
    applyDeclarations({ style: { setProperty: (...args) => calls.push(args) } }, 'display: flex; color: red !important; background: url(https://example.test/a);');
    assert.deepEqual(calls, [['display', 'flex', ''], ['color', 'red', 'important'], ['background', 'url(https://example.test/a)', '']]);
});

test('dynamic labels are escaped for HTML text and attributes', () => {
    assert.equal(escapeHtml(`<img src=x onerror="alert('x')"> &`), '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt; &amp;');
});
