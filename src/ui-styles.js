export const UTST_STYLE_TEXT = `
            :host {
                all: initial !important;
                position: static !important;
                display: contents !important;
                color-scheme: normal !important;
                font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
            }

            :host *,
            :host *::before,
            :host *::after {
                box-sizing: border-box !important;
            }

            #closeButton:hover svg {
                stroke: #ff4d4d !important;
                filter: none;
                transform: none;
                transition: stroke 0.15s ease;
            }

            .utst-header-logo {
                width: 25px !important;
                height: 25px !important;
                min-width: 25px !important;
                display: block !important;
                object-fit: contain !important;
                pointer-events: none !important;
                user-select: none !important;
                flex: 0 0 25px !important;
                filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.28)) !important;
            }

            #fullscreenTitleWrap {
                display: flex !important;
                align-items: center !important;
                gap: 0 !important;
                min-width: 0 !important;
            }

            #utstPanelBrand,
            #fullscreenTitle {
                font-size: 17px !important;
                margin-left: 3px !important;
            }

            .utst-scroll {
                scrollbar-width: thin !important;
                scrollbar-color: rgba(100, 149, 237, 0.5) rgba(0, 0, 0, 0.1) !important;
            }

            .utst-scroll::-webkit-scrollbar {
                width: 6px !important;
                height: 6px !important;
            }

            .utst-scroll::-webkit-scrollbar-track {
                background: rgba(0, 0, 0, 0.05) !important;
                border-radius: 3px !important;
            }

            .utst-scroll::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.15) !important;
                border-radius: 3px !important;
                border: 1px solid rgba(255, 255, 255, 0.05) !important;
            }

            .utst-scroll::-webkit-scrollbar-thumb:hover {
                background: rgba(255, 255, 255, 0.3) !important;
            }

            #utstSelectionBubble {
                position: absolute;
                top: 0;
                left: 0;
                z-index: 2147483647;
                display: flex;
                align-items: center;
                gap: 0;
                height: 40px;
                padding: 0 6px;
                border-radius: 20px;
                border: 1px solid rgba(255, 255, 255, 0.15);
                background: rgba(25, 25, 35, 0.85);
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                color: #fff;
                opacity: 0;
                transform: translateY(-8px) scale(0.95);
                pointer-events: none;
                transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                font-family: 'Roboto', sans-serif;
                box-sizing: border-box !important;
            }

            #utstTranslationBox,
            #utstTranslationBox * {
                box-sizing: border-box !important;
            }

            #utstTranslationBox,
            #fullscreenOverlay,
            #utstSelectionBubble,
            .utst-inline-lang-panel {
                font-family: 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
                font-size: 14px !important;
                line-height: 1.35 !important;
                letter-spacing: normal !important;
                text-transform: none !important;
                text-size-adjust: 100% !important;
                -webkit-text-size-adjust: 100% !important;
                direction: ltr !important;
                writing-mode: horizontal-tb !important;
                zoom: 1 !important;
                isolation: isolate !important;
            }

            #fullscreenOverlay,
            #fullscreenOverlay *,
            #utstSelectionBubble,
            #utstSelectionBubble *,
            .utst-inline-lang-panel,
            .utst-inline-lang-panel * {
                box-sizing: border-box !important;
                text-transform: none !important;
                letter-spacing: normal !important;
            }

            #fullscreenOverlay {
                overflow: auto !important;
            }

            #fullscreenOverlay.utst-side-panel {
                align-items: stretch !important;
                justify-content: flex-end !important;
                padding: 0 !important;
                overflow: hidden !important;
                background: transparent !important;
                backdrop-filter: none !important;
                pointer-events: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenPanel {
                width: var(--utst-side-panel-width) !important;
                max-width: var(--utst-side-panel-width) !important;
                height: 100% !important;
                min-height: 0 !important;
                max-height: none !important;
                margin: 0 !important;
                padding: 18px !important;
                border-radius: 0 !important;
                border-top: 0 !important;
                border-right: 0 !important;
                border-bottom: 0 !important;
                overflow: auto !important;
                pointer-events: auto !important;
                contain: layout paint !important;
                will-change: width !important;
                animation: none !important;
            }

            #fullscreenOverlay.utst-side-panel.utst-side-panel-entering #fullscreenPanel {
                animation: utst-side-panel-in .18s ease-out !important;
            }

            #fullscreenResizeHandle {
                display: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenResizeHandle {
                display: block !important;
                position: absolute !important;
                z-index: 2 !important;
                top: 0 !important;
                right: calc(var(--utst-side-panel-width) - 5px) !important;
                width: 10px !important;
                height: 100% !important;
                cursor: ew-resize !important;
                pointer-events: auto !important;
                touch-action: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenResizeHandle::after {
                content: '' !important;
                position: absolute !important;
                top: 50% !important;
                left: 4px !important;
                width: 2px !important;
                height: 42px !important;
                border-radius: 99px !important;
                background: rgba(126, 169, 255, 0.52) !important;
                opacity: 0 !important;
                transform: translateY(-50%) !important;
                transition: opacity .16s ease !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenResizeHandle:hover::after,
            #fullscreenOverlay.utst-side-resizing #fullscreenResizeHandle::after {
                opacity: 1 !important;
            }

            #fullscreenOverlay.utst-side-resizing #fullscreenPanel {
                transition: none !important;
                user-select: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSettings {
                display: flex !important;
                width: 36px !important;
                height: 36px !important;
                opacity: .8 !important;
                transition: color .16s ease, opacity .16s ease, background .16s ease !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSettings svg {
                width: 21px !important;
                height: 21px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenClose {
                width: 36px !important;
                height: 36px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenClose svg {
                width: 22px !important;
                height: 22px !important;
            }

            #fullscreenOverlay:not(.utst-side-panel) #fullscreenSettings {
                display: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSettings:hover,
            #fullscreenOverlay.utst-side-panel #fullscreenSettings[aria-pressed="true"] {
                color: #79b3ff !important;
                background: rgba(121, 179, 255, .12) !important;
                opacity: 1 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenPanel {
                display: flex !important;
                flex-direction: column !important;
                gap: 0 !important;
                padding: 16px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenTitleWrap {
                gap: 0 !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-header-logo {
                width: 25px !important;
                height: 25px !important;
                min-width: 25px !important;
                flex-basis: 25px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenTitle {
                font-size: 17px !important;
                font-weight: 780 !important;
                letter-spacing: .7px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenHeader {
                flex: 0 0 auto !important;
                min-height: 34px !important;
                margin-bottom: 12px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenColumns {
                display: flex !important;
                flex: 1 1 auto !important;
                min-height: 0 !important;
                flex-direction: column !important;
                flex-wrap: nowrap !important;
                position: relative !important;
                gap: 14px !important;
                overflow: auto !important;
                overscroll-behavior: contain !important;
                padding: 58px 2px 12px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenColumns > .utst-fullscreen-column {
                flex: 0 0 auto !important;
                min-width: 0 !important;
                gap: 6px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenColumns > .utst-fullscreen-column:first-child {
                order: 1 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenColumns > .utst-fullscreen-column:last-child {
                order: 2 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSwap {
                position: absolute !important;
                z-index: 3 !important;
                top: 4px !important;
                left: 50% !important;
                order: initial !important;
                align-self: auto !important;
                width: 42px !important;
                height: 42px !important;
                margin: 0 !important;
                opacity: .84 !important;
                transform: translateX(-50%) rotate(var(--utst-swap-rot, 0deg)) !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourceLabel,
            #fullscreenOverlay.utst-side-panel #fullscreenTargetLabel {
                display: none !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourcePicker,
            #fullscreenOverlay.utst-side-panel #fullscreenTargetPicker {
                position: absolute !important;
                z-index: 2 !important;
                top: 0 !important;
                width: calc(50% - 30px) !important;
                margin: 0 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourcePicker {
                left: 0 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenTargetPicker {
                right: 0 !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourcePicker > button,
            #fullscreenOverlay.utst-side-panel #fullscreenTargetPicker > button {
                width: 100% !important;
                min-height: 42px !important;
                justify-content: space-between !important;
                padding: 8px 12px !important;
                border-radius: 10px !important;
                font-size: 13px !important;
                font-weight: 620 !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-fullscreen-column > div:first-child {
                height: 0 !important;
                min-height: 0 !important;
                overflow: visible !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourceWrap,
            #fullscreenOverlay.utst-side-panel #fullscreenTargetWrap {
                flex: 0 0 auto !important;
                height: clamp(132px, 24vh, 238px) !important;
                min-height: 132px !important;
                max-height: 238px !important;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSource,
            #fullscreenOverlay.utst-side-panel #fullscreenTarget {
                height: 100% !important;
                min-height: 0 !important;
                max-height: none !important;
                resize: none !important;
                border-color: rgba(255, 255, 255, .12) !important;
                background: rgba(255, 255, 255, .045) !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-fullscreen-actions {
                justify-content: flex-end !important;
                gap: 4px !important;
                margin-top: 1px !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-fullscreen-actions > :is(div, button) {
                width: 34px !important;
                height: 34px !important;
                border: 0 !important;
                background: transparent !important;
                opacity: .78 !important;
                transition: opacity .16s ease, background .16s ease !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-fullscreen-actions > :is(div, button):hover {
                opacity: 1 !important;
                background: rgba(255, 255, 255, .08) !important;
            }

            .utst-image-import {
                appearance: none; position: relative; width: 38px; height: 38px; padding: 0;
                display: flex; align-items: center; justify-content: center; border-radius: 9px;
                border: 1px solid rgba(255,255,255,.16); color: inherit;
                background: rgba(255,255,255,.06); cursor: pointer;
                transition: background .18s ease, transform .18s ease, opacity .18s ease;
            }
            .utst-image-import:hover { background: rgba(128,128,128,.18); }
            .utst-image-import:active { transform: scale(.94); }
            .utst-image-import:focus-visible { outline: 2px solid #65a9ff; outline-offset: 2px; }
            .utst-image-import[disabled] { cursor: progress; opacity: .8; }
            .utst-image-import.utst-image-loading svg { opacity: 0; }
            .utst-image-import.utst-image-loading::after {
                content: ''; position: absolute; width: 17px; height: 17px; border-radius: 50%;
                border: 2px solid currentColor; border-right-color: transparent;
                animation: utst-image-spin .8s linear infinite;
            }
            @keyframes utst-image-spin { to { transform: rotate(360deg); } }
            .utst-image-status { font-size: 12px; line-height: 1.4; color: inherit; opacity: .8; }
            .utst-file-list:not([hidden]) { display:flex; gap:6px; overflow-x:auto; padding: 2px 0 5px; }
            .utst-file-badge {
                display: flex; flex: 0 0 auto; align-items: center; gap: 6px; max-width: 180px;
                padding: 5px 7px; border: 1px solid rgba(128,128,128,.25); border-radius: 10px;
                background: rgba(128,128,128,.09); animation: utst-file-enter .18s ease-out;
            }
            .utst-file-badge-icon { display: grid; place-items: center; flex: none; width: 28px; height: 28px; color: #b6c1d0; }
            .utst-file-badge-icon[data-file-type="image"] { color: #e5a078; }
            .utst-file-badge-icon[data-file-type="docx"] { color: #80aeef; }
            .utst-file-badge-icon[data-file-type="odt"] { color: #c3a2eb; }
            .utst-file-badge-icon[data-file-type="table"] { color: #79c7a3; }
            .utst-file-badge-icon[data-file-type="markdown"] { color: #e1be75; }
            .utst-file-badge-icon svg, .utst-file-badge-icon svg * { stroke: currentColor !important; }
            :host(.utst-theme-light) .utst-file-badge-icon { color: #526476; }
            :host(.utst-theme-light) .utst-file-badge-icon[data-file-type="image"] { color: #a64e23; }
            :host(.utst-theme-light) .utst-file-badge-icon[data-file-type="docx"] { color: #2863b2; }
            :host(.utst-theme-light) .utst-file-badge-icon[data-file-type="odt"] { color: #7952a4; }
            :host(.utst-theme-light) .utst-file-badge-icon[data-file-type="table"] { color: #287e59; }
            :host(.utst-theme-light) .utst-file-badge-icon[data-file-type="markdown"] { color: #8d681c; }
            .utst-file-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: inherit; font-size: 12px; font-weight: 600; border:0; background:transparent; color:inherit; cursor:pointer; padding:4px 0; text-align:start; }
            .utst-file-remove { flex: none; border: 0; background: transparent; color: inherit; font-size: 20px; cursor: pointer; border-radius: 6px; }
            .utst-file-remove:hover { background: rgba(128,128,128,.18); }
            .utst-file-preview:not([hidden]) { position:fixed; inset:0; z-index:2147483640; display:flex; align-items:center; justify-content:center; padding:20px; background:rgba(0,0,0,.7); pointer-events:auto; }
            .utst-file-preview-dialog { display:flex; flex-direction:column; width:min(680px,100%); max-height:min(78vh,800px); overflow:hidden; border:1px solid rgba(255,255,255,.13); border-radius:16px; background:#202127; color:#ececf1; box-shadow:0 24px 70px rgba(0,0,0,.42); animation:utst-preview-enter .18s ease-out; }
            .utst-file-preview-header { display:flex; flex:none; align-items:center; justify-content:space-between; gap:16px; min-height:58px; padding:12px 16px 12px 20px; border-bottom:1px solid rgba(255,255,255,.1); font-size:14px; }
            .utst-file-preview-header strong { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:600; }
            .utst-file-preview-header button { display:grid; place-items:center; flex:none; width:34px; height:34px; border:0; border-radius:9px; background:transparent; color:#c8c8cf; cursor:pointer; }
            .utst-file-preview-header button:hover { background:rgba(255,255,255,.1); color:#fff; }
            .utst-file-preview-header button:focus-visible, .utst-file-preview-body:focus-visible { outline:2px solid #85b5ff; outline-offset:-2px; }
            .utst-file-preview-body { min-height:0; overflow:auto; padding:20px; overscroll-behavior:contain; }
            .utst-preview-image-wrap:not([hidden]) { position:relative; display:table; max-width:100%; margin:auto; }
            .utst-file-preview img { display:block; max-width:100%; max-height:calc(78vh - 150px); object-fit:contain; }
            .utst-preview-text-layer { position:absolute; inset:0; overflow:hidden; user-select:text; cursor:text; }
            .utst-preview-text-layer span { position:absolute; display:block; color:transparent; white-space:pre; line-height:1; transform-origin:top left; user-select:text; }
            .utst-preview-text-layer span::selection { color:transparent; background:rgba(78,155,255,.5); }
            .utst-preview-extracted { margin-top:16px; font-size:12px; color:#c8c8cf; }
            .utst-preview-extracted summary { cursor:pointer; }
            .utst-preview-extracted pre { margin-top:10px; color:#ececf1; }
            .utst-file-preview :is(img, pre)[hidden] { display:none; }
            .utst-file-preview pre { white-space:pre-wrap; overflow-wrap:anywhere; user-select:text; font:inherit; font-size:14px; line-height:1.65; margin:0; }
            @keyframes utst-preview-enter { from { opacity:0; transform:translateY(6px) scale(.99); } to { opacity:1; transform:translateY(0) scale(1); } }
            #settingsPanel .utst-settings-section-title { margin-top: 20px; margin-bottom: 10px; }
            #settingsPanel .utst-settings-section-title:first-child { margin-top: 0; }
            #settingsPanel label { line-height: 1.4; }
            #settingsPanel :is(button, input, select):focus-visible { outline: 2px solid #78a8f4; outline-offset: 2px; }
            @keyframes utst-file-enter { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }
            @media (prefers-reduced-motion: reduce) {
                .utst-image-import { transition: none; }
                .utst-image-import.utst-image-loading::after { animation-duration: 2s; }
                .utst-file-badge { animation: none; }
            }

            .utst-dictate-button {
                appearance: none;
                padding: 0;
                color: inherit;
                position: relative;
            }

            #fullscreenOverlay.utst-side-panel #fullscreenSourceDictate {
                min-width: 34px !important;
                min-height: 34px !important;
            }

            .utst-dictate-button svg,
            .utst-dictate-button svg * {
                stroke: currentColor !important;
            }

            .utst-dictate-button.utst-dictating {
                color: #65a9ff !important;
                border-color: color-mix(in srgb, #65a9ff 52%, transparent) !important;
                background: color-mix(in srgb, #65a9ff 12%, transparent) !important;
                opacity: 1 !important;
            }

            .utst-dictate-button.utst-dictating svg {
                opacity: 0;
            }

            .utst-dictate-button.utst-dictating::after {
                content: '';
                position: absolute;
                width: 9px;
                height: 9px;
                border-radius: 2px;
                background: currentColor;
                box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 32%, transparent);
            }

            .utst-dictate-button:disabled {
                cursor: not-allowed !important;
                opacity: .42 !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-copy-check {
                width: 15px !important;
                height: 15px !important;
                stroke: #57c98a !important;
                stroke-width: 2.4 !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-copy-success,
            #fullscreenOverlay.utst-side-panel .utst-copy-success svg,
            #fullscreenOverlay.utst-side-panel .utst-copy-success svg * {
                color: #57c98a !important;
                stroke: #57c98a !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #fullscreenColumns {
                display: none !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel {
                position: static !important;
                display: block !important;
                width: 100% !important;
                min-width: 0 !important;
                max-width: none !important;
                min-height: 0 !important;
                max-height: none !important;
                flex: 1 1 auto !important;
                margin: 0 !important;
                padding: 8px 2px 18px !important;
                overflow: auto !important;
                overscroll-behavior: contain !important;
                background: transparent !important;
                border-radius: 0 !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel .utst-language-picker {
                max-width: none !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel > label {
                text-align: left !important;
                margin-left: 0 !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage, #panelThemePicker, .utst-shortcut-control, .utst-shortcut-help) {
                width: min(280px, 100%) !important;
                max-width: 280px !important;
                margin-left: 0 !important;
                margin-right: 0 !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage, #panelThemeTrigger) {
                min-height: 42px !important;
                border-radius: 10px !important;
                padding: 8px 12px !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel #panelThemePicker {
                position: relative !important;
                width: min(280px, 100%) !important;
                max-width: 280px !important;
            }

            .utst-settings-section-title {
                display: flex !important;
                align-items: center !important;
                gap: 10px !important;
                margin: 18px 0 8px !important;
                color: rgba(232, 240, 255, .92) !important;
                font-size: 17px !important;
                font-weight: 780 !important;
                letter-spacing: .01em !important;
                text-transform: none !important;
            }

            .utst-about { padding-bottom: 12px; }
            .utst-about-intro { display: flex; align-items: center; gap: 12px; margin: 12px 0; }
            .utst-about-mark { display: grid; place-items: center; flex: 0 0 42px; width: 42px; height: 42px; border-radius: 12px; background: rgba(100,145,225,.19); font-size: 11px; font-weight: 800; letter-spacing: .04em; }
            .utst-about-mark img { width: 28px; height: 28px; object-fit: contain; }
            :host(.utst-theme-light) img[data-utst-logo-src] { filter: invert(1) hue-rotate(180deg) !important; }
            .utst-about-intro strong, .utst-about-intro div > span { display: block; }
            .utst-about-intro strong { font-size: 13px; line-height: 1.35; }
            .utst-about-version { display: inline-block; margin-left: 4px; padding: 1px 5px; border-radius: 5px; background: rgba(100,145,225,.15); font-size: 10px; font-weight: 650; white-space: nowrap; }
            .utst-about-intro div > span { margin-top: 3px; font-size: 12px; opacity: .7; }
            .utst-about-links { display: flex; flex-wrap: wrap; gap: 8px; }
            .utst-about-links a { display: inline-flex; align-items: center; gap: 8px; padding: 7px 10px; border: 1px solid rgba(128,145,170,.28); border-radius: 8px; color: inherit; text-decoration: none; font-size: 12px; font-weight: 650; }
            .utst-about-links a svg, .utst-about-community a svg, .utst-greasyfork-icon { width: 16px; height: 16px; flex: 0 0 auto; }
            .utst-greasyfork-icon { filter: invert(1); }
            html.utst-theme-light .utst-greasyfork-icon { filter: none; }
            .utst-about-community { display: grid; gap: 2px; margin-top: 10px; padding-top: 8px; border-top: 1px solid rgba(128,145,170,.24); }
            .utst-about-community a { display: flex; align-items: center; gap: 9px; padding: 8px 3px; color: inherit; text-decoration: none; font-size: 12px; opacity: .8; }
            .utst-about-community a > span:last-child { margin-left: auto; }
            .utst-about-community a:hover { opacity: 1; color: #78adff; }
            .utst-about-community a:focus-visible { outline: 2px solid #6b9fff; outline-offset: 3px; }
            .utst-about-links a:hover { background: rgba(128,145,170,.14); }
            .utst-about-details { margin-top: 14px; border-top: 1px solid rgba(128,145,170,.24); }
            .utst-about-details summary { padding: 11px 0; cursor: pointer; font-size: 12px; font-weight: 650; }
            .utst-about-details summary:focus-visible, .utst-about-links a:focus-visible, .utst-about-resources a:focus-visible { outline: 2px solid #6b9fff; outline-offset: 3px; border-radius: 3px; }
            .utst-about-resources { display: grid; gap: 10px; padding: 0 0 5px; }
            .utst-about-resources div > span { font-size: 11px; font-weight: 700; opacity: .7; }
            .utst-about-resources p { margin: 4px 0 0; font-size: 12px; line-height: 1.65; }
            .utst-about-resources a { color: inherit; text-underline-offset: 3px; }

            .utst-settings-section-title::after {
                content: '' !important;
                flex: 1 1 auto !important;
                height: 1px !important;
                background: rgba(255, 255, 255, .14) !important;
            }

            #fullscreenOverlay.utst-side-panel :is(#fullscreenSourceLangPanel, #fullscreenTargetLangPanel) {
                pointer-events: auto !important;
                z-index: 2147483646 !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel {
                background: transparent !important;
                backdrop-filter: none !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel #fullscreenPanel {
                background: linear-gradient(135deg, #ffffff 0%, #f7f9fc 100%) !important;
                border-color: rgba(30, 41, 59, .10) !important;
                color: #203150 !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel :is(#fullscreenSource, #fullscreenTarget, #fullscreenSourceLangTrigger, #fullscreenTargetLangTrigger) {
                background: #ffffff !important;
                border-color: #cbd5e1 !important;
                color: #203150 !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel #settingsPanel :is(select, input:not([type="checkbox"]), .utst-shortcut-capture, .utst-shortcut-reset, #panelThemeTrigger, #bubbleBlacklistList) {
                background: #ffffff !important;
                border-color: #cbd5e1 !important;
                color: #203150 !important;
            }

            html.utst-theme-light #panelThemePanel {
                background: #ffffff !important;
                border-color: #cbd5e1 !important;
                color: #203150 !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage),
            html.utst-theme-light #fullscreenOverlay.utst-side-panel #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage) option {
                background: #ffffff !important;
                color: #203150 !important;
                -webkit-text-fill-color: #203150 !important;
            }

            html.utst-theme-light #fullscreenOverlay.utst-side-panel #settingsPanel .utst-language-trigger {
                background: transparent !important;
                border: 0 !important;
                box-shadow: none !important;
            }

            :host(.utst-theme-light) #settingsPanel .utst-toggle-row input[type="checkbox"] {
                background: #d9e1ec !important;
                border-color: #b8c4d6 !important;
                box-shadow: none !important;
            }

            :host(.utst-theme-light) #settingsPanel .utst-toggle-row input[type="checkbox"]::after {
                background: #ffffff !important;
            }

            :host(.utst-theme-light) #settingsPanel .utst-toggle-row input[type="checkbox"]:checked {
                background: #367bda !important;
                border-color: #367bda !important;
                box-shadow: none !important;
                opacity: 1 !important;
            }

            @keyframes utst-side-panel-in {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            #fullscreenPanel {
                width: min(1100px, 95vw) !important;
                max-width: 95vw !important;
                overflow: auto !important;
                box-sizing: border-box !important;
            }

            #fullscreenColumns {
                min-width: 0 !important;
            }

            #fullscreenColumns > div {
                min-width: 0 !important;
            }

            #fullscreenSource,
            #fullscreenTarget,
            #fullscreenSourceWrap,
            #fullscreenTargetWrap {
                width: 100% !important;
                max-width: 100% !important;
                min-width: 0 !important;
            }

            #fullscreenSource,
            #fullscreenTarget {
                min-height: min(200px, 30dvh) !important;
                max-height: min(62vh, 560px) !important;
                resize: vertical !important;
                box-sizing: border-box !important;
            }

            #fullscreenSourceWrap,
            #fullscreenTargetWrap {
                box-sizing: border-box !important;
            }

            #backButton {
                width: 20px !important;
                height: 20px !important;
                min-width: 20px !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                line-height: 0 !important;
                flex: 0 0 20px !important;
            }

            #backButton svg {
                width: 20px !important;
                height: 20px !important;
                display: block !important;
                flex: 0 0 20px !important;
            }

            #utstTranslationBox {
                width: min(420px, calc(var(--utst-vw, 100vw) - 20px)) !important;
                min-width: 0 !important;
                max-width: min(420px, calc(var(--utst-vw, 100vw) - 20px)) !important;
            }

            #utstTranslationBox select,
            #utstTranslationBox option {
                -webkit-appearance: menulist !important;
                -moz-appearance: menulist !important;
                appearance: auto !important;
                background-image: none !important;
                font-family: inherit !important;
                font-size: 13px !important;
                line-height: 1.2 !important;
                color: #fff !important;
            }

            #utstTranslationBox select {
                padding-right: 24px !important;
                min-height: 30px !important;
            }

            #utstSelectionBubble.utst-visible {
                opacity: 1;
                transform: translateY(0) scale(1);
                pointer-events: auto;
            }

            #utstSelectionBubbleClose {
                width: 30px;
                height: 30px;
                border: 0;
                border-radius: 50%;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                color: rgba(255, 255, 255, 0.7);
                background: transparent;
                font-size: 16px;
                font-weight: 500;
                line-height: 1;
                transition: all 0.2s ease;
                cursor: pointer;
                user-select: none;
                margin-right: 2px;
            }

            #utstSelectionBubbleClose:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #fff;
                transform: rotate(90deg);
            }

            #utstSelectionBubbleDivider {
                width: 1px;
                height: 20px;
                margin: 0 6px;
                background: rgba(255, 255, 255, 0.2);
            }

            #utstSelectionBubbleAction {
                width: 30px;
                height: 30px;
                border: 0;
                border-radius: 50%;
                padding: 0;
                background: transparent;
                color: #fff;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.2s ease;
            }

            #utstSelectionBubbleAction svg {
                width: 18px;
                height: 18px;
                color: #d8e8ff;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
            }

            #utstSelectionBubbleAction:hover {
                background: rgba(255, 255, 255, 0.15);
                transform: scale(1.1);
            }

            #panelSpeakControl { position: relative; display: grid; place-items: center; }
            #speakTooltip { display: none !important; }
            #panelSpeakControl.utst-speak-menu-open #speakTooltip { display: flex !important; }
            @media (hover: hover) and (pointer: fine) {
                #panelSpeakControl:hover #speakTooltip { display: flex !important; }
            }
            #speakTooltip { flex-direction: column; align-items: stretch; gap: 3px; min-width: 205px; padding: 6px !important; border-radius: 12px !important; margin-bottom: 0; }
            #speakTooltip .utst-speak-option svg { width: 17px; height: 17px; flex: 0 0 auto; opacity: .75; }
            #speakTooltip .utst-speak-option { gap: 10px; }
            #speakTooltip .utst-speak-option:focus-visible { outline: 2px solid #78adff !important; outline-offset: -2px !important; }
            #speakTooltip .utst-speak-option {
                display: flex; width: 100%; min-height: 32px; border: 0; border-radius: 6px; padding: 7px 10px;
                align-items: center; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer;
                transition: background .15s ease;
            }
            #speakTooltip .utst-speak-option + .utst-speak-option { border-top: 0; }
            #speakTooltip .utst-speak-option:hover { background: rgba(255,255,255,.12); }

            #panelThemeCurrent,
            .utst-theme-option-label {
                display: inline-flex !important;
                align-items: center !important;
                gap: 9px !important;
                min-width: 0 !important;
            }

            #panelThemeCurrent span:last-child,
            .utst-theme-option-label span:last-child {
                overflow: hidden !important;
                text-overflow: ellipsis !important;
                white-space: nowrap !important;
            }

            .utst-theme-swatch {
                width: 16px !important;
                height: 10px !important;
                min-width: 16px !important;
                border-radius: 4px !important;
                border: 1px solid var(--utst-theme-swatch-border, rgba(255, 255, 255, 0.24)) !important;
                background: var(--utst-theme-swatch-bg, #2563eb) !important;
                box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08) !important;
            }

            #fullscreenSwap {
                background: transparent !important;
                border: none !important;
                box-shadow: none !important;
            }

            #fullscreenSwap:hover,
            #fullscreenSwap:active {
                background: transparent !important;
                box-shadow: none !important;
            }

            #utstBubbleCloseMenu {
                position: absolute;
                left: 0;
                top: calc(100% + 10px);
                display: none;
                flex-direction: column;
                min-width: 180px;
                border-radius: 12px;
                border: 1px solid rgba(255, 255, 255, 0.1);
                background: rgba(30, 30, 40, 0.95);
                box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                overflow: hidden;
                animation: utstFadeIn 0.2s ease;
            }

            @keyframes utstFadeIn {
                from { opacity: 0; transform: translateY(-5px); }
                to { opacity: 1; transform: translateY(0); }
            }

            #utstBubbleCloseMenu.utst-open {
                display: flex;
            }

            .utst-bubble-menu-btn {
                border: 0;
                background: transparent;
                color: rgba(255, 255, 255, 0.9);
                text-align: left;
                font-size: 13px;
                padding: 10px 14px;
                cursor: pointer;
                transition: background 0.15s ease;
                font-family: inherit;
            }

            .utst-bubble-menu-btn:hover {
                background: rgba(255, 255, 255, 0.1);
                color: #fff;
            }

            #utstTranslationBox #settingsHeader {
                padding: 4px 8px;
                border-radius: 10px;
                background: #222b3f;
                border: 1px solid rgba(255, 255, 255, 0.08);
                right: 8px;
                z-index: 14;
            }

            #utstTranslationBox #settingsPanel {
                position: absolute;
                top: 62px;
                left: 8px;
                right: 8px;
                bottom: 10px;
                z-index: 13;
                margin: 0;
                min-width: 0 !important;
                max-width: none !important;
                min-height: 0 !important;
                max-height: none !important;
                overflow-y: auto;
                border-radius: 10px;
                background: transparent;
            }

            #utstTranslationBox #translatorPanel {
                transition: filter 0.18s ease, opacity 0.18s ease;
            }

            #utstTranslationBox #translationTextWrap,
            #fullscreenPanel #fullscreenTargetWrap {
                position: relative;
            }

            .utst-modern-loader {
                position: absolute;
                inset: 0;
                display: none;
                align-items: center;
                justify-content: center;
                border-radius: 10px;
                background: linear-gradient(135deg, rgba(12, 20, 36, 0.7) 0%, rgba(16, 28, 50, 0.62) 100%);
                backdrop-filter: blur(6px);
                -webkit-backdrop-filter: blur(6px);
                opacity: 0;
                pointer-events: none;
                transform: scale(0.985);
                transition: opacity 0.2s ease, transform 0.2s ease;
                z-index: 9;
            }

            .utst-modern-loader.is-active {
                display: flex;
                opacity: 1;
                pointer-events: auto;
                transform: scale(1);
            }

            .utst-modern-loader__card {
                display: flex;
                align-items: center;
                gap: 10px;
                min-width: 170px;
                max-width: calc(100% - 20px);
                padding: 10px 12px;
                border-radius: 12px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: rgba(8, 14, 28, 0.64);
                box-shadow: 0 10px 26px rgba(0, 0, 0, 0.28);
            }

            .utst-modern-loader__ring {
                width: 20px;
                height: 20px;
                border-radius: 50%;
                border: 2px solid rgba(255, 255, 255, 0.2);
                border-top-color: #7bb1ff;
                animation: utstLoaderSpin 0.8s linear infinite;
                flex: none;
            }

            .utst-modern-loader[data-mode="language"] .utst-modern-loader__ring {
                border-top-color: #4fd0a9;
            }

            .utst-modern-loader__body {
                display: flex;
                flex-direction: column;
                gap: 6px;
                min-width: 105px;
            }

            .utst-modern-loader__title {
                font-size: 12px;
                font-weight: 700;
                letter-spacing: 0.2px;
                color: rgba(245, 248, 255, 0.95);
                line-height: 1.2;
                white-space: nowrap;
            }

            .utst-modern-loader__line {
                width: 100%;
                height: 6px;
                border-radius: 999px;
                background: linear-gradient(90deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0.4) 48%, rgba(255, 255, 255, 0.14) 100%);
                background-size: 180% 100%;
                animation: utstLoaderShimmer 1.1s linear infinite;
            }

            html.utst-theme-dark .utst-modern-loader {
                background: linear-gradient(135deg, rgba(10, 10, 10, 0.78) 0%, rgba(20, 20, 20, 0.78) 100%) !important;
            }

            html.utst-theme-dark .utst-modern-loader__card {
                background: rgba(16, 16, 16, 0.74) !important;
                border-color: rgba(255, 255, 255, 0.14) !important;
                box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45) !important;
            }

            html.utst-theme-dark .utst-modern-loader__ring {
                border-color: rgba(255, 255, 255, 0.16) !important;
                border-top-color: #d0d0d0 !important;
            }

            html.utst-theme-dark .utst-modern-loader[data-mode="language"] .utst-modern-loader__ring {
                border-top-color: #55c89a !important;
            }

            html.utst-theme-dark .utst-modern-loader__title {
                color: rgba(245, 245, 245, 0.94) !important;
            }

            html.utst-theme-dark .utst-modern-loader__line {
                background: linear-gradient(90deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.32) 50%, rgba(255, 255, 255, 0.1) 100%) !important;
            }

            @keyframes utstLoaderSpin {
                to { transform: rotate(360deg); }
            }

            @keyframes utstLoaderShimmer {
                from { background-position: 180% 0; }
                to { background-position: -80% 0; }
            }

            #utstTranslationBox.utst-settings-open #translatorPanel {
                filter: blur(4px) saturate(0.9);
                opacity: 0.34;
                pointer-events: none;
                user-select: none;
            }

            .utst-toggle-row {
                display: flex;
                align-items: center;
                gap: 10px;
                color: rgba(255, 255, 255, 0.9);
                font-size: 13px;
                margin-bottom: 10px;
                user-select: none;
                cursor: pointer;
            }

            .utst-toggle-row input[type="checkbox"] {
                appearance: none;
                width: 36px;
                height: 20px;
                background: rgba(255, 255, 255, 0.1);
                border-radius: 20px;
                position: relative;
                cursor: pointer;
                transition: background 0.2s;
                border: 1px solid rgba(255, 255, 255, 0.1);
            }

            .utst-toggle-row input[type="checkbox"]::after {
                content: '';
                position: absolute;
                top: 2px;
                left: 2px;
                width: 14px;
                height: 14px;
                background: #fff;
                border-radius: 50%;
                transition: transform 0.2s;
                box-shadow: 0 1px 3px rgba(0,0,0,0.3);
            }

            .utst-toggle-row input[type="checkbox"]:checked {
                background: #4a90e2;
                border-color: #4a90e2;
            }

            .utst-toggle-row input[type="checkbox"]:checked::after {
                transform: translateX(16px);
            }

            .utst-blacklist-controls {
                display: flex;
                gap: 8px;
                margin-top: 8px;
            }

            .utst-blacklist-input {
                flex: 1;
                min-width: 0;
                box-sizing: border-box;
                padding: 8px 10px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.15);
                background: rgba(0, 0, 0, 0.2);
                color: #fff;
                font-size: 12px;
                font-family: inherit;
                transition: border-color 0.2s;
            }

            .utst-blacklist-input:focus {
                outline: none;
                border-color: rgba(255, 255, 255, 0.15);
                box-shadow: none;
            }

            .utst-blacklist-input:focus-visible {
                outline: none !important;
                box-shadow: none !important;
            }

            #utstTranslationBox select:focus,
            #utstTranslationBox select:focus-visible {
                outline: none !important;
                box-shadow: none !important;
            }

            .utst-language-trigger:focus,
            .utst-language-trigger:focus-visible,
            #panelThemeTrigger:focus,
            #panelThemeTrigger:focus-visible,
            .inlineLangSearch:focus,
            .inlineLangSearch:focus-visible,
            #fullscreenSourceLangSearch:focus,
            #fullscreenSourceLangSearch:focus-visible,
            #fullscreenTargetLangSearch:focus,
            #fullscreenTargetLangSearch:focus-visible {
                outline: none !important;
                outline-offset: 0 !important;
                box-shadow: none !important;
            }

            .utst-blacklist-add {
                border: none;
                border-radius: 8px;
                background: #4a90e2;
                color: #fff;
                font-size: 12px;
                font-weight: 600;
                padding: 0 12px;
                cursor: pointer;
                transition: background 0.2s;
            }

            .utst-blacklist-add:hover {
                background: #357abd;
            }

            .utst-blacklist-list {
                margin-top: 10px;
                max-height: 120px;
                overflow-y: auto;
                border: 1px solid rgba(255, 255, 255, 0.1);
                border-radius: 8px;
                padding: 8px;
                background: rgba(0, 0, 0, 0.15);
            }

            .utst-blacklist-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                font-size: 12px;
                color: rgba(255, 255, 255, 0.9);
                padding: 6px 8px;
                border-radius: 6px;
                background: rgba(255, 255, 255, 0.03);
                transition: background 0.1s;
            }

            .utst-blacklist-item:hover {
                background: rgba(255, 255, 255, 0.08);
            }

            .utst-blacklist-item + .utst-blacklist-item {
                margin-top: 4px;
            }

            .utst-blacklist-remove {
                border: none;
                border-radius: 4px;
                background: rgba(255, 255, 255, 0.1);
                color: rgba(255, 255, 255, 0.7);
                width: 20px;
                height: 20px;
                line-height: 1;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 14px;
                transition: all 0.2s;
            }

            .utst-blacklist-remove:hover {
                background: rgba(255, 77, 77, 0.2);
                color: #ff4d4d;
            }

            .utst-blacklist-empty {
                font-size: 12px;
                color: rgba(255, 255, 255, 0.5);
                padding: 4px;
                text-align: center;
            }

            .utst-shortcut-control {
                display: flex;
                align-items: center;
                gap: 8px;
                width: 100%;
                max-width: 260px;
                margin: 0 auto;
            }

            .utst-shortcut-capture {
                flex: 1;
                min-width: 0;
                height: 32px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.18);
                background: rgba(255, 255, 255, 0.08);
                color: #fff;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                font-family: inherit;
            }

            .utst-shortcut-capture.is-recording {
                border-color: #4a90e2;
                box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.22);
            }

            .utst-shortcut-reset {
                width: 32px;
                height: 32px;
                border-radius: 8px;
                border: 1px solid rgba(255, 255, 255, 0.16);
                background: rgba(255, 255, 255, 0.06);
                color: #fff;
                font-size: 15px;
                line-height: 1;
                cursor: pointer;
                font-family: inherit;
            }

            .utst-shortcut-help {
                width: 100%;
                max-width: 260px;
                margin: 5px auto 0;
                min-height: 14px;
                color: rgba(255, 255, 255, 0.58);
                font-size: 11px;
                line-height: 1.25;
            }

            html.utst-theme-blue #utstSelectionBubble {
                background: linear-gradient(135deg, rgba(30, 30, 47, 0.96) 0%, rgba(35, 35, 52, 0.96) 100%);
                border-color: rgba(255, 255, 255, 0.15);
                box-shadow: 0 8px 25px rgba(10, 14, 28, 0.5);
            }

            html.utst-theme-blue #utstSelectionBubbleDivider {
                background: rgba(255, 255, 255, 0.2);
            }

            html.utst-theme-blue #utstSelectionBubbleAction svg,
            html.utst-theme-blue #utstSelectionBubbleClose {
                color: #eaf2ff;
            }

            html.utst-theme-blue #utstTranslationBox {
                background: linear-gradient(135deg, #1e1e2f 0%, #2a2a4a 100%) !important;
                border-color: rgba(255, 255, 255, 0.10) !important;
                color: #ffffff !important;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45) !important;
            }

            html.utst-theme-blue #utstTranslationBox #dragHandle {
                background: linear-gradient(120deg, #1b1b2d, #262645) !important;
                color: #ffffff !important;
                box-shadow: inset 0 -1px 0 rgba(255, 255, 255, 0.10) !important;
            }

            html.utst-theme-blue #utstTranslationBox #translationText {
                background: rgba(255, 255, 255, 0.06) !important;
                border: 1px solid rgba(255, 255, 255, 0.16) !important;
                color: #ffffff !important;
            }

            html.utst-theme-blue #utstTranslationBox select,
            html.utst-theme-blue #utstTranslationBox input,
            html.utst-theme-blue #utstTranslationBox .utst-shortcut-capture,
            html.utst-theme-blue #utstTranslationBox .utst-shortcut-reset {
                background: rgba(255, 255, 255, 0.08) !important;
                border-color: rgba(255, 255, 255, 0.14) !important;
                color: #ffffff !important;
            }

            html.utst-theme-blue #utstTranslationBox .utst-toggle-row input[type="checkbox"] {
                background: rgba(255, 255, 255, 0.10) !important;
                border-color: rgba(255, 255, 255, 0.16) !important;
            }

            html.utst-theme-blue #utstTranslationBox .utst-toggle-row input[type="checkbox"]:checked {
                background: #4a90e2 !important;
                border-color: #8bb1ff !important;
                box-shadow: 0 0 0 2px rgba(74, 144, 226, 0.18) !important;
            }

            html.utst-theme-dark #utstSelectionBubble {
                background: linear-gradient(135deg, rgba(18, 18, 18, 0.96) 0%, rgba(28, 28, 28, 0.96) 100%) !important;
                border-color: rgba(255, 255, 255, 0.08) !important;
                box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6) !important;
            }

            html.utst-theme-dark #utstSelectionBubbleDivider {
                background: rgba(255, 255, 255, 0.15) !important;
            }

            html.utst-theme-dark #utstSelectionBubbleAction svg,
            html.utst-theme-dark #utstSelectionBubbleClose {
                color: #d0d0d0 !important;
            }

            html.utst-theme-dark #utstTranslationBox {
                background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%) !important;
                border-color: rgba(255,255,255,0.08) !important;
            }

            html.utst-theme-dark #utstTranslationBox #dragHandle {
                background: linear-gradient(120deg, #1a1a1a, #252525) !important;
            }

            html.utst-theme-dark #fullscreenPanel {
                background: linear-gradient(135deg, #121212 0%, #1e1e1e 100%) !important;
                border-color: rgba(255,255,255,0.08) !important;
            }

            html.utst-theme-blue #utstTranslationBox #settingsHeader {
                background: rgba(30, 30, 47, 0.78) !important;
                border-color: rgba(255, 255, 255, 0.14) !important;
            }

            html.utst-theme-blue #utstTranslationBox #settingsPanel {
                background: transparent !important;
            }

            html.utst-theme-dark #utstTranslationBox #settingsHeader {
                background: #1a1a1a !important;
                border-color: rgba(255, 255, 255, 0.14) !important;
            }

            html.utst-theme-dark #utstTranslationBox #settingsPanel {
                background: transparent !important;
            }

            html.utst-theme-light #utstSelectionBubble {
                background: linear-gradient(135deg, #f0f2f5 0%, #e1e4e8 100%) !important;
                border-color: rgba(0, 0, 0, 0.1) !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
            }

            html.utst-theme-light #utstSelectionBubbleDivider {
                background: rgba(0, 0, 0, 0.1) !important;
            }

            html.utst-theme-light #utstSelectionBubbleAction svg,
            html.utst-theme-light #utstSelectionBubbleClose {
                color: #4a5568 !important;
            }

            html.utst-theme-light #utstBubbleCloseMenu {
                background: rgba(255, 255, 255, 0.98) !important;
                border-color: rgba(0, 0, 0, 0.1) !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1) !important;
            }


            html.utst-theme-light .utst-bubble-menu-btn {
                color: #2d3748 !important;
            }

            html.utst-theme-light .utst-bubble-menu-btn:hover {
                background: rgba(0, 0, 0, 0.05) !important;
            }

            html.utst-theme-light #utstTranslationBox {
                background: linear-gradient(135deg, #ffffff 0%, #f7f9fc 100%) !important;
                border-color: rgba(0, 0, 0, 0.08) !important;
                color: #1a202c !important;
                box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12) !important;
            }

            html.utst-theme-light #utstTranslationBox #dragHandle {
                background: linear-gradient(120deg, #edf2f7, #e2e8f0) !important;
                color: #4a5568 !important;
                box-shadow: inset 0 -1px 0 rgba(0,0,0,0.05) !important;
            }

            html.utst-theme-light #utstTranslationBox #dragHandle > div {
                background: rgba(74, 85, 104, 0.45) !important;
            }

            html.utst-theme-light #utstTranslationBox svg:not([stroke="currentColor"]) {
                stroke: #4a5568;
            }
            html.utst-theme-light #utstTranslationBox #closeButton svg {
                stroke: #ef4444 !important;
            }

            html.utst-theme-light #utstTranslationBox #settingsButton svg path {
                stroke: #4a5568 !important;
            }

            html.utst-theme-light :where(#translatorPanel, #settingsPanel, #settingsHeader, #fullscreenPanel) :where(*) {
                color: #2d3748 !important;
            }

            html.utst-theme-light #utstTranslationBox #translationText {
                background: #f7fafc !important;
                border: 1px solid #e2e8f0 !important;
                color: #1a202c !important;
            }

            html.utst-theme-light .utst-modern-loader {
                background: linear-gradient(135deg, rgba(241, 245, 249, 0.78) 0%, rgba(226, 232, 240, 0.78) 100%) !important;
            }

            html.utst-theme-light .utst-modern-loader__card {
                background: rgba(255, 255, 255, 0.9) !important;
                border-color: rgba(148, 163, 184, 0.45) !important;
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12) !important;
            }

            html.utst-theme-light .utst-modern-loader__ring {
                border-color: rgba(71, 85, 105, 0.2) !important;
                border-top-color: #2563eb !important;
            }

            html.utst-theme-light .utst-modern-loader[data-mode="language"] .utst-modern-loader__ring {
                border-top-color: #0f9f6e !important;
            }

            html.utst-theme-light .utst-modern-loader__title {
                color: #1e293b !important;
            }

            html.utst-theme-light .utst-modern-loader__line {
                background: linear-gradient(90deg, rgba(30, 41, 59, 0.08) 0%, rgba(37, 99, 235, 0.28) 50%, rgba(30, 41, 59, 0.08) 100%) !important;
            }

            html.utst-theme-light #utstTranslationBox select,
            html.utst-theme-light #utstTranslationBox input:not([type="checkbox"]) {
                background: #ffffff !important;
                border: 1px solid #cbd5e0 !important;
                color: #2d3748 !important;
            }

            html.utst-theme-light #utstTranslationBox #bubbleBlacklistList {
                background: #ffffff !important;
                border-color: #e2e8f0 !important;
            }

            html.utst-theme-light #utstTranslationBox .utst-blacklist-item {
                background: #f7fafc !important;
                color: #2d3748 !important;
            }

            html.utst-theme-light #utstTranslationBox .utst-blacklist-empty {
                color: #a0aec0 !important;
            }

            html.utst-theme-light #utstTranslationBox .utst-blacklist-remove {
                background: #edf2f7 !important;
                color: #718096 !important;
            }

            html.utst-theme-light #utstTranslationBox #settingsPanel #bubbleBlacklistAdd {
                color: #ffffff !important;
            }

            html.utst-theme-light #utstTranslationBox #settingsPanel #bubbleBlacklistAdd:hover {
                color: #ffffff !important;
            }

            html.utst-theme-light #utstTranslationBox .utst-shortcut-capture,
            html.utst-theme-light #utstTranslationBox .utst-shortcut-reset {
                background: #ffffff !important;
                border: 1px solid #cbd5e0 !important;
                color: #2d3748 !important;
            }

            html.utst-theme-light #utstTranslationBox .utst-shortcut-help {
                color: #718096 !important;
            }

            html.utst-theme-light #utstTranslationBox #settingsHeader {
                background: #ffffff !important;
                border-color: rgba(148, 163, 184, 0.45) !important;
            }

            html.utst-theme-light #utstTranslationBox #settingsPanel {
                background: transparent !important;
            }

            html.utst-theme-light #utstTranslationBox #panelThemeTrigger {
                background: #ffffff !important;
                border: 1px solid #94a3b8 !important;
                color: #2d3748 !important;
            }

            html.utst-theme-light #utstTranslationBox #panelThemePanel {
                background: #ffffff !important;
                border: 1px solid #cbd5e0 !important;
            }

            html.utst-theme-light #utstTranslationBox #speakTooltip {
                background: #ffffff !important;
                border: 1px solid #e2e8f0 !important;
                box-shadow: 0 4px 6px rgba(0,0,0,0.05) !important;
            }

            html.utst-theme-light #utstTranslationBox #speakTooltip .utst-speak-option:hover {
                background: rgba(45, 92, 190, 0.14) !important;
                color: #1f3f73 !important;
            }

            html.utst-theme-light #utstTranslationBox #speakTooltip .utst-speak-option + .utst-speak-option {
                border-top-color: rgba(45, 69, 105, .14) !important;
            }

            html.utst-theme-blue #utstTranslationBox #speakTooltip {
                background: rgba(20, 36, 64, 0.98) !important;
                border: 1px solid rgba(139, 177, 255, 0.34) !important;
                box-shadow: 0 10px 24px rgba(6, 15, 35, 0.48) !important;
            }

            html.utst-theme-blue #utstTranslationBox #speakTooltip .utst-speak-option:hover {
                background: rgba(120, 165, 255, 0.22) !important;
                color: #e9f1ff !important;
            }

            html.utst-theme-blue #panelThemePanel {
                background: linear-gradient(135deg, #1e1e2f 0%, #2a2a4a 100%) !important;
                border: 1px solid rgba(255, 255, 255, 0.1) !important;
                box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45) !important;
                color: #ffffff !important;
            }

            html.utst-theme-light #fullscreenOverlay {
                background: rgba(0, 0, 0, 0.65) !important;
                backdrop-filter: blur(8px) !important;
            }

            html.utst-theme-light #fullscreenPanel {
                background: linear-gradient(135deg, #ffffff 0%, #f7f9fc 100%) !important;
                border-color: rgba(0, 0, 0, 0.08) !important;
                box-shadow: 0 20px 50px rgba(0,0,0,0.1) !important;
            }

            html.utst-theme-light #fullscreenPanel svg:not([stroke="currentColor"]) {
                stroke: #4a5568;
            }

            html.utst-theme-light #fullscreenPanel #fullscreenClose svg {
                stroke: #ef4444 !important;
            }

            html.utst-theme-light #fullscreenPanel :is(textarea, .utst-highlight-editor),
            html.utst-theme-light #fullscreenPanel input:not([type="checkbox"]),
            html.utst-theme-light #fullscreenPanel button[id$="LangTrigger"] {
                background: #ffffff !important;
                border: 1px solid #cbd5e0 !important;
                color: #2d3748 !important;
            }

            html.utst-theme-light #fullscreenPanel [id$="LangPanel"] {
                background: #ffffff !important;
                border: 1px solid #e2e8f0 !important;
                box-shadow: 0 10px 15px rgba(0,0,0,0.05) !important;
            }

            :host { --utst-touch: 44px; --utst-radius: 14px; }
            [hidden] { display: none !important; }
            :host :is(input, textarea, select):focus,
            :host :is(input, textarea, select):focus-visible {
                outline: none !important;
                outline-offset: 0 !important;
                box-shadow: none !important;
            }
            :host :is(button, [role="button"]):focus,
            :host :is(button, [role="button"]):focus-visible {
                outline: none !important;
                outline-offset: 0 !important;
                box-shadow: none !important;
            }
            #utstTranslationBox .utst-language-trigger:focus,
            #utstTranslationBox .utst-language-trigger:focus-visible,
            #panelThemeTrigger:focus,
            #panelThemeTrigger:focus-visible,
            .utst-inline-lang-panel .inlineLangSearch:focus,
            .utst-inline-lang-panel .inlineLangSearch:focus-visible,
            #fullscreenSourceLangSearch:focus,
            #fullscreenSourceLangSearch:focus-visible,
            #fullscreenTargetLangSearch:focus,
            #fullscreenTargetLangSearch:focus-visible {
                outline: none !important;
                outline-offset: 0 !important;
                box-shadow: none !important;
            }
            #utstTranslationBox #bubbleBlacklistInput:focus,
            #utstTranslationBox #bubbleBlacklistInput:focus-visible {
                outline: none !important;
                box-shadow: none !important;
                border-color: rgba(255, 255, 255, 0.15) !important;
            }
            #utstTranslationBox #translationText:focus,
            #utstTranslationBox #translationText:focus-visible,
            #utstTranslationBox #panelSourceText:focus,
            #utstTranslationBox #panelSourceText:focus-visible {
                outline: none !important;
                box-shadow: none !important;
            }
            :is(button, [role="button"]) { touch-action: manipulation; }
            #utstTranslationBox {
                z-index: 2147483644 !important;
                width: min(420px, calc(var(--utst-vw, 100vw) - 20px)) !important;
                max-width: calc(var(--utst-vw, 100vw) - 20px) !important;
                height: min(300px, calc(var(--utst-vh, 100vh) - 20px)) !important;
                max-height: calc(var(--utst-vh, 100vh) - 20px) !important;
                min-height: 0 !important;
                overflow: hidden !important;
                padding: 60px 14px 12px !important;
                border-radius: var(--utst-radius) !important;
                overscroll-behavior: contain;
            }
            #utstTranslationBox.utst-popup-expanded:not(.utst-settings-open) { height: min(var(--utst-expanded-popup-height, 520px), calc(var(--utst-vh, 100vh) - 20px)) !important; }
            #utstTranslationBox.utst-popup-expanded #translationTextWrap { flex: 0 0 var(--utst-collapsed-target-height, 104px) !important; }
            #utstTranslationBox.utst-popup-expanded #panelSourceSection { flex: 0 0 var(--utst-collapsed-source-height, 0px) !important; }
            #utstTranslationBox.utst-popup-expanded #translatorPanel > .utst-dictionary:not(.utst-dictionary-empty) { flex: 1 1 0 !important; }
            #utstTranslationBox.utst-dictionary-side:not(.utst-settings-open) { width: min(760px, calc(var(--utst-vw, 100vw) - 20px)) !important; }
            #utstTranslationBox.utst-dictionary-side-closed #translatorPanel > .utst-dictionary { display: none !important; }
            .utst-dictionary-toggle { display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; background: transparent; color: inherit; opacity: .55; cursor: pointer; transition: opacity .15s ease, color .15s ease; }
            .utst-dictionary-toggle[hidden] { display: none !important; }
            .utst-dictionary-toggle:hover, .utst-dictionary-toggle[aria-expanded="true"] { opacity: 1; color: #78adff; }
            .utst-dictionary-toggle:focus-visible { outline: 2px solid #6b9fff; outline-offset: 2px; border-radius: 4px; }
            .utst-dictionary-toggle svg { width: 18px; height: 18px; }
            #utstTranslationBox.utst-dictionary-side:not(.utst-settings-open) #translatorPanel {
                display: grid !important; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                grid-template-rows: auto minmax(0, 1fr); column-gap: 14px; align-items: stretch;
            }
            #utstTranslationBox.utst-dictionary-side #panelLanguageRow { grid-column: 1; grid-row: 1; }
            #utstTranslationBox.utst-dictionary-side #translationTextWrap { grid-column: 1; grid-row: 2; min-width: 0; min-height: 0 !important; }
            #utstTranslationBox.utst-dictionary-side #translatorPanel > .utst-dictionary {
                grid-column: 2; grid-row: 1 / span 2; min-width: 0; min-height: 0; margin: 0;
                padding-left: 14px; border-left: 1px solid rgba(128,145,170,.24);
            }
            #dragHandle { height: 48px !important; padding-right: 108px !important; touch-action: none; }
            #panelHeaderActions { height: 48px !important; gap: 4px !important; padding: 0 6px !important; }
            #panelHeaderActions :is(#fullscreenToggle, #settingsButton, #closeButton) {
                width: 36px; height: 36px; display: grid !important; place-items: center;
                border-radius: 9px; opacity: .82 !important; flex: 0 0 auto;
                background: transparent !important;
                transition: opacity .16s ease, transform .16s ease !important;
            }
            #panelHeaderActions :is(#fullscreenToggle, #settingsButton, #closeButton):hover,
            #panelHeaderActions :is(#fullscreenToggle, #settingsButton, #closeButton):active { opacity: 1 !important; transform: none !important; }
            #settingsButton:hover svg { stroke: #65a9ff !important; }
            #panelHeaderActions svg { width: 19px; height: 19px; }
            #panelHeaderActions [role="button"]:hover, #panelTextActions [role="button"]:hover { background: rgba(128,128,160,.16); }
            #translatorPanel:not([style*="display: none"]) { display: flex !important; flex-direction: column; height: 100%; min-height: 0; }
            #panelLanguageRow { gap: 6px; flex-shrink: 0; margin-bottom: 10px !important; }
            .utst-language-picker { position: relative; min-width: 0; flex: 1 1 0; }
            #settingsPanel .utst-language-picker { width: 100%; max-width: 260px; margin: 0 auto; }
            .utst-language-picker select { pointer-events: none; width: 100% !important; max-width: 100% !important; min-width: 0 !important; height: 40px; }
            .utst-language-trigger { position: absolute; inset: 0; width: 100%; border: 0; border-radius: 7px; padding: 0; background: transparent; color: inherit; cursor: pointer; touch-action: pan-y; }
            #panelSwap { flex: 0 0 36px; width: 36px; height: 40px; padding: 0 !important; }
            .utst-dictionary { position: relative; display: flex; flex-direction: column; flex: 0 1 43%; min-height: 40px; min-width: 0; margin-top: 12px; font-size: 13px; }
            .utst-dictionary[hidden] { display: none !important; }
            .utst-dictionary.utst-dictionary-empty { flex: 0 0 auto !important; min-height: 0 !important; }
            .utst-dictionary-empty .utst-dictionary-results { display: none; }
            #fullscreenPanel > .utst-dictionary { flex: 0 0 auto; max-height: 230px; }
            #fullscreenPanel > .utst-dictionary .utst-dictionary-results { max-height: 185px; }
            #fullscreenOverlay.utst-side-panel #fullscreenPanel > .utst-dictionary { flex: 0 1 40%; min-height: 90px; margin-top: 6px; }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenColumns {
                margin-bottom: calc(var(--utst-panel-dictionary-space, 38px) + 8px) !important;
            }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary {
                position: absolute; z-index: 4; left: 16px; right: 16px; bottom: 16px;
                height: var(--utst-panel-dictionary-height, 38px); max-height: none; min-height: 0;
                box-sizing: border-box; margin: 0; padding: 0 4px; overflow: hidden;
                border-top: 1px solid rgba(128,145,170,.25); background: #23233a;
                transition: height .22s ease;
            }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary.utst-panel-dictionary-dragging { transition: none; }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary .utst-dictionary-title {
                min-height: 37px; margin: 0; cursor: grab; touch-action: none; user-select: none;
            }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary .utst-dictionary-title:active { cursor: grabbing; }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary.utst-dictionary-empty .utst-dictionary-title { cursor: default; }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary .utst-dictionary-title:focus-visible { outline: 2px solid #78adff; outline-offset: -2px; }
            #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary .utst-dictionary-results { max-height: none; }
            :host(.utst-theme-dark) #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary { background: #1b1b1b; }
            :host(.utst-theme-light) #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary { background: #f9fbfe; }
            @media (prefers-reduced-motion: reduce) { #fullscreenOverlay.utst-panel-dictionary-docked #fullscreenPanel > .utst-dictionary { transition: none; } }
            #fullscreenOverlay.utst-drawer-settings-open #fullscreenPanel > .utst-dictionary { display: none; }
            .utst-mobile-dictionary-toggle, .utst-mobile-dictionary-handle { display: none; }
            .utst-dictionary-title { display: flex; align-items: center; gap: 10px; flex: none; margin: 0 0 9px; color: inherit; font-size: 13px; font-weight: 700; letter-spacing: .01em; }
            #translatorPanel > .utst-dictionary .utst-dictionary-title { padding-right: 40px; }
            .utst-popup-expand { position: absolute; top: -9px; right: 0; display: grid; place-items: center; width: 32px; height: 32px; padding: 6px; border: 0; border-radius: 7px; background: transparent; color: inherit; opacity: .7; cursor: pointer; }
            .utst-popup-expand[hidden] { display: none !important; }
            .utst-popup-expand:hover { opacity: 1; color: #78adff; }
            .utst-popup-expand:focus-visible { outline: 2px solid #6b9fff !important; outline-offset: 1px !important; }
            .utst-popup-expand svg { width: 18px; height: 18px; transition: transform .18s ease; }
            .utst-popup-expanded .utst-popup-expand svg { transform: rotate(180deg); }
            .utst-dictionary-side .utst-popup-expand svg { transform: rotate(-90deg); }
            #settingsPanel .utst-toggle-row[hidden] { display: none; }
            #settingsPanel .utst-engine-note, #settingsPanel #utstTools {
                margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(135,148,174,.3);
                font-size: 12px; line-height: 1.5; overflow-wrap: anywhere;
            }
            #utstDictionaryDisabled { display: block; opacity: .8; font-size: inherit; }
            #utstToolsWarning { margin: 4px 0 12px; color: inherit; opacity: .85; font-size: 12px; line-height: 1.5; }
            .utst-popup-expanded-setting { margin-top: 0; }
            .utst-dictionary-title::after { content: ''; height: 1px; flex: 1; background: currentColor; opacity: .13; }
            .utst-dictionary-results { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; padding: 0 4px 0 0; line-height: 1.55; }
            .utst-dictionary-results p { margin: 6px 0; overflow-wrap: anywhere; }
            .utst-dictionary-hint { opacity: .7; }
            .utst-dictionary-detail { margin: 0; font-size: 13px; overflow-wrap: anywhere; }
            .utst-dictionary-detail summary { cursor: pointer; padding: 7px 0; font-weight: 600; opacity: .88; }
            .utst-dictionary-detail summary:hover { opacity: 1; }
            .utst-dictionary-detail p { white-space: pre-line; }
            .utst-dictionary-word { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-bottom: 10px; }
            .utst-dictionary-word strong { font-size: 19px; font-weight: 700; letter-spacing: -.025em; }
            .utst-dictionary-word-translation { order: 2; flex-basis: 100%; display: flex; align-items: center; gap: 4px; margin-top: -6px; font-size: 12px; opacity: .7; }
            .utst-dictionary-word-translation:empty { display: none; }
            ::highlight(utst-popup-selected), ::highlight(utst-panel-selected) { color: #82c1ff; background-color: rgba(57, 145, 255, .24); }
            :host(.utst-theme-light) { --utst-highlight-selected-color: #175cb0; }
            :host(.utst-theme-light) ::highlight(utst-popup-selected), :host(.utst-theme-light) ::highlight(utst-panel-selected) { color: var(--utst-highlight-selected-color); background-color: rgba(47, 118, 224, .18); }
            .utst-dictionary-phonetic, .utst-dictionary-example { opacity: .76; }
            .utst-dictionary-phonetic:empty, .utst-relation-list:empty { display: none; }
            .utst-dictionary-sense { display: flex; align-items: flex-start; gap: 9px; margin-block: 8px; }
            .utst-sense-body { flex: 1; min-width: 0; }
            .utst-sense-body > p:first-child { margin-top: 0; }
            .utst-sense-body > p:last-child { margin-bottom: 0; }
            .utst-sense-number {
                flex: none; display: grid; place-items: center; min-width: 1.65em; height: 1.65em; margin-top: 1px;
                border-radius: 6px; background: rgba(106,159,255,.17); color: #adcfff;
                font-size: 12px; font-weight: 700; font-variant-numeric: tabular-nums;
            }
            :host(.utst-theme-light) .utst-sense-number { color: #2355a3; }
            .utst-dictionary-related { --relation-color: #83e0ce; margin-block: 12px 4px; }
            .utst-antonyms { --relation-color: #ffb59e; }
            :host(.utst-theme-light) .utst-synonyms { --relation-color: #08695e; }
            :host(.utst-theme-light) .utst-antonyms { --relation-color: #9e4023; }
            .utst-dictionary-related strong { display: block; font-size: 12px; font-weight: 650; color: var(--relation-color); }
            .utst-dictionary-related ul { display: flex; flex-wrap: wrap; gap: 5px; list-style: none; padding: 0; margin: 5px 0 0; }
            .utst-dictionary-related li {
                border-radius: 7px; padding: 3px 8px; font-size: 13px; line-height: 1.4; max-width: 100%; overflow-wrap: anywhere;
                background: color-mix(in srgb, var(--relation-color) 12%, transparent);
            }
            .utst-dictionary-example { display: block; padding-left: 10px; border-left: 2px solid rgba(100,145,225,.5); font-style: italic; }
            .utst-dictionary-example-translation { display: block; margin-top: 3px; font-style: normal; opacity: .8; }
            .utst-dictionary-example-reference { display: block; margin: 3px 0 8px; font-size: 11px; opacity: .7; overflow-wrap: anywhere; }
            .utst-dictionary-meaning { padding: 8px 0; border-top: 1px solid rgba(128,145,170,.22); }
            .utst-dictionary-part { display: inline-block; padding: 2px 7px; border-radius: 5px; background: rgba(100,145,225,.18); font-size: 11px; font-weight: 700; }
            .utst-dictionary-play { display: inline-grid; place-items: center; width: 32px; height: 32px; padding: 7px; border: 0; background: transparent; color: inherit; opacity: .7; cursor: pointer; transition: opacity .15s, transform .15s; }
            .utst-dictionary-play:hover { opacity: 1; }
            .utst-dictionary-play:active { transform: scale(.93); }
            .utst-dictionary-play svg { width: 17px; height: 17px; }
            .utst-dictionary-play-translated { width: 24px; height: 24px; padding: 4px; }
            .utst-dictionary-play-translated svg { width: 14px; height: 14px; }
            .utst-dictionary-play:focus-visible { outline: 2px solid #6b9fff !important; outline-offset: 2px !important; }
            .utst-dictionary-footer { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 12px; padding-top: 8px; border-top: 1px solid rgba(128,145,170,.22); overflow-wrap: anywhere; }
            .utst-dictionary-results a { color: inherit; font-size: 11px; opacity: .75; text-decoration: underline; }
            #panelSourceSection { display: none; }
            #panelSourceActions { display: none; }
            .utst-mobile-section-head { display: none; }
            .utst-compact-actions { display: flex; gap: 2px; }
            .utst-compact-actions button {
                appearance: none; border: 0; background: transparent; color: inherit; padding: 0;
                display: grid; place-items: center; opacity: .72; cursor: pointer;
                transition: opacity .16s ease, transform .16s ease;
            }
            .utst-compact-actions button:hover { opacity: 1; }
            .utst-compact-actions button:active { transform: scale(.9); }
            .utst-compact-actions svg { width: 17px; height: 17px; }
            .utst-copy-success { color: #65d89b !important; opacity: 1 !important; }
            .utst-copy-success svg,
            .utst-copy-success svg * { stroke: #65d89b !important; }
            #translationTextWrap { display: flex; flex-direction: column; flex: 1 1 124px; min-height: 124px !important; }
            #translationText { flex: 1; min-height: 80px !important; height: auto !important; max-height: none !important; padding: 12px !important; white-space: pre-wrap !important; overflow-wrap: anywhere; unicode-bidi: plaintext; text-align: start !important; }
            #panelTextActions { position: static !important; flex-shrink: 0; justify-content: flex-end !important; padding-top: 8px; gap: 8px; }
            #panelTextActions > div:last-child { gap: 6px !important; }
            #panelTextActions :is(#panelDictate, #speakButton, #copyButton) {
                width: 36px !important; height: 36px !important; justify-content: center; align-items: center;
                display: grid !important; place-items: center; border: 0; padding: 0; border-radius: 9px; opacity: .9 !important;
            }
            #panelTextActions :is(#panelDictate, #speakButton, #copyButton) {
                background: transparent !important; transition: opacity .16s ease, transform .16s ease !important;
            }
            #panelTextActions :is(#panelDictate, #speakButton, #copyButton):hover { opacity: 1 !important; }
            #panelTextActions :is(#panelDictate, #speakButton, #copyButton):active { transform: scale(.9); }
            #speakTooltip { bottom: 100% !important; right: 0 !important; max-width: 100%; white-space: normal !important; }
            #panelTextActions svg { width: 19px; height: 19px; }
            #utstTranslationBox #settingsHeader { top: 52px !important; left: 12px; right: 12px; height: 44px; padding: 0 6px; }
            #utstTranslationBox #settingsPanel { top: 104px; bottom: 12px; left: 12px; right: 12px; width: auto; min-width: 0 !important; max-width: none !important; padding: 8px 4px 16px !important; overscroll-behavior: contain; }
            #backButton { min-width: 36px !important; width: 36px !important; height: 36px !important; flex-basis: 36px !important; }
            #fullscreenOverlay {
                z-index: 2147483645 !important; width: min(100vw, var(--utst-vw, 100vw)) !important; height: min(100dvh, var(--utst-vh, 100dvh)) !important;
                padding: max(10px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) max(10px, env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left)) !important;
                overscroll-behavior: contain;
            }
            #fullscreenPanel { max-width: 100% !important; padding: clamp(12px, 3vw, 24px) !important; }
            #fullscreenHeader { min-height: 44px; flex-shrink: 0; gap: 12px; }
            #fullscreenClose { flex-shrink: 0; min-width: 44px; min-height: 44px; }
            #fullscreenSource, #fullscreenTarget { font-family: inherit; text-align: start; unicode-bidi: plaintext; }
            #fullscreenOverlay [role="alert"]:empty { display: none; }
            .utst-fullscreen-actions { justify-content: flex-end; flex-shrink: 0; }
            .utst-inline-lang-panel { z-index: 2147483646 !important; }
            #utstBubbleCloseMenu { max-width: calc(var(--utst-vw, 100vw) - 20px); }
            @media (max-width: 640px), (pointer: coarse) and (max-height: 500px) {
                #settingsPanel .utst-toggle-row input[type="checkbox"] { flex: 0 0 36px; }
                #fullscreenOverlay { padding: 0 !important; align-items: stretch !important; overflow: hidden !important; }
                #fullscreenPanel {
                    width: 100% !important; height: 100% !important; min-height: 0 !important; max-height: 100% !important;
                    padding: max(8px, env(safe-area-inset-top)) max(12px, env(safe-area-inset-right)) max(4px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)) !important;
                    border-radius: 0 !important; border: 0 !important; display: flex; flex-direction: column; overflow: hidden !important;
                }
                #fullscreenHeader { margin-bottom: 8px !important; }
                #fullscreenTitle { font-size: clamp(14px, 4vw, 17px) !important; }
                #fullscreenOverlay:not(.utst-side-panel) #fullscreenSettings { display: flex !important; }
                #fullscreenOverlay .utst-mobile-dictionary-toggle:not([hidden]) {
                    display: grid; place-items: center; width: 40px; height: 40px; border: 0; border-radius: 9px;
                    padding: 9px; color: inherit; background: transparent; cursor: pointer;
                }
                #fullscreenOverlay .utst-mobile-dictionary-toggle svg { width: 20px; height: 20px; }
                #fullscreenOverlay .utst-mobile-dictionary-toggle[aria-expanded="true"] { color: #78adff; }
                #fullscreenOverlay:not(.utst-mobile-dictionary-available) #fullscreenPanel > .utst-dictionary { display: none !important; }
                #fullscreenOverlay.utst-mobile-dictionary-available:not(.utst-drawer-settings-open) #fullscreenPanel {
                    padding-bottom: max(2px, env(safe-area-inset-bottom)) !important;
                }
                #fullscreenOverlay.utst-mobile-dictionary-available #fullscreenPanel > .utst-dictionary {
                    --utst-mobile-dictionary-target: 40px;
                    flex: 0 0 auto !important; min-height: 0 !important;
                    max-height: var(--utst-mobile-dictionary-height, var(--utst-mobile-dictionary-target));
                    overflow: hidden; margin-top: 4px;
                    transition: max-height .25s cubic-bezier(.2, .8, .2, 1);
                }
                #fullscreenOverlay.utst-mobile-dictionary-open #fullscreenPanel > .utst-dictionary { --utst-mobile-dictionary-target: 35%; }
                #fullscreenOverlay.utst-mobile-dictionary-expanded #fullscreenPanel > .utst-dictionary { --utst-mobile-dictionary-target: 75%; }
                #fullscreenOverlay #fullscreenPanel > .utst-dictionary.utst-dictionary-dragging { transition: none; }
                #fullscreenOverlay #fullscreenPanel > .utst-dictionary .utst-dictionary-title {
                    cursor: grab; margin: 0; line-height: 20px; touch-action: none; user-select: none;
                }
                #fullscreenOverlay #fullscreenPanel > .utst-dictionary .utst-dictionary-results {
                    flex: 0 1 auto; min-height: 0; max-height: none;
                }
                #fullscreenOverlay:not(.utst-mobile-dictionary-open) #fullscreenPanel > .utst-dictionary:not(.utst-dictionary-dragging) .utst-dictionary-results {
                    visibility: hidden;
                }
                #fullscreenOverlay .utst-mobile-dictionary-handle {
                    display: grid; place-items: center; flex: 0 0 20px; width: 100%; min-width: 0 !important;
                    height: 20px; min-height: 20px !important; padding: 0; border: 0; background: transparent;
                    color: inherit; cursor: grab; touch-action: none;
                }
                #fullscreenOverlay .utst-mobile-dictionary-handle:active { cursor: grabbing; }
                #fullscreenOverlay .utst-mobile-dictionary-handle span { width: 36px; height: 4px; border-radius: 4px; background: currentColor; opacity: .38; }
                @media (prefers-reduced-motion: reduce) { #fullscreenOverlay #fullscreenPanel > .utst-dictionary { transition: none; } }
                #fullscreenOverlay .utst-fullscreen-actions > :is(button, div) {
                    width: 40px !important; height: 40px !important; min-width: 40px !important; min-height: 40px !important;
                    border: 0 !important; background: transparent !important; flex: 0 0 40px;
                }
                #fullscreenOverlay .utst-fullscreen-actions svg { width: 18px !important; height: 18px !important; }
                #fullscreenOverlay #fullscreenFileBadge:not([hidden]) {
                    display: flex; flex: 0 0 auto; align-self: stretch; min-width: 0; max-width: 100%; padding: 1px 0;
                    overflow-x: auto; overflow-y: hidden; touch-action: pan-x; -webkit-overflow-scrolling: touch;
                }
                #fullscreenOverlay #fullscreenFileBadge .utst-file-badge { flex: none; gap: 4px; padding: 1px 3px 1px 6px; border-radius: 8px; }
                #fullscreenOverlay #fullscreenFileBadge :is(.utst-file-badge-icon, .utst-file-badge-icon svg) { width: 18px; height: 18px; }
                #fullscreenOverlay #fullscreenFileBadge button { min-height: 28px !important; min-width: 28px !important; padding: 0; }
                #fullscreenOverlay #fullscreenFileBadge .utst-file-remove { width: 28px; font-size: 18px; }
                #fullscreenColumns { display: grid !important; grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(220px, 1fr) 44px minmax(220px, 1fr); gap: 8px !important; min-height: 0 !important; flex: 1; overflow-y: auto; overscroll-behavior: contain; }
                .utst-fullscreen-column { min-height: 0; gap: 8px !important; }
                #fullscreenSwap { align-self: center; justify-self: center; width: 44px !important; height: 44px !important; margin: 0 !important; transform: rotate(calc(90deg + var(--utst-swap-rot, 0deg))) !important; }
                #fullscreenSourceWrap, #fullscreenTargetWrap { flex: 1 !important; min-height: 96px !important; height: auto !important; max-height: none !important; }
                #fullscreenSource, #fullscreenTarget { display: block; height: 100% !important; min-height: 96px !important; max-height: none !important; resize: none !important; font-size: 16px !important; padding: 12px !important; }
                .utst-fullscreen-actions { margin-top: 0 !important; }
                #fullscreenSourceLangPanel, #fullscreenTargetLangPanel { width: min(280px, calc(var(--utst-vw, 100vw) - 24px)) !important; }
            }
            @media (pointer: coarse) and (min-width: 641px) and (max-height: 500px) {
                #fullscreenColumns { grid-template-columns: minmax(0, 1fr) 44px minmax(0, 1fr); grid-template-rows: minmax(220px, 1fr); }
                #fullscreenSwap { transform: rotate(var(--utst-swap-rot, 0deg)) !important; }
            }
            @media (pointer: coarse), (max-width: 640px) {
                .utst-mobile-dictation-help:not([hidden]) {
                    flex: 0 0 auto; padding: 6px 9px; margin: 4px 0; border-radius: 7px;
                    background: rgba(96, 150, 232, .16); color: inherit; font-size: 12px; line-height: 1.35;
                }
                :is(button, [role="button"]) { min-height: var(--utst-touch) !important; min-width: var(--utst-touch) !important; }
                input:not([type="checkbox"]), textarea, select { font-size: 16px !important; }
                .utst-language-picker select { height: 44px; }
                #utstSelectionBubble { height: 48px; }
                #utstTranslationBox { padding-inline: 12px !important; }
                #backButton { flex-basis: 44px !important; }
                #utstTranslationBox {
                    padding-top: 56px !important;
                }
                #utstTranslationBox:not(.utst-settings-open) {
                    height: min(380px, calc(var(--utst-vh, 100dvh) - 20px)) !important;
                    max-height: calc(var(--utst-vh, 100dvh) - 20px) !important;
                    overflow: hidden !important;
                }
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel {
                    height: 100% !important;
                    min-height: 0 !important;
                    overflow: hidden !important;
                    overscroll-behavior: contain;
                    scrollbar-width: thin;
                }
                #utstTranslationBox.utst-mobile-keyboard-open:not(.utst-settings-open) {
                    height: calc(var(--utst-vh, 100dvh) - 20px) !important;
                    max-height: calc(var(--utst-vh, 100dvh) - 20px) !important;
                    overflow: hidden !important;
                    padding-top: 52px !important;
                    padding-bottom: 8px !important;
                }
                #utstTranslationBox.utst-mobile-keyboard-open:not(.utst-settings-open) #translatorPanel {
                    height: 100% !important;
                    min-height: 0 !important;
                    overflow: hidden !important;
                }
                #utstTranslationBox.utst-settings-open { height: min(530px, calc(var(--utst-vh, 100dvh) - 20px)) !important; }
                #utstTranslationBox.utst-dictionary-side:not(.utst-settings-open) #translatorPanel { grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr); column-gap: 10px; }
                #utstTranslationBox.utst-dictionary-side #panelLanguageRow { grid-column: 1 / -1; }
                #utstTranslationBox.utst-dictionary-side #panelSourceSection { grid-column: 1; grid-row: 2; }
                #utstTranslationBox.utst-dictionary-side #translationTextWrap { grid-row: 3; min-height: 0 !important; }
                #utstTranslationBox.utst-dictionary-side #translatorPanel > .utst-dictionary { grid-row: 2 / span 2; padding-left: 10px; }
                #panelLanguageRow { margin-bottom: 8px !important; }
                .utst-dictionary { flex: 0 1 35%; min-height: 76px; margin-top: 5px; }
                .utst-dictionary-results { padding: 0 4px 0 0; }
                #panelSourceSection {
                    display: flex; flex: 1 1 0; flex-direction: column; min-height: 0; max-height: none;
                    overflow: hidden; border-bottom: 1px solid rgba(255,255,255,.1); padding-bottom: 8px; margin-bottom: 8px;
                }
                #panelSourceActions {
                    display: flex; flex: 0 0 auto; justify-content: flex-end; align-items: center;
                    gap: 6px; min-height: 34px; padding-top: 2px;
                }
                .utst-mobile-section-head {
                    display: flex; min-height: 34px; align-items: center; justify-content: flex-end;
                    gap: 8px; padding: 0 2px; color: rgba(235,238,255,.76); font-size: 12px; font-weight: 650;
                }
                .utst-mobile-section-head > span {
                    display: none !important;
                }
                #panelSourceText {
                    flex: 1 1 0; min-width: 0; min-height: 0; width: 100%; height: auto; max-height: none;
                    overflow: auto !important; padding: 8px 2px 4px; line-height: 1.45; white-space: pre-wrap;
                    overflow-wrap: anywhere; unicode-bidi: plaintext; writing-mode: horizontal-tb; scrollbar-width: thin;
                    overscroll-behavior: contain; -webkit-overflow-scrolling: touch; touch-action: pan-y;
                }
                #translationTextWrap {
                    display: flex !important; flex: 1 1 95px; flex-direction: column; min-width: 0; min-height: 95px !important;
                    overflow: hidden;
                }
                #utstTranslationBox #translationText,
                html.utst-theme-blue #utstTranslationBox #translationText,
                html.utst-theme-light #utstTranslationBox #translationText {
                    display: block !important; flex: 1 1 0; min-width: 0; min-height: 0 !important; width: 100% !important;
                    height: auto !important; min-height: 48px !important; max-height: none !important; overflow: auto !important; white-space: pre-wrap !important;
                    overflow-wrap: anywhere; writing-mode: horizontal-tb; overscroll-behavior: contain;
                    -webkit-overflow-scrolling: touch; touch-action: pan-y; padding: 8px 2px 4px !important;
                    background: transparent !important; border: 0 !important; border-radius: 0 !important;
                }
                #panelTargetSectionHead { display: none !important; }
                #panelTextActions { padding-top: 2px; min-height: 34px; }
                #panelTextActions > div:last-child { margin-left: auto; }
                #panelTextActions #fullscreenToggle { display: none !important; }
                #panelSpeakControl.utst-speak-menu-open #speakTooltip { display: flex !important; }
                #settingsPanel .utst-settings-shortcut, #utstSectionMenu .utst-shortcut-item { display: none !important; }
                #panelSourceActions button, #panelTextActions :is(#speakButton, #copyButton) {
                    appearance: none; border: 0; padding: 0; background: transparent !important; color: inherit;
                    width: 34px !important; height: 34px !important; min-width: 34px !important; min-height: 34px !important;
                    display: grid !important; place-items: center; border-radius: 9px; opacity: .9;
                    transition: opacity .16s ease, transform .16s ease;
                }
                #panelSourceActions button:hover, #panelTextActions :is(#speakButton, #copyButton):hover { opacity: 1; }
                #panelSourceActions button:active, #panelTextActions :is(#speakButton, #copyButton):active { transform: scale(.9); }
                #panelSourceActions button svg, #panelTextActions :is(#speakButton, #copyButton) svg { width: 18px !important; height: 18px !important; }
                #utstTranslationBox .utst-mobile-editor {
                    width: 100% !important;
                    max-width: 100% !important;
                    min-width: 0 !important;
                    box-sizing: border-box !important;
                    resize: none !important;
                    border: 0 !important;
                    border-radius: 0 !important;
                    background: transparent !important;
                    color: inherit !important;
                    font-family: inherit !important;
                    font-size: 16px !important;
                    line-height: 1.45 !important;
                    white-space: pre-wrap !important;
                    overflow-wrap: anywhere !important;
                    writing-mode: horizontal-tb !important;
                    overflow-y: auto !important;
                    touch-action: pan-y !important;
                    user-select: text !important;
                    -webkit-user-select: text !important;
                }
                #panelSourceDictate:not(:disabled) { opacity: 1 !important; }
                #panelTextActions #panelDictate { display: none !important; }
                #panelSourceText:focus, #translationText:focus,
                #panelSourceText:focus-visible, #translationText:focus-visible {
                    outline: none !important; box-shadow: none !important;
                }
                #utstTranslationBox .utst-toggle-row--locked { cursor: default !important; }
                #utstTranslationBox .utst-toggle-row input[type="checkbox"]:disabled,
                #utstTranslationBox .utst-toggle-row input[type="checkbox"]:disabled:checked {
                    background: #6f7680 !important;
                    border-color: #89919d !important;
                    box-shadow: none !important;
                    cursor: not-allowed !important;
                    opacity: .72 !important;
                }
            }
            @media (pointer: coarse) and (hover: none) {
                #panelSourceClear { display: grid !important; margin-right: auto; }
            }
            :host(.utst-theme-light) #fullscreenOverlay #fullscreenPanel .utst-fullscreen-actions > :is(div, button) {
                border: 0 !important;
                background: transparent !important;
                box-shadow: none !important;
                opacity: .78 !important;
                transform: none !important;
                transition: opacity .16s ease, background .16s ease !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay #fullscreenPanel .utst-fullscreen-actions > :is(div, button):hover {
                border: 0 !important;
                background: rgba(37, 99, 235, .10) !important;
                box-shadow: none !important;
                opacity: 1 !important;
                transform: none !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel .utst-language-trigger {
                background: transparent !important;
                border: 0 !important;
                box-shadow: none !important;
                color: transparent !important;
                -webkit-text-fill-color: transparent !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage),
            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel :is(#defaultTranslateLang, #toolLanguage, #dictionaryLanguage) option {
                background: #ffffff !important;
                color: #203150 !important;
                -webkit-text-fill-color: #203150 !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel #selectionBubbleEnabled:not(:disabled):checked {
                background: #367bda !important;
                border-color: #367bda !important;
                box-shadow: none !important;
                opacity: 1 !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel #selectionBubbleEnabled:not(:disabled):checked::after {
                background: #ffffff !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel.utst-drawer-settings-open #settingsPanel #bubbleBlacklistAdd {
                background: #2563eb !important;
                border-color: #2563eb !important;
                color: #ffffff !important;
                -webkit-text-fill-color: #ffffff !important;
            }

            #settingsPanel {
                --utst-settings-control-width: 280px;
            }

            #settingsPanel :is(.utst-language-picker, #panelThemePicker) {
                width: min(var(--utst-settings-control-width), 100%) !important;
                max-width: var(--utst-settings-control-width) !important;
                margin-left: auto !important;
                margin-right: auto !important;
            }

            #settingsPanel .utst-language-picker select,
            #settingsPanel #panelThemeTrigger {
                width: 100% !important;
                min-height: 42px !important;
                height: 42px !important;
                padding: 0 42px 0 13px !important;
                border: 1px solid rgba(255, 255, 255, .16) !important;
                border-radius: 10px !important;
                background-color: rgba(255, 255, 255, .075) !important;
                color: #f4f7ff !important;
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, .035) !important;
                font-family: inherit !important;
                font-size: 13px !important;
                font-weight: 560 !important;
                line-height: 1.2 !important;
                transition: border-color .16s ease, background-color .16s ease, color .16s ease !important;
            }

            #settingsPanel .utst-language-picker select {
                appearance: none !important;
                -webkit-appearance: none !important;
                -moz-appearance: none !important;
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23d9e5ff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E") !important;
                background-position: right 13px center !important;
                background-repeat: no-repeat !important;
                background-size: 16px !important;
            }

            #settingsPanel #panelThemeTrigger {
                position: relative !important;
                justify-content: flex-start !important;
                text-align: left !important;
            }

            #settingsPanel #panelThemeTrigger svg {
                position: absolute !important;
                right: 13px !important;
                width: 16px !important;
                height: 16px !important;
                pointer-events: none !important;
            }

            #settingsPanel :is(.utst-language-picker select, #panelThemeTrigger):hover {
                border-color: rgba(145, 184, 255, .48) !important;
                background-color: rgba(118, 166, 255, .11) !important;
            }

            #settingsPanel #panelThemeTrigger:hover {
                border-color: rgba(255, 255, 255, .16) !important;
                background-color: rgba(255, 255, 255, .075) !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel .utst-language-picker {
                margin-left: 0 !important;
                margin-right: 0 !important;
            }

            :host(.utst-theme-light) #settingsPanel :is(.utst-language-picker select, #panelThemeTrigger) {
                border-color: #cbd5e1 !important;
                background-color: #ffffff !important;
                color: #203150 !important;
                box-shadow: inset 0 1px 0 rgba(255, 255, 255, .86) !important;
            }

            :host(.utst-theme-light) #settingsPanel .utst-language-picker select {
                background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23475b7c' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E") !important;
                background-position: right 13px center !important;
                background-repeat: no-repeat !important;
                background-size: 16px !important;
            }

            :host(.utst-theme-light) #settingsPanel :is(.utst-language-picker select, #panelThemeTrigger):hover {
                border-color: #93b4e7 !important;
                background-color: #f6f9ff !important;
            }

            :host(.utst-theme-light) #settingsPanel #panelThemeTrigger:hover {
                border-color: #cbd5e1 !important;
                background-color: #ffffff !important;
            }

            :host(.utst-theme-light) #panelThemePanel #panelThemeGrid button {
                border-color: #94a3b8 !important;
                background: rgba(45, 92, 190, .06) !important;
                color: #203150 !important;
            }

            :host(.utst-theme-light) #panelThemePanel #panelThemeGrid button[data-theme="light"] {
                border-color: #2d5cbe !important;
                background: rgba(45, 92, 190, .14) !important;
                box-shadow: inset 0 0 0 1px rgba(38, 61, 104, .12) !important;
            }

            :host(.utst-theme-light) #panelThemePanel #panelThemeGrid button:hover {
                border-color: #5279bb !important;
                background: rgba(45, 92, 190, .11) !important;
            }

            #fullscreenOverlay.utst-side-panel .utst-fullscreen-actions > .utst-dictate-button.utst-dictating {
                color: #65a9ff !important;
                border-color: rgba(101, 169, 255, .48) !important;
                background: rgba(101, 169, 255, .12) !important;
            }

            :host(.utst-theme-light) #fullscreenOverlay.utst-side-panel .utst-fullscreen-actions > .utst-dictate-button.utst-dictating {
                color: #2d71c9 !important;
                border-color: rgba(45, 113, 201, .5) !important;
                background: rgba(45, 113, 201, .1) !important;
            }

            #fullscreenOverlay.utst-drawer-settings-open #settingsPanel > :is(label, .utst-language-picker, #panelThemePicker, .utst-shortcut-control, .utst-shortcut-help) {
                margin-inline-start: 6px !important;
                max-width: calc(100% - 6px) !important;
            }

            #settingsPanel .utst-privacy { color: #eef2ff; }
            #settingsPanel .utst-privacy > label:not(.utst-toggle-row), label[for="utstTrigger"] { display: block; margin: 12px 0 5px; font-size: 12px; }
            #settingsPanel #utstTrigger, #settingsPanel .utst-privacy :is(select, button) {
                box-sizing: border-box; min-width: 0; width: 100%; padding: 8px 10px; min-height: 38px;
                background: rgba(130,150,200,.10); color: inherit; border: 1px solid var(--utst-settings-card-border);
                border-radius: 9px; font: inherit; font-size: 13px; cursor: pointer; color-scheme: dark;
            }
            #settingsPanel #utstTrigger { color: #eef2ff; }
            #settingsPanel .utst-privacy :is(select, button):hover { background: rgba(105,155,250,.18); }
            #settingsPanel .utst-privacy button { width: auto; max-width: 56%; font-weight: 600; overflow-wrap: anywhere; }
            #settingsPanel .utst-privacy-row { display: flex; align-items: stretch; gap: 8px; }
            #settingsPanel .utst-privacy-row :is(input, select) { flex: 1; }
            #settingsPanel .utst-privacy input[type="checkbox"] { flex-shrink: 0; }
            #utstPrivacyStatus:not(:empty) { display: block; overflow-wrap: anywhere; font-size: 12px; font-weight: 400; opacity: .8; margin-top: 4px; }
            :host(.utst-theme-light) #settingsPanel .utst-privacy, :host(.utst-theme-light) #settingsPanel #utstTrigger, :host(.utst-theme-light) #settingsPanel .utst-privacy :is(select, button) { color: #243650; color-scheme: light; }
            /* Modern settings cards */
            #settingsPanel {
                --utst-settings-card-radius: 12px;
                --utst-settings-card-border: rgba(255, 255, 255, .11);
                --utst-settings-card-bg: rgba(255, 255, 255, .045);
            }

            #settingsPanel .utst-settings-card {
                box-sizing: border-box;
                width: 100%;
                position: relative;
                margin: 0 0 12px;
                padding: 0 14px 14px;
                border: 1px solid var(--utst-settings-card-border) !important;
                border-radius: var(--utst-settings-card-radius) !important;
                background: var(--utst-settings-card-bg) !important;
                box-shadow: none;
            }

            [data-section-accent] { --section-accent: #8dbaff; }
            [data-section-accent="violet"] { --section-accent: #c3a9ff; }
            [data-section-accent="teal"] { --section-accent: #70dbc7; }
            :host(.utst-theme-light) [data-section-accent] { --section-accent: #275caa; }
            :host(.utst-theme-light) [data-section-accent="violet"] { --section-accent: #7650b0; }
            :host(.utst-theme-light) [data-section-accent="teal"] { --section-accent: #097766; }
            #settingsPanel .utst-settings-card > .utst-card-icon {
                position: absolute; inset-inline-start: 14px; top: 24px;
                width: 19px; height: 19px; color: var(--section-accent);
                pointer-events: none;
            }
            #settingsPanel .utst-card-icon svg { width: 100%; height: 100%; }
            :is(.utst-card-icon, .utst-settings-section-icon, .utst-settings-section-item-icon) svg,
            .utst-settings-section-check { stroke: var(--section-accent) !important; }
            #settingsPanel .utst-settings-card > .utst-settings-section-title {
                margin-top: 24px !important;
                margin-bottom: 14px !important;
                padding-inline-start: 28px;
                overflow-wrap: anywhere;
                font-size: 15px !important;
                line-height: 1.3;
                font-weight: 650 !important;
                letter-spacing: -.01em !important;
                text-transform: none;
                opacity: 1;
            }

            #settingsPanel .utst-settings-card > .utst-settings-section-title::after {
                display: none !important;
            }

            #settingsPanel .utst-settings-card > label {
                width: 100%;
                max-width: none;
                margin: 10px 0 5px !important;
                color: rgba(244, 247, 255, .82) !important;
                font-size: 12px !important;
                font-weight: 620;
            }

            #settingsPanel .utst-settings-card > label:first-of-type {
                margin-top: 0 !important;
            }

            #settingsPanel .utst-settings-card :is(.utst-language-picker, #panelThemePicker) {
                width: 100% !important;
                max-width: none !important;
                margin-inline: 0 !important;
            }

            #settingsPanel .utst-settings-card :is(.utst-shortcut-control, .utst-shortcut-help) {
                width: 100% !important;
                max-width: none !important;
                margin-inline: 0 !important;
            }

            #settingsPanel .utst-shortcut-capture,
            #settingsPanel .utst-shortcut-reset,
            #settingsPanel .utst-blacklist-input,
            #settingsPanel .utst-blacklist-add {
                min-height: 40px !important;
                border-radius: 9px !important;
            }

            #settingsPanel .utst-shortcut-capture,
            #settingsPanel .utst-shortcut-reset {
                border: 1px solid var(--utst-settings-card-border) !important;
                background: rgba(255, 255, 255, .065) !important;
            }

            #settingsPanel .utst-blacklist-controls {
                width: 100%;
            }

            #settingsPanel .utst-blacklist-input {
                background: rgba(255, 255, 255, .065) !important;
                border: 1px solid var(--utst-settings-card-border) !important;
            }

            #settingsPanel .utst-blacklist-add {
                background: #4f82d8 !important;
            }

            #settingsPanel .utst-blacklist-list {
                border-color: var(--utst-settings-card-border) !important;
                background: rgba(0, 0, 0, .10) !important;
            }

            #settingsPanel .utst-toggle-row {
                min-height: 40px;
                box-sizing: border-box;
                margin: 0 0 10px;
                padding: 8px 10px;
                border: 1px solid var(--utst-settings-card-border);
                border-radius: 9px;
                background: rgba(255, 255, 255, .035);
            }

            #settingsPanel .utst-settings-card.utst-about {
                margin-bottom: 0;
            }

            html.utst-theme-light #settingsPanel {
                --utst-settings-card-border: #dde4ef;
                --utst-settings-card-bg: #ffffff;
            }

            html.utst-theme-light #settingsPanel .utst-settings-card {
                box-shadow: none;
            }

            html.utst-theme-light #settingsPanel .utst-settings-card > label,
            html.utst-theme-light #settingsPanel .utst-toggle-row {
                color: #4b5d75 !important;
            }

            #utstTranslationBox #settingsHeader { min-width: 0; }
            #settingsHeaderTitle { flex: 0 0 auto; }
            .utst-settings-section-picker { position: relative; min-width: 0; max-width: min(52%, 190px); margin-left: auto; }
            #settingsHeader .utst-settings-section-trigger {
                display: flex; align-items: center; gap: 7px; width: 100%; min-width: 0; padding: 6px 8px;
                border: 0; border-radius: 9px;
                background: transparent; color: inherit; font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
            }
            #settingsHeader .utst-settings-section-trigger:hover { background: rgba(130, 165, 220, .16); }
            .utst-settings-section-icon, .utst-settings-section-item-icon { display: grid; place-items: center; flex: 0 0 auto; }
            .utst-settings-section-icon svg, .utst-settings-section-item-icon svg { width: 16px; height: 16px; }
            .utst-settings-section-current { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
            .utst-settings-section-chevron { flex: 0 0 auto; width: 14px; height: 14px; margin-left: auto; opacity: .65; transition: transform .16s ease; }
            [aria-expanded="true"] > .utst-settings-section-chevron { transform: rotate(180deg); }
            .utst-settings-section-menu {
                position: fixed; z-index: 2147483647; width: 232px; pointer-events: auto;
                color: #eef3ff; font: 13px/1.35 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; padding: 5px;
                box-sizing: border-box; border: 1px solid rgba(160, 184, 225, .2);
                border-radius: 12px; background: #202b40; box-shadow: 0 12px 30px rgba(0, 0, 0, .3);
            }
            .utst-settings-section-menu[hidden] { display: none !important; }
            #utstSectionMenu .utst-settings-section-item {
                display: flex; align-items: center; gap: 10px; width: 100%; min-width: 0; padding: 8px 9px; border: 0;
                border-radius: 8px; background: transparent; color: inherit; font: inherit; text-align: start; cursor: pointer;
            }
            #utstSectionMenu .utst-settings-section-item:hover, #utstSectionMenu .utst-settings-section-item:focus-visible { background: rgba(130, 165, 220, .14); }
            #utstSectionMenu .utst-settings-section-item[aria-checked="true"] { background: rgba(110, 160, 240, .17); font-weight: 650; }
            .utst-settings-section-item-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
            .utst-settings-section-check { width: 15px; height: 15px; opacity: 0; color: #89b5fb; }
            [aria-checked="true"] > .utst-settings-section-check { opacity: 1; }
            :is(#settingsHeader .utst-settings-section-trigger, #utstSectionMenu .utst-settings-section-item):focus-visible { outline: 2px solid #78a8f4; outline-offset: -2px; }
            :host(.utst-theme-dark) .utst-settings-section-menu { background: #242424; border-color: #484848; }
            :host(.utst-theme-light) #settingsHeader .utst-settings-section-trigger:hover { background: #e4edf9; }
            :host(.utst-theme-light) .utst-settings-section-menu { color: #243650; background: #fff; border-color: #d4dfed; box-shadow: 0 12px 30px rgba(34, 57, 91, .18); }
            :host(.utst-theme-light) #utstSectionMenu .utst-settings-section-item[aria-checked="true"] { background: #eaf1fc; }
            :host(.utst-theme-light) #utstSectionMenu .utst-settings-section-item:hover,
            :host(.utst-theme-light) #utstSectionMenu .utst-settings-section-item:focus-visible { background: #f0f5fb; }
            :host(.utst-theme-light) #settingsPanel :is(.utst-shortcut-capture, .utst-shortcut-reset, .utst-blacklist-input, .utst-blacklist-list, .utst-toggle-row) {
                background: #f3f6fb !important; border-color: #d3deec !important;
            }
            :host(.utst-theme-light) #settingsPanel .utst-blacklist-add {
                background: #315fae !important; color: #fff !important;
            }
            :host(.utst-theme-light) #settingsPanel .utst-blacklist-add:hover { background: #244b90 !important; }
            #settingsPanel .utst-dictionary-side-group {
                margin: 0 0 10px; border: 1px solid var(--utst-settings-card-border); border-radius: 9px;
                background: rgba(255,255,255,.035); overflow: hidden;
            }
            #settingsPanel .utst-dictionary-side-group > .utst-toggle-row {
                width: 100%; margin: 0; border: 0; border-radius: 0; background: transparent !important;
            }
            #settingsPanel .utst-dictionary-side-group > .utst-dictionary-side-always-setting {
                width: calc(100% - 20px); margin-inline-start: 20px; border-top: 1px solid var(--utst-settings-card-border);
            }
            :host(.utst-theme-light) #settingsPanel .utst-dictionary-side-group { background: #f3f6fb; border-color: #d3deec; }
            #settingsPanel #utstSources, #settingsPanel #utstDictionaryDisplay {
                border-top: 1px solid var(--utst-settings-card-border);
                margin-top: 14px; padding-top: 10px; overflow-wrap: anywhere;
            }
            #settingsPanel :is(#utstSources, #utstSourcesLink, .utst-toggle-row input):focus-visible {
                outline: 2px solid #649cff !important; outline-offset: 3px;
            }
            #settingsPanel .utst-source-heading {
                display: flex; align-items: center; justify-content: space-between; gap: 8px;
                margin-bottom: 5px; font-size: 13px;
            }
            #utstSourceCount {
                font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums;
                white-space: nowrap; padding: 2px 8px; border-radius: 12px;
                color: #b6d5ff; background: rgba(91,151,248,.15);
            }
            #utstNoSources:empty { display: none; }
            #utstNoSources { margin: 6px 0; font-size: 12px; line-height: 1.5; color: #ffcf8b; }
            :host(.utst-theme-light) #utstNoSources { color: #854411; }
            #settingsPanel .utst-privacy #utstSourcesLink {
                display: flex; align-items: center; text-align: start; gap: 9px;
                width: 100%; max-width: 100%; margin-top: 8px; color: #b6d5ff;
                border: 0; background: transparent;
            }
            #utstSourcesLink svg { flex: 0 0 16px; height: 16px; }
            #utstSourcesLink svg:last-child { margin-inline-start: auto; }
            #utstSourcesLink:dir(rtl) svg:last-child { transform: scaleX(-1); }
            :host(.utst-theme-light) #settingsPanel .utst-privacy #utstSourcesLink,
            :host(.utst-theme-light) #utstSourceCount { color: #2056a4; }
            #settingsPanel :is(#utstSources, #utstTools, #utstDictionaryDisplay) .utst-toggle-row {
                display: flex; align-items: center; justify-content: space-between; gap: 10px;
                padding: 7px 4px; margin-block: 0 !important; min-height: 38px;
                background: transparent !important; border: 0; border-radius: 6px;
                font-size: 13px; font-weight: 500; line-height: 1.4; overflow-wrap: anywhere;
            }
            #settingsPanel :is(#utstSources, #utstTools, #utstDictionaryDisplay) input[type="checkbox"] {
                order: 1; flex-shrink: 0; margin: 0;
            }
            #settingsPanel #utstDictionaryDisplay .utst-dictionary-side-group {
                border: 0; margin: 0; background: transparent; overflow: visible;
            }
            #settingsPanel #utstDictionaryDisplay .utst-dictionary-side-always-setting {
                border-inline-start: 2px solid var(--utst-settings-card-border);
                padding-inline-start: 10px; border-radius: 0;
            }
            #settingsPanel .utst-privacy #utstSourcesLink:hover,
            #settingsPanel :is(#utstSources, #utstTools, #utstDictionaryDisplay) .utst-toggle-row:hover {
                background: rgba(100,155,240,.10) !important;
            }
            @media (pointer: coarse) {
                #settingsPanel :is(#utstSources, #utstTools, #utstDictionaryDisplay) .utst-toggle-row { min-height: 44px; }
            }
            #settingsPanel .utst-dictionary-side-setting-disabled { opacity: .55; }
            :host(.utst-theme-light) #utstTranslationBox .utst-dictionary-toggle[aria-expanded="true"] { color: #265cad !important; }
            :host(.utst-theme-light) #utstTranslationBox :is(.utst-popup-expand, .utst-dictionary-toggle):hover { color: #265cad !important; }
            :host(.utst-theme-light) #utstTranslationBox .utst-copy-success,
            :host(.utst-theme-light) #utstTranslationBox .utst-copy-success svg,
            :host(.utst-theme-light) #utstTranslationBox .utst-copy-success svg * { color: #147c48 !important; stroke: #147c48 !important; }

            /* In the lower dictionary layout, the translation and dictionary share one scroll area. */
            #utstTranslationBox.utst-dictionary-below:not(.utst-settings-open) #translatorPanel {
                overflow-x: hidden !important; overflow-y: auto !important;
                overscroll-behavior: contain; scrollbar-width: thin; -webkit-overflow-scrolling: touch;
            }
            #utstTranslationBox.utst-dictionary-below #panelSourceSection,
            #utstTranslationBox.utst-dictionary-below #translatorPanel > .utst-dictionary {
                flex: 0 0 auto !important; max-height: none !important; overflow: visible !important;
            }
            #utstTranslationBox.utst-dictionary-below #translationTextWrap {
                flex: 0 0 147px !important; height: 147px !important; overflow: visible !important;
            }
            #utstTranslationBox.utst-dictionary-below #translatorPanel > .utst-dictionary .utst-dictionary-results {
                flex: 0 0 auto; overflow: visible; max-height: none;
            }
            #utstTranslationBox.utst-dictionary-below #panelSourceText {
                flex: 0 0 auto !important; height: auto !important; max-height: none !important; overflow: visible !important;
            }
            #utstTranslationBox.utst-dictionary-below #translatorPanel #translationText {
                flex: 1 1 0 !important; height: auto !important; min-height: 100px !important;
                overflow-y: auto !important; overscroll-behavior: auto;
            }
            @media (pointer: coarse), (max-width: 640px) {
                /* Keep both editors usable when the keyboard reduces the visual viewport. */
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel {
                    overflow-y: auto !important;
                }
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel :is(#panelSourceSection, #translationTextWrap) {
                    flex: 1 0 106px !important; height: auto !important; min-height: 106px !important;
                    overflow: hidden !important;
                }
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel #panelSourceSection {
                    margin-bottom: 4px; padding-bottom: 0;
                }
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel :is(#panelSourceText, #translationText) {
                    flex: 1 1 0 !important; min-height: 60px !important; height: auto !important;
                    overflow-y: auto !important; touch-action: auto !important;
                }
                #utstTranslationBox.utst-dictionary-side:not(.utst-settings-open) #translatorPanel {
                    grid-template-rows: auto repeat(2, minmax(110px, 1fr));
                }
            }
            .utst-notice:not([hidden]) {
                display: flex !important; align-items: flex-start; gap: 4px; min-width: 0;
                line-height: 1.45; font-size: 13px; overflow-wrap: anywhere;
            }
            .utst-notice-text { flex: 1; min-width: 0; align-self: center; }
            .utst-notice > button {
                display: grid; place-items: center; position: relative; flex: none;
                width: 28px; height: 28px; min-width: 28px !important; min-height: 28px !important;
                padding: 0; border: 0; border-radius: 7px; color: inherit; background: transparent;
                font-size: 18px; cursor: pointer; opacity: .8;
            }
            .utst-notice > button:is(:hover, :focus-visible) { background: rgba(128,128,128,.16); opacity: 1; }
            .utst-notice > button:focus-visible { outline: 2px solid currentColor; }
            .utst-notice-close::before, .utst-notice-close::after {
                content: ''; grid-area: 1 / 1; width: 14px; height: 2px; border-radius: 2px;
                background: currentColor; transform: rotate(45deg);
            }
            .utst-notice-close::after { transform: rotate(-45deg); }
            .utst-panel-error:not([hidden]) { flex: 1 1 0; min-height: 0; overflow-y: auto; }
            #utstTranslationBox #translatorPanel .utst-panel-error:not([hidden]) + #translationText { display: none !important; }
            @media (pointer: coarse), (max-width: 640px) {
                .utst-notice > button { width: 34px; height: 34px; }
                #utstTranslationBox:not(.utst-settings-open) #translatorPanel :is(#panelSourceSection, #translationTextWrap):has(.utst-mobile-dictation-help:not([hidden])) {
                    flex-basis: auto !important; overflow-y: auto !important;
                }
            }
            @media (prefers-reduced-motion: reduce) {
                *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
            }
`;

export function getShadowSafeStyleText(cssText) {
            return cssText.replace(/html\.(utst-theme-[a-z]+)\s+/g, ':host(.$1) ');
        }

export function setImportantStyle(el, prop, value) {
            if (!el) return;
            el.style.setProperty(prop, value, 'important');
        }
