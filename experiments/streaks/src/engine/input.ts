/**
 * Pointer, wheel, press-and-hold and keyboard, reduced to two signals: where the pointer is and
 * how hard the viewer is pushing. Pushing eases in fast and lets go slowly, so the picture settles
 * back to calm on its own.
 */
export interface Input {
    /** Pointer in [-1, 1], +y up; the camera rig eases towards it. */
    readonly pointer: readonly [number, number];
    /** Eased push, 0 calm … 1 flat out. */
    readonly intensity: number;
    update(dt: number): void;
    destroy(): void;
}

export function createInput(
    element: HTMLElement,
    options: { reducedMotion: () => boolean }
): Input {
    const pointer: [number, number] = [0, 0];
    let holding = false;
    let keyHolding = false;
    /** Accumulated wheel impulse, decaying on its own. */
    let impulse = 0;
    let intensity = 0;

    const onMove = (e: PointerEvent) => {
        pointer[0] = (e.clientX / window.innerWidth) * 2 - 1;
        pointer[1] = 1 - (e.clientY / window.innerHeight) * 2;
    };
    const onDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        holding = true;
        element.setPointerCapture?.(e.pointerId);
    };
    const onUp = () => {
        holding = false;
    };
    const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
        impulse = Math.min(impulse + Math.abs(pixels) * 0.0016, 1.4);
    };
    const isField = (t: EventTarget | null) =>
        t instanceof HTMLElement &&
        (t.tagName === 'INPUT' || t.tagName === 'SELECT');
    const onKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Space' && !isField(e.target)) {
            e.preventDefault();
            keyHolding = true;
        }
    };
    const onKeyUp = (e: KeyboardEvent) => {
        if (e.code === 'Space') keyHolding = false;
    };
    const onBlur = () => {
        holding = false;
        keyHolding = false;
    };

    window.addEventListener('pointermove', onMove);
    element.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    element.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    return {
        pointer,
        get intensity() {
            return intensity;
        },
        update(dt: number) {
            impulse *= Math.exp(-dt * 0.9);
            const reduced = options.reducedMotion();
            const goal =
                Math.min((holding || keyHolding ? 1 : 0) + impulse, 1) *
                (reduced ? 0.2 : 1);
            // Fast to build up, slow to release.
            const rate = goal > intensity ? 1.5 : 0.38;
            intensity += (goal - intensity) * (1 - Math.exp(-rate * dt));
        },
        destroy() {
            window.removeEventListener('pointermove', onMove);
            element.removeEventListener('pointerdown', onDown);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
            element.removeEventListener('wheel', onWheel);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('blur', onBlur);
        },
    };
}
