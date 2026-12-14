/* eslint-disable vue/one-component-per-file -- тесты монтируют несколько служебных компонентов с хуком */
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, getLastContext, installBrowserMocks, runFrame} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому лепестки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/** Лепестки для проверок ковра: длина 6 px и скорость 100 px/с — ровно 5 px за кадр по экрану 720 px. */
const SLOW_PETALS = {count: 2, minSize: 6, maxSize: 6, minSpeed: 100, maxSpeed: 100};

/** Кадров, за которые лепестки SLOW_PETALS залетают на экран, долетают до низа и оседают на ковре. */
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
 * Загрузить компонент, хук и Vue заново: общий контроллер — синглтон на модуль, каждому тесту нужен чистый,
 * а Vue берём из того же реестра модулей, что и компонент, — иначе он не увидит компоненты, смонтированные «старой» копией Vue.
 */
const loadVue = async () => {
	vi.resetModules();

	const [{default: sakuraFallComponent}, {useSakuraFall, useSnowFall}, vue] = await Promise.all([
		import('../src/SakuraFall.vue'),
		import('../src/useFall.js'),
		import('vue'),
	]);

	return {
		sakuraFallComponent,
		useSakuraFall,
		useSnowFall,
		createApp: vue.createApp,
		h:         vue.h,
		nextTick:  vue.nextTick,
		ref:       vue.ref,
	};
};

describe('SakuraFall component', () => {
	beforeEach(() => {
		installBrowserMocks();

		// Лепестки рождаются на середине пути над экраном и за кадр летят ровно на 5 px — момент посадки на ковёр известен
		vi.spyOn(Math, 'random').mockReturnValue(0.5);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Renders nothing: the petals are drawn on a canvas over the page', async () => {
		const warn       = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const {sakuraFallComponent, createApp, nextTick} = await loadVue();
		const root       = document.createElement('div');

		createApp(sakuraFallComponent).mount(root);
		await nextTick();

		expect(root.children).toHaveLength(0);
		expect(root.textContent).toBe('');
		expect(warn).not.toHaveBeenCalled();
		expect(getCanvas()).toBe(null);

		warn.mockRestore();
	});

	test('Stays idle without the enabled prop', async () => {
		const {sakuraFallComponent, useSakuraFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {count: 2}).mount(root);
		await nextTick();

		expect(useSakuraFall().isEnabled.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('enabled prop starts the continuous sakura at mount; unmount removes the layer and resets the mode', async () => {
		const {sakuraFallComponent, useSakuraFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');
		const app  = createApp(sakuraFallComponent, {enabled: true, count: 2});

		app.mount(root);
		await nextTick();

		expect(useSakuraFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		app.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(useSakuraFall().isEnabled.value).toBe(false);
	});

	test('Manages the sakura, not the snow: the snow state stays untouched', async () => {
		const {sakuraFallComponent, useSakuraFall, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {enabled: true, count: 2}).mount(root);
		await nextTick();

		expect(useSakuraFall().isEnabled.value).toBe(true);
		expect(useSnowFall().isEnabled.value).toBe(false);
	});

	test('Props are registered before the petals start, so a button launches the layer with them', async () => {
		const {sakuraFallComponent, useSakuraFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {zIndex: 77, count: 2}).mount(root);
		await nextTick();

		useSakuraFall().enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('77');
	});

	test('Prop changes go to the running layer on the fly', async () => {
		const {sakuraFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const zIndex = ref(1000);
		const root   = document.createElement('div');

		createApp({
			setup: () => () => h(sakuraFallComponent, {enabled: true, count: 2, zIndex: zIndex.value}),
		}).mount(root);
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('1000');

		zIndex.value = 5;
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('5');
	});

	test('A palette prop reaches the layer: petals come in the palette colors', async () => {
		const {sakuraFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {enabled: true, count: 2, color: ['#ff0000', '#00ff00']}).mount(root);
		await nextTick();
		runFrame(16);

		// При random 0.5 лепестки берут цвет по индексу 1
		expect(getLastContext().fillStyle).toBe('#00ff00');
	});

	test('Without settle the landed petals leave the screen: only the flying petals are drawn', async () => {
		const {sakuraFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {enabled: true, ...SLOW_PETALS}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();

		clock.tick();

		expect(context.translate).toHaveBeenCalledTimes(2);
	});

	test('settle prop grows a petal carpet: landed petals lie on it besides the flying ones', async () => {
		const {sakuraFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(sakuraFallComponent, {enabled: true, ...SLOW_PETALS, settle: true}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();

		clock.tick();

		expect(context.translate).toHaveBeenCalledTimes(4);

		/** Осевшие лепестки: лежат у самой земли. */
		const groundedY = context.translate.mock.calls.map(([, y]) => y).filter((y) => 700 < y);

		expect(groundedY).toHaveLength(2);
	});
});
