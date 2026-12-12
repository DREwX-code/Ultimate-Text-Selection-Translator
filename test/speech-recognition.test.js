import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSpeechRecognitionService } from '../src/speech-recognition-service.js';

test('mobile speech recognition accepts interim and final results in one session', () => {
    let instance;
    class Recognition {
        constructor() { instance = this; }
        start() {}
        abort() {}
    }
    const values = [];
    const service = createSpeechRecognitionService({ windowRef: { SpeechRecognition: Recognition } });
    service.start({ targetId: 'source', continuous: false, restartOnEnd: false, onTranscript: value => values.push(value) });
    assert.equal(instance.continuous, false);
    assert.equal(instance.interimResults, true);
    instance.onresult({ resultIndex: 0, results: [{ 0: { transcript: 'bonjour' }, isFinal: false }] });
    instance.onresult({ resultIndex: 0, results: [{ 0: { transcript: 'bonjour monde' }, isFinal: true }] });
    assert.deepEqual(values, ['bonjour', 'bonjour monde']);
    instance.onend();
    assert.equal(service.getState().listening, false);
});

test('recognition constructor errors are reported without leaving a session active', () => {
    class Recognition { constructor() { throw new Error('unavailable'); } }
    const errors = [];
    const service = createSpeechRecognitionService({ windowRef: { SpeechRecognition: Recognition } });
    service.start({ targetId: 'source', onTranscript() {}, onError: error => errors.push(error) });
    assert.deepEqual(errors, ['Error']);
    assert.equal(service.getState().listening, false);
});
