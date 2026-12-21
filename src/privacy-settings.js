import { hideNotice, showNotice } from './notice.js';
import { privacyLabels } from './locales/privacy.js';
import { serviceLabels } from './locales/services.js';
import { dictionarySources, activeSources, tools, toolEnabled, read, save, engine, durations, trigger, triggers, cacheTTL, notifyPreference, onPreferenceChange } from './privacy.js';

export function bindPrivacySettings(panel, language) {
    const field = id => panel.querySelector('#utst' + id);
    const status = field('PrivacyStatus');
    const provider = field('Engine');
    const labels = () => privacyLabels(language());
    const toolInputs = Object.entries(tools).map(([key, name]) => {
        const row = panel.ownerDocument.createElement('label');
        row.className = 'utst-toggle-row';
        const input = panel.ownerDocument.createElement('input');
        input.type = 'checkbox';
        input.dataset.tool = key;
        input.addEventListener('change', event => {
            if (event.isTrusted) save(key, input.checked);
        });
        const label = panel.ownerDocument.createElement('span');
        label.textContent = name;
        row.append(input, label);
        const isSource = Object.hasOwn(dictionarySources, key);
        if (isSource) label.dir = 'ltr';
        field(isSource ? 'SourceList' : 'Tools').append(row);
        return { input, label, key };
    });
    field('SourcesLink').addEventListener('click', () => {
        const sources = field('Sources');
        panel.scrollTop += sources.getBoundingClientRect().top - panel.getBoundingClientRect().top - 12;
        sources.focus({ preventScroll: true });
    });
    function options(select, values, names, current) {
        select.replaceChildren(...values.map((value, i) => {
            const option = panel.ownerDocument.createElement('option');
            option.value = value;
            option.textContent = names[i];
            return option;
        }));
        select.value = String(current);
    }
    function refresh() {
        const strings = labels();
        const services = serviceLabels(language());
        for (const el of panel.querySelectorAll('[data-service]')) el.textContent = services[el.dataset.service];
        for (const { input, label, key } of toolInputs) {
            input.checked = toolEnabled(key);
            if (key === 'dictionaryGoogle') label.textContent = services.dictionaryEngine + ' · Google';
        }
        const count = activeSources().length;
        field('SourceCount').textContent = count + ' / ' + Object.keys(dictionarySources).length;
        showNotice(field('NoSources'), count ? '' : services.noSources, language());
        showNotice(field('DictionaryDisabled'), toolEnabled('dictionaryGoogle') ? '' : services.disabled, language());
        for (const el of panel.querySelectorAll('[data-privacy]')) el.textContent = strings[el.dataset.privacy];
        field('Global').checked = read('global', false);
        // Let existing users lift an earlier global block without silently re-enabling traffic.
        field('Global').parentElement.hidden = !field('Global').checked;
        const minutes = new Intl.NumberFormat(language(), { style: 'unit', unit: 'minute', unitDisplay: 'short' });
        options(field('Trigger'), triggers, triggers.map(key => strings[key]), trigger());
        options(field('Cache'), durations, durations.map(n => n ? minutes.format(n) : strings.off), cacheTTL() / 60000);
        provider.value = engine();
        hideNotice(status);
    }
    for (const id of ['Global', 'Trigger', 'Cache', 'Engine']) {
        field(id).addEventListener('change', event => {
            if (!event.isTrusted) return;
            const input = event.target;
            const value = input.type === 'checkbox' ? input.checked : id === 'Cache' ? Number(input.value) : input.value;
            save(id.toLowerCase(), value);
        });
    }
    field('Clear').addEventListener('click', () => {
        notifyPreference('clear');
        showNotice(status, labels().cleared, language());
    });
    onPreferenceChange(key => { if (key !== 'clear') refresh(); });
    return refresh;
}
