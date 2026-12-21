import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const source = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
const descriptionsDirectory = new URL('../docs/greasyfork/description/', import.meta.url);
const descriptions = readdirSync(descriptionsDirectory).filter(name => name.endsWith('.html'));

test('Greasy Fork descriptions cover metadata locales and retain key release details', () => {
    for (const field of ['name', 'description']) {
        const locales = [...source.matchAll(/^\/\/ @(name|description):([\w-]+)/gm)]
            .filter(match => match[1] === field).map(match => match[2] + '.html');
        assert.deepEqual([...locales, 'en.html'].sort(), [...descriptions].sort(), field);
    }
    for (const name of descriptions) {
        const content = readFileSync(new URL(name, descriptionsDirectory), 'utf8');
        const badges = [...content.matchAll(/<img\b[^>]*src="https:\/\/img\.shields\.io\/[^>]*>/g)];
        assert.equal(badges.length, 6, `${name}: badge count`);
        assert.ok(badges.every(([badge]) => /\balt="[^"]+"/.test(badge)), `${name}: badge alternative text`);
        for (const format of ['PNG', 'JPEG', 'WebP', 'BMP', 'DOCX', 'ODT', 'TXT', 'CSV', 'TSV']) {
            assert.ok(content.includes(format), `${name}: ${format}`);
        }
        for (const document of ['INSTALLATION.md', 'TECHNICAL.md', 'PRIVACY.md', 'CONTRIBUTING.md']) {
            assert.ok(content.includes(document), `${name}: missing ${document} link`);
        }
        for (const asset of ['utst-poster.png', 'utst-poster-1.6.0.png']) {
            assert.ok(content.includes(`assets/${asset}`), `${name}: ${asset}`);
        }
    }
});
