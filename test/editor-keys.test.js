import assert from 'node:assert/strict';
import test from 'node:test';
import { usesMobileEditors } from '../src/native-text-editor.js';
import { isolateEditorKeys } from '../src/shortcuts/editor-keys.js';

function setup() {
    const host = new EventTarget();
    const root = Object.assign(new EventTarget(), { host });
    const bind = isolateEditorKeys(host);
    const received = [];
    for (const type of ['keydown', 'keypress', 'keyup']) {
        host.addEventListener(type, event => received.push(event.key));
    }
    function send(type, key, isComposing = false) {
        const event = Object.assign(new Event(type, { cancelable: true }), { key, isComposing });
        host.dispatchEvent(event);
        assert.equal(event.defaultPrevented, false);
    }
    return { root, received, bind, send };
}

test('editor keystrokes leave native defaults intact and do not reach page shortcuts', () => {
    const { root, received, bind, send } = setup();
    bind(root);
    for (const editor of [{ isContentEditable: true }, { matches: () => true }]) {
        root.activeElement = editor;
        for (const key of ['k', ' ', '/', '@', 'Dead', 'AltGraph', 'Enter', 'ArrowLeft', 'Backspace']) {
            for (const type of ['keydown', 'keypress', 'keyup']) send(type, key);
        }
        send('keydown', 'Escape', true);
        send('keydown', 'Enter', true);
    }
    assert.deepEqual(received, []);
});

test('navigation and explicit blacklist submission still reach local handlers', () => {
    const { root, received, bind, send } = setup();
    bind(root);
    root.activeElement = { matches: () => true, id: 'bubbleBlacklistInput' };
    for (const key of ['Tab', 'Escape', 'Enter']) send('keydown', key);
    send('keydown', 'Enter', true);
    assert.deepEqual(received, ['Tab', 'Escape', 'Enter']);
});

test('shortcut capture buttons and unrelated page fields are unaffected', () => {
    const { root, received, bind, send } = setup();
    bind(root);
    root.activeElement = { matches: () => false, id: 'shortcutCaptureButton' };
    send('keydown', 'l');
    root.activeElement = null;
    send('keydown', 'k');
    assert.deepEqual(received, ['l', 'k']);
});

test('native editing applies to touch devices and narrow viewports even with highlight support', () => {
    const view = (width, coarse) => ({
        CSS: { highlights: new Map() }, Highlight: class {},
        matchMedia: query => ({
            matches: (coarse && query.includes('(pointer: coarse)')) ||
                (width <= 640 && query.includes('(max-width: 640px)'))
        })
    });
    assert.equal(usesMobileEditors(view(390, false)), true);
    assert.equal(usesMobileEditors(view(844, true)), true);
    assert.equal(usesMobileEditors(view(1280, false)), false);
});
