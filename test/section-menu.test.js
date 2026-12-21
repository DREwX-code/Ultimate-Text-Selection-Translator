import test from 'node:test';
import assert from 'node:assert/strict';
import { positionSectionMenu } from '../src/viewport.js';

function position(rect, viewport = {}) {
    const menu = { style: {}, offsetWidth: 232, offsetHeight: 247 };
    const win = { innerWidth: 800, innerHeight: 600, scrollX: 75, scrollY: 930, ...viewport };
    positionSectionMenu(menu, { getBoundingClientRect: () => rect }, win);
    return menu.style;
}

test('section menu follows its trigger in viewport coordinates and flips above near the bottom', () => {
    const below = position({ right: 480, top: 60, bottom: 90 });
    assert.equal(below.left, '248px');
    assert.equal(below.top, '96px');
    assert.equal(below.maxHeight, '584px');
    const above = position({ right: 480, top: 510, bottom: 540 });
    assert.equal(above.top, '257px');
});

test('section menu stays within the visual viewport when the keyboard reduces available space', () => {
    const view = { visualViewport: { width: 340, height: 280, offsetTop: 140, offsetLeft: 12 } };
    const menu = position({ right: 410, top: 250, bottom: 280 }, view);
    assert.equal(menu.left, '112px');
    assert.equal(menu.top, '165px');
    assert.equal(menu.maxHeight, '264px');
    assert.equal(position({ right: 110, top: 0, bottom: 30 }).left, '8px');
});
