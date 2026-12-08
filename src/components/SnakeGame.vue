<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLocalStorage } from '@vueuse/core';
import { isDark } from '../theme';

type Point = { x: number; y: number };
type State = 'idle' | 'running' | 'paused' | 'over';

const GRID = 20;
const CANVAS_PX = 400;
const BASE_TICK_MS = 130;
const MIN_TICK_MS = 60;

const { t } = useI18n();

const root = useTemplateRef<HTMLElement>('root');
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');

const state = ref<State>('idle');
const score = ref(0);
const best = useLocalStorage('snake-best', 0);

let snake: Point[] = [];
let dir: Point = { x: 1, y: 0 };
let queue: Point[] = [];
let apple: Point = { x: 0, y: 0 };
let timer: number | undefined;

const tickMs = computed(() => Math.max(MIN_TICK_MS, BASE_TICK_MS - score.value * 3));

function reset() {
    const mid = Math.floor(GRID / 2);
    snake = [
        { x: mid, y: mid },
        { x: mid - 1, y: mid },
        { x: mid - 2, y: mid },
    ];
    dir = { x: 1, y: 0 };
    queue = [];
    score.value = 0;
    placeApple();
}

function placeApple() {
    const free: Point[] = [];
    for (let y = 0; y < GRID; y++)
        for (let x = 0; x < GRID; x++) if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
    apple = free[Math.floor(Math.random() * free.length)];
}

function schedule() {
    window.clearTimeout(timer);
    if (state.value === 'running') timer = window.setTimeout(step, tickMs.value);
}

function step() {
    const next = queue.shift();
    if (next) dir = next;

    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    const eats = head.x === apple.x && head.y === apple.y;
    // The tail moves away this tick unless the snake grows, so it is not a collision.
    const body = eats ? snake : snake.slice(0, -1);
    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;

    if (hitWall || body.some((s) => s.x === head.x && s.y === head.y)) {
        state.value = 'over';
        best.value = Math.max(best.value, score.value);
        draw();
        return;
    }

    snake = [head, ...body];
    if (eats) {
        score.value++;
        if (snake.length === GRID * GRID) {
            state.value = 'over';
            best.value = Math.max(best.value, score.value);
            draw();
            return;
        }
        placeApple();
    }
    draw();
    schedule();
}

function turn(to: Point) {
    if (state.value === 'idle' || state.value === 'over') start();
    if (state.value !== 'running') return;
    const last = queue[queue.length - 1] ?? dir;
    // Ignore reversing into yourself and repeated presses of the same direction.
    if (last.x + to.x === 0 && last.y + to.y === 0) return;
    if (last.x === to.x && last.y === to.y) return;
    if (queue.length < 3) queue.push(to);
}

function start() {
    if (state.value === 'idle' || state.value === 'over') reset();
    state.value = 'running';
    root.value?.focus({ preventScroll: true });
    draw();
    schedule();
}

function pause() {
    if (state.value !== 'running') return;
    state.value = 'paused';
    window.clearTimeout(timer);
}

function toggle() {
    if (state.value === 'running') pause();
    else start();
}

const KEYS: Record<string, Point> = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
};

function onKey(e: KeyboardEvent) {
    // Let buttons inside the game handle their own Enter / Space.
    if (e.target instanceof HTMLButtonElement && (e.key === ' ' || e.key === 'Enter')) return;
    const move = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (move) {
        e.preventDefault();
        turn(move);
    } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggle();
    } else if (e.key === 'Escape') {
        pause();
    }
}

function onFocusOut(e: FocusEvent) {
    if (!root.value?.contains(e.relatedTarget as Node | null)) pause();
}

let touchStart: Point | null = null;
function onTouchStart(e: TouchEvent) {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
}
function onTouchEnd(e: TouchEvent) {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.x;
    const dy = e.changedTouches[0].clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) {
        toggle();
        return;
    }
    turn(Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) });
}

function draw() {
    const ctx = canvas.value?.getContext('2d');
    if (!ctx) return;
    const css = getComputedStyle(document.documentElement);
    const color = (name: string) => css.getPropertyValue(name).trim();
    const cell = CANVAS_PX / GRID;

    ctx.fillStyle = color('--paper-2');
    ctx.fillRect(0, 0, CANVAS_PX, CANVAS_PX);

    // Dotted grid
    ctx.fillStyle = color('--line');
    ctx.globalAlpha = 0.25;
    for (let y = 1; y < GRID; y++) for (let x = 1; x < GRID; x++) ctx.fillRect(x * cell - 1, y * cell - 1, 2, 2);
    ctx.globalAlpha = 1;

    if (snake.length === 0) return;

    // Apple: a red pixel blob with a stalk and a teal leaf.
    const ax = apple.x * cell;
    const ay = apple.y * cell;
    const p = cell / 5;
    ctx.fillStyle = color('--red');
    ctx.fillRect(ax + p, ay + p * 1.5, p * 3, p * 3);
    ctx.fillRect(ax + p * 0.5, ay + p * 2, p * 4, p * 2);
    ctx.fillStyle = color('--ink');
    ctx.fillRect(ax + p * 2.25, ay + p * 0.5, p * 0.5, p);
    ctx.fillStyle = color('--teal');
    ctx.fillRect(ax + p * 2.75, ay + p * 0.5, p, p * 0.6);

    // Snake: ink body, orange head, with a 1px gap between segments.
    snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? color('--orange') : color('--ink');
        ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
    });

    // Eyes on the head, facing the direction of travel.
    const h = snake[0];
    const cx = h.x * cell + cell / 2;
    const cy = h.y * cell + cell / 2;
    const fwd = cell * 0.18;
    const side = cell * 0.22;
    const eye = Math.max(2, cell * 0.14);
    ctx.fillStyle = color('--paper');
    for (const sgn of [-1, 1]) {
        const ex = cx + dir.x * fwd + dir.y * side * sgn;
        const ey = cy + dir.y * fwd + dir.x * side * sgn;
        ctx.fillRect(ex - eye / 2, ey - eye / 2, eye, eye);
    }
}

function onVisibility() {
    if (document.hidden) pause();
}

onMounted(() => {
    const el = canvas.value!;
    const dpr = window.devicePixelRatio || 1;
    el.width = CANVAS_PX * dpr;
    el.height = CANVAS_PX * dpr;
    el.getContext('2d')?.scale(dpr, dpr);
    reset();
    draw();
    document.addEventListener('visibilitychange', onVisibility);
});

onBeforeUnmount(() => {
    window.clearTimeout(timer);
    document.removeEventListener('visibilitychange', onVisibility);
});

watch(isDark, () => requestAnimationFrame(draw));

const fmt = (n: number) => String(n).padStart(3, '0');
</script>

<template>
    <div
        ref="root"
        tabindex="0"
        role="application"
        :aria-label="t('snake.label')"
        class="mx-auto w-full max-w-[400px] focus:outline-none"
        @keydown="onKey"
        @focusout="onFocusOut"
    >
        <div class="mb-2 flex justify-between text-sm" aria-live="polite">
            <span><span class="text-muted">{{ t('snake.score') }}:</span> {{ fmt(score) }}</span>
            <span><span class="text-muted">{{ t('snake.best') }}:</span> {{ fmt(best) }}</span>
        </div>

        <div class="relative border-2 border-ink shadow-[5px_5px_0_var(--color-orange)]">
            <canvas
                ref="canvas"
                class="block aspect-square w-full touch-none [image-rendering:pixelated]"
                @touchstart.passive="onTouchStart"
                @touchend="onTouchEnd"
            ></canvas>

            <div
                v-if="state !== 'running'"
                class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-paper/75 p-4 text-center"
            >
                <p v-if="state === 'over'" class="text-2xl font-bold tracking-widest text-red">
                    {{ t('snake.over') }}
                </p>
                <p v-else-if="state === 'paused'" class="text-2xl font-bold tracking-widest">
                    {{ t('snake.paused') }}
                </p>
                <button
                    type="button"
                    class="cursor-pointer border border-ink bg-paper px-3 py-1 font-medium before:text-orange before:content-['>_'] hover:bg-ink hover:text-paper"
                    @click="start"
                >
                    {{ state === 'over' ? t('snake.restart') : state === 'paused' ? t('snake.resume') : t('snake.start') }}
                </button>
            </div>
        </div>

        <p class="mt-4 text-center text-xs text-muted pointer-coarse:hidden">{{ t('snake.controls') }}</p>

        <div class="mx-auto mt-5 hidden w-max grid-cols-3 gap-1.5 pointer-coarse:grid" aria-hidden="true">
            <span></span>
            <button type="button" tabindex="-1" class="dpad" @click="turn(KEYS.ArrowUp)">&uarr;</button>
            <span></span>
            <button type="button" tabindex="-1" class="dpad" @click="turn(KEYS.ArrowLeft)">&larr;</button>
            <button type="button" tabindex="-1" class="dpad" @click="toggle">{{ state === 'running' ? '❚❚' : '▶' }}</button>
            <button type="button" tabindex="-1" class="dpad" @click="turn(KEYS.ArrowRight)">&rarr;</button>
            <span></span>
            <button type="button" tabindex="-1" class="dpad" @click="turn(KEYS.ArrowDown)">&darr;</button>
            <span></span>
        </div>
    </div>
</template>

<style scoped>
@reference '../style.css';

.dpad {
    @apply size-12 cursor-pointer border border-ink bg-paper-2 text-lg select-none active:bg-ink active:text-paper;
}
</style>
