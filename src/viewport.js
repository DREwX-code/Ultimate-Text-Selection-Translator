function viewportExtent(visual, layout, fallback) {
    return Math.min(visual || fallback, layout || fallback);
}

export function getViewport(win) {
    const view = win.visualViewport;
    const { scrollX = 0, scrollY = 0, innerWidth, innerHeight } = win;
    if (view && Math.abs((view.scale || 1) - 1) > 0.001) {
        return { left: scrollX, top: scrollY, width: innerWidth, height: innerHeight };
    }
    const root = win.document?.documentElement;
    return {
        left: scrollX + (view?.offsetLeft || 0),
        top: scrollY + (view?.offsetTop || 0),
        width: viewportExtent(view?.width, root?.clientWidth, innerWidth),
        height: viewportExtent(view?.height, root?.clientHeight, innerHeight)
    };
}

export function clampPosition(left, top, width, height, viewport, margin = 10) {
    return { left: Math.max(viewport.left + margin, Math.min(left, viewport.left + viewport.width - width - margin)),
        top: Math.max(viewport.top + margin, Math.min(top, viewport.top + viewport.height - height - margin)) };
}
export function positionMenu(panel, anchor, win) {
    const view = getViewport(win), rect = anchor.getBoundingClientRect();
    panel.style.maxWidth = `${Math.max(0, view.width - 20)}px`;
    panel.style.maxHeight = `${Math.max(0, view.height - 20)}px`;
    panel.style.overflowY = 'auto';
    const height = panel.offsetHeight;
    const below = rect.bottom + win.scrollY + 4;
    const top = below + height > view.top + view.height - 10 ? rect.top + win.scrollY - height - 4 : below;
    const position = clampPosition(rect.left + win.scrollX, top, panel.offsetWidth, height, view);
    panel.style.left = `${position.left}px`;
    panel.style.top = `${position.top}px`;
}

// The section picker lives directly in the shadow root, outside the scrolling popup.
export function positionSectionMenu(menu, trigger, win) {
    const view = getViewport(win);
    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const gap = 6;
    menu.style.maxWidth = Math.max(0, view.width - 2 * margin) + 'px';
    menu.style.maxHeight = Math.max(0, view.height - 2 * margin) + 'px';
    const width = menu.offsetWidth;
    const height = menu.offsetHeight;
    const left = view.left - win.scrollX;
    const top = view.top - win.scrollY;
    const below = rect.bottom + gap;
    const above = rect.top - gap - height;
    const y = below + height <= top + view.height - margin || above < top + margin ? below : above;
    const position = clampPosition(rect.right - width, y, width, height, { ...view, left, top }, margin);
    menu.style.left = position.left + 'px';
    menu.style.top = position.top + 'px';
}
