export default [
    {
        ignores: ['dist/**', 'node_modules/**']
    },
    {
        files: ['src/**/*.js', 'test/**/*.js', 'scripts/**/*.mjs', 'vite.config.js'],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            globals: {
                Audio: 'readonly',
                DOMParser: 'readonly',
                EventTarget: 'readonly',
                GM_addValueChangeListener: 'readonly',
                queueMicrotask: 'readonly',
                TextEncoder: 'readonly',
                AbortController: 'readonly',
                Blob: 'readonly',
                Event: 'readonly',
                URL: 'readonly',
                URLSearchParams: 'readonly',
                window: 'readonly',
                document: 'readonly',
                navigator: 'readonly',
                requestAnimationFrame: 'readonly',
                cancelAnimationFrame: 'readonly',
                setTimeout: 'readonly',
                clearTimeout: 'readonly',
                setInterval: 'readonly',
                clearInterval: 'readonly',
                console: 'readonly',
                GM: 'readonly',
                GM_getValue: 'readonly',
                GM_setValue: 'readonly',
                GM_xmlhttpRequest: 'readonly',
                GM_registerMenuCommand: 'readonly'
            }
        },
        rules: {
            'complexity': ['warn', 15],
            'eqeqeq': 'error',
            'no-async-promise-executor': 'error',
            'no-cond-assign': 'error',
            'no-func-assign': 'error',
            'no-unexpected-multiline': 'error',
            'no-unsafe-finally': 'error',
            'no-unsafe-optional-chaining': 'error',
            'no-constant-binary-expression': 'error',
            'no-duplicate-imports': 'error',
            'no-empty': 'error',
            'no-shadow': 'error',
            'no-constant-condition': 'error',
            'no-dupe-keys': 'error',
            'no-dupe-else-if': 'error',
            'no-fallthrough': 'error',
            'no-self-assign': 'error',
            'no-undef': 'error',
            'no-unreachable': 'error',
            'no-unreachable-loop': 'error',
            'no-unused-expressions': 'error',
            'no-useless-return': 'error',
            'no-unused-vars': ['error', { args: 'all', argsIgnorePattern: '^_', caughtErrors: 'none' }],
            'no-useless-catch': 'error',
            'no-var': 'error',
            'object-shorthand': 'error',
            'prefer-const': 'error'
        }
    }
];
