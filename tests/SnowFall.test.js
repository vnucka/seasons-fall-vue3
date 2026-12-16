/* eslint-disable vue/one-component-per-file -- тесты монтируют несколько служебных компонентов с хуком */
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, getLastContext, installBrowserMocks, runFrame, runFrames, trackAlpha} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому снежинки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/** Снежинки для проверок покрова: диаметр 6 px и скорость 100 px/с — ровно 5 px за кадр по экрану 720 px. */
const SLOW_SNOW = {count: 2, minSize: 6, maxSize: 6, minSpeed: 100, maxSpeed: 100};

/** Кадров, за которые снежинки SLOW_SNOW залетают на экран, долетают до низа и оседают на покрове. */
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

	const [{default: snowFallComponent}, {useSnowFall}, vue] = await Promise.all([
		import('../src/SnowFall.vue'),
		import('../src/useFall.js'),
		import('vue'),
	]);

	return {
		snowFallComponent,
		useSnowFall,
		createApp: vue.createApp,
		h:         vue.h,
		nextTick:  vue.nextTick,
		ref:       vue.ref,
	};
};

describe('SnowFall component', () => {
	beforeEach(() => {
		installBrowserMocks();

		// Снежинки рождаются на середине пути над экраном и за кадр летят ровно на 5 px — момент посадки на покров известен
		vi.spyOn(Math, 'random').mockReturnValue(0.5);
	});

	afterEach(() => {
		vi.restoreAllMocks();
		delete window.devicePixelRatio;
		document.body.innerHTML = '';
	});

	test('Renders nothing: the snow is drawn on a canvas over the page', async () => {
		const warn       = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const root       = document.createElement('div');

		createApp(snowFallComponent).mount(root);
		await nextTick();

		expect(root.children).toHaveLength(0);
		expect(root.textContent).toBe('');
		expect(warn).not.toHaveBeenCalled();
		expect(getCanvas()).toBe(null);

		warn.mockRestore();
	});

	test('Stays idle without the enabled prop', async () => {
		const {snowFallComponent, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {count: 2}).mount(root);
		await nextTick();

		expect(useSnowFall().isEnabled.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('enabled prop starts the continuous snow at mount; unmount removes the layer and resets the mode', async () => {
		const {snowFallComponent, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');
		const app  = createApp(snowFallComponent, {enabled: true, count: 2});

		app.mount(root);
		await nextTick();

		expect(useSnowFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		app.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(useSnowFall().isEnabled.value).toBe(false);
	});

	test('Props are registered before the snow starts, so a button launches the layer with them', async () => {
		const {snowFallComponent, useSnowFall, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {zIndex: 77, count: 2}).mount(root);
		await nextTick();

		useSnowFall().enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('77');
	});

	test('Prop changes go to the running layer on the fly', async () => {
		const {snowFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const zIndex = ref(1000);
		const root   = document.createElement('div');

		createApp({
			setup: () => () => h(snowFallComponent, {enabled: true, count: 2, zIndex: zIndex.value}),
		}).mount(root);
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('1000');

		zIndex.value = 5;
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('5');
	});

	test('opacity prop fades the falling flakes on the fly', async () => {
		const {snowFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const opacity = ref(1);
		const root    = document.createElement('div');

		createApp({
			setup: () => () => h(snowFallComponent, {enabled: true, ...SLOW_SNOW, opacity: opacity.value}),
		}).mount(root);
		await nextTick();

		const alphas = trackAlpha(getLastContext());

		runFrame(FIRST_FRAME_MS);

		opacity.value = 0.4;
		await nextTick();

		runFrame(FIRST_FRAME_MS + FRAME_MS);

		// SLOW_SNOW: снежинки одного размера, поэтому их alpha равна слою; затем слой сбрасывает alpha перед покровом
		expect(alphas.slice(0, 2)).toEqual([1, 1]);
		expect(alphas.slice(3, 5)).toEqual([0.4, 0.4]);
	});

	test('pixelRatio and fps props reach the running layer: the canvas scales, the frames are limited', async () => {
		Object.defineProperty(window, 'devicePixelRatio', {configurable: true, value: 2});

		const {snowFallComponent, createApp, h, nextTick, ref} = await loadVue();
		const pixelRatio = ref(1);
		const fps        = ref(60);
		const root       = document.createElement('div');

		createApp({
			setup: () => () => h(snowFallComponent, {enabled: true, count: 2, pixelRatio: pixelRatio.value, fps: fps.value}),
		}).mount(root);
		await nextTick();

		// По умолчанию — в CSS-пикселях, даже на retina
		expect(getCanvas().width).toBe(1280);

		pixelRatio.value = 2;
		await nextTick();

		expect(getCanvas().width).toBe(2560);
		expect(getLastContext().setTransform).toHaveBeenLastCalledWith(2, 0, 0, 2, 0, 0);

		// Экран 120 Гц: при пределе 60 показывается каждый второй кадр — по одной очистке canvas на показанный кадр
		getLastContext().clearRect.mockClear();
		runFrames(10, (1000 / 120));

		expect(getLastContext().clearRect).toHaveBeenCalledTimes(5);

		fps.value = 120;
		await nextTick();
		getLastContext().clearRect.mockClear();
		runFrames(10, (1000 / 120), (10 * (1000 / 120)));

		expect(getLastContext().clearRect).toHaveBeenCalledTimes(10);
	});

	test('exclude prop cuts the element out of the layer: the snow stays behind it', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const card = document.createElement('div');
		const root = document.createElement('div');

		card.id = 'news';
		card.getBoundingClientRect = () => ({left: 10, top: 20, right: 110, bottom: 60});
		document.body.appendChild(card);

		createApp(snowFallComponent, {enabled: true, count: 2, exclude: '#news'}).mount(root);
		await nextTick();
		runFrame(16);

		// Запас 1 px и округление наружу: 10…110 × 20…60 -> 9…111 × 19…61
		expect(getLastContext().clearRect).toHaveBeenCalledWith(9, 19, 102, 42);
	});

	test('A palette prop reaches the layer: flakes come in the palette colors', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {enabled: true, count: 2, color: ['#ff0000', '#00ff00']}).mount(root);
		await nextTick();
		runFrame(16);

		// При random 0.5 снежинки берут цвет по индексу 1
		expect(getLastContext().fillStyle).toBe('#00ff00');
	});

	test('Without settle the flakes leave the screen: no snow cover is drawn', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {enabled: true, ...SLOW_SNOW}).mount(root);
		await nextTick();

		const context = getLastContext();

		createClock().ticks(LANDING_FRAMES);

		expect(context.createLinearGradient).not.toHaveBeenCalled();
		expect(context.moveTo).not.toHaveBeenCalled();
	});

	test('settle prop with settings grows the cover limited by its maxHeight', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {enabled: true, ...SLOW_SNOW, settle: {maxHeight: 20, meltRate: 2}}).mount(root);
		await nextTick();

		const context = getLastContext();

		createClock().ticks(LANDING_FRAMES);

		// Снежинки долетели и осели: покров нарисован, затемнение у земли — от верхушки покрова (720 − 20) до земли
		expect(context.createLinearGradient).toHaveBeenCalledWith(0, 700, 0, 720);
		expect(context.fill).toHaveBeenCalled();
	});

	test('settle prop without settings uses the cover defaults', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const root = document.createElement('div');

		createApp(snowFallComponent, {enabled: true, ...SLOW_SNOW, settle: true}).mount(root);
		await nextTick();

		const context = getLastContext();

		createClock().ticks(LANDING_FRAMES);

		// По умолчанию покров не выше 48 px
		expect(context.createLinearGradient).toHaveBeenCalledWith(0, 672, 0, 720);
	});

	test('settle-on prop roofs the element: the snow piles on its top edge, without settle too', async () => {
		const {snowFallComponent, createApp, nextTick} = await loadVue();
		const card = document.createElement('div');
		const root = document.createElement('div');

		card.id = 'shelf';
		card.getBoundingClientRect = () => ({left: 0, top: 200, right: 1280, bottom: 260});
		document.body.appendChild(card);

		createApp(snowFallComponent, {enabled: true, ...SLOW_SNOW, settleOn: '#shelf'}).mount(root);
		await nextTick();

		const context = getLastContext();

		createClock().ticks(LANDING_FRAMES);

		// Снежинки долетели до крыши и осели на ней: покров рисуется над карточкой, клип начинается от её верхнего края
		expect(context.moveTo).toHaveBeenCalledWith(0, 200);
		expect(context.clip).toHaveBeenCalled();
		expect(context.fill).toHaveBeenCalled();

		// Без settle земли нет: ни одна часть градиента не уходит к нижнему краю экрана (у крыши свой градиент в локальных координатах)
		expect(context.createLinearGradient.mock.calls.filter(([, , , y]) => (720 === y))).toEqual([]);
	});
});
