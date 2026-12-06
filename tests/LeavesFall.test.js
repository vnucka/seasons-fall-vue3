/* eslint-disable vue/one-component-per-file -- тесты монтируют несколько служебных компонентов с хуком */
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, getLastContext, installBrowserMocks, runFrame} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому листья летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/** Листья для проверок ковра: длина 6 px и скорость 100 px/с — ровно 5 px за кадр по экрану 720 px. */
const SLOW_LEAVES = {count: 2, minSize: 6, maxSize: 6, minSpeed: 100, maxSpeed: 100};

/** Кадров, за которые листья SLOW_LEAVES залетают на экран, долетают до низа и оседают на ковре. */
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

	const [{default: leavesFallComponent}, {useLeavesFall, useSnowFall}, vue] = await Promise.all([
		import('../src/LeavesFall.vue'),
		import('../src/useFall.js'),
		import('vue'),
	]);

	return {
		leavesFallComponent,
		useLeavesFall,
		useSnowFall,
		createApp: vue.createApp,
		h:         vue.h,
		nextTick:  vue.nextTick,
		ref:       vue.ref,
	};
};

describe('LeavesFall component', () => {
	beforeEach(() => {
		installBrowserMocks();

		// Листья рождаются на середине пути над экраном и за кадр летят ровно на 5 px — момент посадки на ковёр известен
		vi.spyOn(Math, 'random').mockReturnValue(0.5);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Renders nothing: the leaves are drawn on a canvas over the page', async () => {
		const warn       = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const {leavesFallComponent, createApp, nextTick} = await loadVue();
		const root       = document.createElement('div');

		createApp(leavesFallComponent).mount(root);
		await nextTick();

		expect(root.children).toHaveLength(0);
		expect(root.textContent).toBe('');
		expect(warn).not.toHaveBeenCalled();
		expect(getCanvas()).toBe(null);

		warn.mockRestore();
	});

	test('Stays idle without the enabled prop', async () => {
		const {leavesFallComponent, useLeavesFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {count: 2}).mount(root);
		await nextTick();

		expect(useLeavesFall().isEnabled.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('enabled prop starts the continuous leaf fall at mount; unmount removes the layer and resets the mode', async () => {
		const {leavesFallComponent, useLeavesFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');
		const app  = createApp(leavesFallComponent, {enabled: true, count: 2});

		app.mount(root);
		await nextTick();

		expect(useLeavesFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		app.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(useLeavesFall().isEnabled.value).toBe(false);
	});

	test('Manages the leaves, not the snow: the snow state stays untouched', async () => {
		const {leavesFallComponent, useLeavesFall, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {enabled: true, count: 2}).mount(root);
		await nextTick();

		expect(useLeavesFall().isEnabled.value).toBe(true);
		expect(useSnowFall().isEnabled.value).toBe(false);
	});

	test('Props are registered before the leaves start, so a button launches the layer with them', async () => {
		const {leavesFallComponent, useLeavesFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {zIndex: 77, count: 2}).mount(root);
		await nextTick();

		useLeavesFall().enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('77');
	});

	test('Prop changes go to the running layer on the fly', async () => {
		const {leavesFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const zIndex = ref(1000);
		const root   = document.createElement('div');

		createApp({
			setup: () => () => h(leavesFallComponent, {enabled: true, count: 2, zIndex: zIndex.value}),
		}).mount(root);
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('1000');

		zIndex.value = 5;
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('5');
	});

	test('A palette prop reaches the layer: leaves come in the palette colors', async () => {
		const {leavesFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {enabled: true, count: 2, color: ['#ff0000', '#00ff00']}).mount(root);
		await nextTick();
		runFrame(16);

		// При random 0.5 листья берут цвет по индексу 1
		expect(getLastContext().fillStyle).toBe('#00ff00');
	});

	test('Without settle the landed leaves leave the screen: only the flying leaves are drawn', async () => {
		const {leavesFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {enabled: true, ...SLOW_LEAVES}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();

		clock.tick();

		expect(context.translate).toHaveBeenCalledTimes(2);
	});

	test('settle prop grows a leaf carpet: landed leaves lie on it besides the flying ones', async () => {
		const {leavesFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(leavesFallComponent, {enabled: true, ...SLOW_LEAVES, settle: true}).mount(root);
		await nextTick();

		const context = getLastContext();
		const clock   = createClock();

		clock.ticks(LANDING_FRAMES);

		context.translate.mockClear();

		clock.tick();

		expect(context.translate).toHaveBeenCalledTimes(4);

		/** Осевшие листья: лежат у самой земли. */
		const groundedY = context.translate.mock.calls.map(([, y]) => y).filter((y) => 700 < y);

		expect(groundedY).toHaveLength(2);
	});
});
