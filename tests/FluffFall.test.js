/* eslint-disable vue/one-component-per-file -- тесты монтируют несколько служебных компонентов с хуком */
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, getContexts, getLastContext, installBrowserMocks, runFrame} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому пушинки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/** Пушинки для проверок оседания: размер 6 px и скорость 100 px/с — ровно 5 px за кадр по экрану 720 px. */
const SLOW_FLUFF = {count: 2, minSize: 6, maxSize: 6, minSpeed: 100, maxSpeed: 100};

/** Кадров, за которые пушинки SLOW_FLUFF залетают на экран и ложатся на ковёр у нижнего края. */
const LANDING_FRAMES = 220;

/** Часы теста: первый кадр в FIRST_FRAME_MS, каждый следующий — через FRAME_MS. */
const createClock = () => {
	/** Время последнего кадра, мс; 0 — кадра ещё не было. */
	let now = 0;

	/** Прогнать один кадр. */
	const tick = () => {
		now = (0 === now ? FIRST_FRAME_MS : (now + FRAME_MS));

		runFrame(now);
	};

	return {
		tick,
		/** Прогнать count кадров. */
		ticks: (count) => {
			for (let frame = 0; frame < count; frame++) {
				tick();
			}
		},
	};
};

/**
 * Загрузить компонент, хук и Vue заново: общий контроллер — синглтон на модуль, каждому тесту нужен чистый
 * (вместе с набором спрайтов вида), а Vue берём из того же реестра модулей, что и компонент, — иначе он не увидит
 * компоненты, смонтированные «старой» копией Vue.
 */
const loadVue = async () => {
	vi.resetModules();

	const [{default: fluffFallComponent}, {useFluffFall, useLeavesFall, useSnowFall}, vue] = await Promise.all([
		import('../src/FluffFall.vue'),
		import('../src/useFall.js'),
		import('vue'),
	]);

	return {
		fluffFallComponent,
		useFluffFall,
		useLeavesFall,
		useSnowFall,
		createApp: vue.createApp,
		h:         vue.h,
		nextTick:  vue.nextTick,
		ref:       vue.ref,
	};
};

describe('FluffFall component', () => {
	beforeEach(() => {
		installBrowserMocks();

		// Пушинки рождаются на середине пути над экраном и за кадр летят ровно 5 px — момент посадки на ковёр известен
		vi.spyOn(Math, 'random').mockReturnValue(0.5);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Renders nothing: the fluff is drawn on a canvas over the page', async () => {
		const warn       = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const {fluffFallComponent, createApp, nextTick} = await loadVue();
		const root       = document.createElement('div');

		createApp(fluffFallComponent).mount(root);
		await nextTick();

		expect(root.children).toHaveLength(0);
		expect(root.textContent).toBe('');
		expect(warn).not.toHaveBeenCalled();
		expect(getCanvas()).toBe(null);

		warn.mockRestore();
	});

	test('Stays idle without the enabled prop', async () => {
		const {fluffFallComponent, useFluffFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {count: 2}).mount(root);
		await nextTick();

		expect(useFluffFall().isEnabled.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('enabled prop starts the continuous fluff at mount; unmount removes the layer and resets the mode', async () => {
		const {fluffFallComponent, useFluffFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');
		const app  = createApp(fluffFallComponent, {enabled: true, count: 2});

		app.mount(root);
		await nextTick();

		expect(useFluffFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		app.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(useFluffFall().isEnabled.value).toBe(false);
	});

	test('Manages the fluff, not the snow or the leaves: their states stay untouched', async () => {
		const {fluffFallComponent, useFluffFall, useLeavesFall, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {enabled: true, count: 2}).mount(root);
		await nextTick();

		expect(useFluffFall().isEnabled.value).toBe(true);
		expect(useSnowFall().isEnabled.value).toBe(false);
		expect(useLeavesFall().isEnabled.value).toBe(false);
	});

	test('Props are registered before the fluff starts, so a button launches the layer with them', async () => {
		const {fluffFallComponent, useFluffFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {zIndex: 77, count: 2}).mount(root);
		await nextTick();

		useFluffFall().enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('77');
	});

	test('Prop changes go to the running layer on the fly', async () => {
		const {fluffFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const zIndex = ref(1000);
		const root   = document.createElement('div');

		createApp({
			setup: () => () => h(fluffFallComponent, {enabled: true, count: 2, zIndex: zIndex.value}),
		}).mount(root);
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('1000');

		zIndex.value = 5;
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('5');
	});

	test('A palette prop reaches the layer: the fluff sprites are tinted with the palette colors', async () => {
		const {fluffFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {enabled: true, count: 2, color: ['#ff0000', '#00ff00']}).mount(root);
		await nextTick();
		runFrame(FIRST_FRAME_MS);

		// При random 0.5 пушинки берут цвет по индексу 1: набор спрайтов построен под второй цвет (растрёпы окрашены только им)
		const spriteContexts = getContexts().slice(1);
		const curls          = spriteContexts.flatMap((context, index) => (1 === (index % 2) ? [context] : []));

		expect(spriteContexts).toHaveLength(6);
		expect(curls.every((context) => ('#00ff00' === context.fillStyle))).toBe(true);
	});

	test('The fluff is drawn as pictures, not circles: the layer only draws sprites', async () => {
		const {fluffFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {enabled: true, count: 3}).mount(root);
		await nextTick();

		const context = getLastContext();

		runFrame(FIRST_FRAME_MS);

		expect(context.drawImage).toHaveBeenCalledTimes(3);
		expect(context.arc).not.toHaveBeenCalled();
		expect(context.fill).not.toHaveBeenCalled();
	});

	test('Without settle the landed fluff leaves the screen: only the flying fluff is drawn, nothing lies at the bottom', async () => {
		const {fluffFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {enabled: true, ...SLOW_FLUFF}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();
		context.fill.mockClear();

		clock.tick();

		expect(context.translate).toHaveBeenCalledTimes(2);
		expect(context.fill).not.toHaveBeenCalled();
	});

	test('settle prop grows a carpet: the landed fluff lies under the flying ones, drawn with its picture', async () => {
		const {fluffFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(fluffFallComponent, {enabled: true, ...SLOW_FLUFF, settle: {meltRate: 0}}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();
		context.drawImage.mockClear();

		clock.tick();

		// Две летящие пушинки и две осевшие на ковре — картинками, без заливок: не снежные «барханы»
		expect(context.translate).toHaveBeenCalledTimes(4);
		expect(context.drawImage).toHaveBeenCalledTimes(4);
		expect(context.fill).not.toHaveBeenCalled();

		/** Осевшие пушинки: лежат у самой земли. */
		const groundedY = context.translate.mock.calls.map(([, y]) => y).filter((y) => 700 < y);

		expect(groundedY).toHaveLength(2);
	});
});
