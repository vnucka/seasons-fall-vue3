import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, installBrowserMocks, isLoopRunning, runFrame} from './helpers.js';

/* eslint-disable vue/one-component-per-file -- тесты монтируют несколько служебных компонентов с хуком */

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому снежинки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/** Снежинки для проверок мягкого выключения: диаметр 6 px и скорость 100 px/с — ровно 5 px за кадр по экрану 720 px. */
const SLOW_SNOW = {count: 2, minSize: 6, maxSize: 6, minSpeed: 100, maxSpeed: 100};

/** Кадров до момента, когда снежинки SLOW_SNOW на экране, но ни одна не улетела за низ. */
const ON_SCREEN_FRAMES = 145;

/** Кадров, за которые снежинки SLOW_SNOW после выключения улетают за нижний край. */
const GONE_FRAMES = 72;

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
 * Загрузить хук, виды и Vue заново: общие контроллеры — синглтоны на модуль, каждому тесту нужен чистый,
 * а Vue берём из того же реестра модулей, что и хук, — иначе хук не увидит компоненты, смонтированные «старой» копией Vue.
 */
const loadFresh = async () => {
	vi.resetModules();

	const [{useFall, useLeavesFall, useSnowFall}, {snowFallKind}, vue] = await Promise.all([
		import('../src/useFall.js'),
		import('seasons-fall'),
		import('vue'),
	]);

	return {useFall, useLeavesFall, useSnowFall, snowFallKind, createApp: vue.createApp, h: vue.h, nextTick: vue.nextTick};
};

describe('useSnowFall', () => {
	beforeEach(() => {
		vi.useFakeTimers();

		// Снежинки рождаются на середине пути над экраном (y = -361.5) и за кадр летят ровно на 5 px — положение известно на любом кадре
		vi.spyOn(Math, 'random').mockReturnValue(0.5);

		// После включения фейковых таймеров подменяем rAF заново: кадры тест крутит сам
		installBrowserMocks();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Snow is off by default', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall();

		await nextTick();

		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(snow.isFinishing.value).toBe(false);
		expect(snow.timedDurationSeconds.value).toBe(10);
		expect(getCanvas()).toBe(null);
	});

	test('enable() starts the shared layer, disable() finishes it softly', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.enable();
		await nextTick();

		expect(snow.isEnabled.value).toBe(true);
		expect(snow.isActive.value).toBe(true);
		expect(snow.isFinishing.value).toBe(false);
		expect(getCanvas()).not.toBe(null);
		expect(isLoopRunning()).toBe(true);

		snow.disable();
		await nextTick();

		expect(snow.isEnabled.value).toBe(false);

		// Снежинки ещё не зашли на экран — хвоста нет, слой снимается сразу
		expect(snow.isFinishing.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('disable() leaves the tail flying: isFinishing holds until the last flake is gone', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall(SLOW_SNOW);
		const clock                  = createClock();

		snow.enable();
		await nextTick();
		clock.ticks((1 + ON_SCREEN_FRAMES));
		snow.disable();
		await nextTick();

		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isFinishing.value).toBe(true);
		expect(snow.isActive.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		clock.ticks((GONE_FRAMES - 1));

		expect(snow.isFinishing.value).toBe(true);

		clock.ticks(1);

		expect(snow.isFinishing.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('toggle() switches the continuous snow on and off', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.toggle();
		await nextTick();

		expect(snow.isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		snow.toggle();
		await nextTick();

		expect(snow.isEnabled.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('startTimed() interrupts the continuous snow and lights the timed "button"', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.enable();
		await nextTick();
		snow.startTimed(5);
		await nextTick();

		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isTimedRunning.value).toBe(true);
		expect(snow.timedDurationSeconds.value).toBe(5);

		// Тот же слой, без разрыва
		expect(snow.isActive.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		vi.advanceTimersByTime(4999);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(true);

		vi.advanceTimersByTime(1);
		await nextTick();

		// Отсчёт истёк — кнопка гаснет; хвоста нет (снежинки не успели зайти на экран), слой снят
		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('startTimed() without arguments runs for the default 10 seconds', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.startTimed();
		await nextTick();
		vi.advanceTimersByTime(9999);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(true);

		vi.advanceTimersByTime(1);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);
	});

	test('The timed "button" goes dark while the tail is still flying', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall(SLOW_SNOW);
		const clock                  = createClock();

		snow.startTimed(2);
		await nextTick();
		clock.ticks((1 + ON_SCREEN_FRAMES));
		vi.advanceTimersByTime(2000);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isFinishing.value).toBe(true);
		expect(snow.isActive.value).toBe(true);
		expect(getCanvas()).not.toBe(null);

		clock.ticks(GONE_FRAMES);

		expect(snow.isFinishing.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('stopTimed() aborts the countdown and finishes the snow softly', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.startTimed(10);
		await nextTick();
		snow.stopTimed();
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);

		vi.advanceTimersByTime(10000);
		await nextTick();

		expect(snow.isActive.value).toBe(false);
		expect(getCanvas()).toBe(null);
	});

	test('toggleTimed() starts the timed snow and a second click interrupts it', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.toggleTimed(10);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(true);
		expect(snow.timedDurationSeconds.value).toBe(10);
		expect(getCanvas()).not.toBe(null);

		snow.toggleTimed();
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
	});

	test('Repeated startTimed() restarts the countdown with the new duration', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.startTimed(10);
		await nextTick();
		vi.advanceTimersByTime(8000);
		snow.startTimed(5);
		await nextTick();

		expect(snow.timedDurationSeconds.value).toBe(5);

		// Прежние 10 секунд истекли бы сейчас — отсчёт же начат заново
		vi.advanceTimersByTime(2000);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(true);
		expect(snow.isActive.value).toBe(true);

		vi.advanceTimersByTime(3000);
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);
	});

	test('enable() interrupts the timed snow, and the cancelled timer no longer finishes it', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.startTimed(5);
		await nextTick();
		snow.enable();
		await nextTick();

		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isEnabled.value).toBe(true);

		vi.advanceTimersByTime(5000);
		await nextTick();

		expect(snow.isActive.value).toBe(true);
		expect(snow.isEnabled.value).toBe(true);
	});

	test('Every hook call shares one layer and one state', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const buttons                 = useSnowFall();
		const layer                   = useSnowFall({count: 2});

		buttons.enable();
		await nextTick();

		expect(layer.isEnabled.value).toBe(true);
		expect(document.querySelectorAll('canvas')).toHaveLength(1);

		layer.disable();
		await nextTick();

		expect(buttons.isEnabled.value).toBe(false);
		expect(layer.isActive.value).toBe(false);
	});

	test('useFall(kind) hands out the same shared hook as the kind shortcut', async () => {
		const {useFall, useSnowFall, snowFallKind} = await loadFresh();

		expect(useFall(snowFallKind)).toBe(useSnowFall());
	});

	test('Params from any hook call apply to the layer', async () => {
		const {useSnowFall, nextTick} = await loadFresh();

		useSnowFall({zIndex: 77});

		const snow = useSnowFall({count: 2});

		snow.enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('77');
	});

	test('update() changes the running layer on the fly', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.enable();
		await nextTick();
		snow.update({zIndex: 5});

		expect(getCanvas().style.zIndex).toBe('5');
	});

	test('stop() removes the layer at once and resets both modes', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.enable();
		await nextTick();
		snow.startTimed(5);
		await nextTick();
		snow.stop();
		await nextTick();

		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isTimedRunning.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
		expect(snow.isFinishing.value).toBe(false);
		expect(getCanvas()).toBe(null);

		// Отменённый таймер больше не завершает снег
		vi.advanceTimersByTime(5000);
		await nextTick();

		expect(snow.isActive.value).toBe(false);
	});

	test('pause() freezes the running layer and resume() restarts it', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({count: 2});

		snow.enable();
		await nextTick();

		expect(isLoopRunning()).toBe(true);

		snow.pause();

		expect(isLoopRunning()).toBe(false);

		snow.resume();

		expect(isLoopRunning()).toBe(true);
	});

	test('autoStart enables the snow when the hook is called outside a component', async () => {
		const {useSnowFall, nextTick} = await loadFresh();
		const snow                   = useSnowFall({autoStart: true, count: 2});

		await nextTick();

		expect(snow.isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);
	});

	test('autoStart binds the layer to the lifetime of its component', async () => {
		const {useSnowFall, createApp, h, nextTick} = await loadFresh();

		let snow = null;

		const root = document.createElement('div');
		const app  = createApp({
			setup: () => {
				snow = useSnowFall({autoStart: true, count: 2});

				return () => h('div');
			},
		});

		app.mount(root);
		await nextTick();

		expect(getCanvas()).not.toBe(null);
		expect(snow.isEnabled.value).toBe(true);

		app.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isActive.value).toBe(false);
	});

	test('Unmounting a component that only reads the state keeps the snow running', async () => {
		const {useSnowFall, createApp, h, nextTick} = await loadFresh();

		let owner  = null;
		let reader = null;

		/** Смонтировать простой компонент, который при setup вызывает хук. */
		const mount = (setupHook) => {
			const root = document.createElement('div');
			const app  = createApp({
				setup: () => {
					setupHook();

					return () => h('div');
				},
			});

			app.mount(root);

			return app;
		};

		const ownerApp = mount(() => {
			owner = useSnowFall({autoStart: true, count: 2});
		});

		await nextTick();

		const readerApp = mount(() => {
			reader = useSnowFall();
		});

		await nextTick();

		expect(reader).toBe(owner);
		expect(reader.isEnabled.value).toBe(true);

		readerApp.unmount();
		await nextTick();

		expect(getCanvas()).not.toBe(null);
		expect(owner.isActive.value).toBe(true);

		ownerApp.unmount();
		await nextTick();

		expect(getCanvas()).toBe(null);
		expect(owner.isEnabled.value).toBe(false);
	});
});

describe('useLeavesFall next to useSnowFall', () => {
	beforeEach(() => {
		vi.useFakeTimers();

		installBrowserMocks();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Kinds keep separate layers and separate state: both can fall at once', async () => {
		const {useSnowFall, useLeavesFall, nextTick} = await loadFresh();
		const snow                                 = useSnowFall({count: 2});
		const leaves                               = useLeavesFall({count: 2});

		snow.enable();
		leaves.enable();
		await nextTick();

		expect(document.querySelectorAll('canvas')).toHaveLength(2);
		expect(snow.isEnabled.value).toBe(true);
		expect(leaves.isEnabled.value).toBe(true);

		snow.disable();
		await nextTick();

		expect(snow.isActive.value).toBe(false);
		expect(leaves.isActive.value).toBe(true);
		expect(document.querySelectorAll('canvas')).toHaveLength(1);

		leaves.stop();
		await nextTick();

		expect(document.querySelectorAll('canvas')).toHaveLength(0);
	});

	test('Params of one kind do not leak into the other', async () => {
		const {useSnowFall, useLeavesFall, nextTick} = await loadFresh();

		useLeavesFall({zIndex: 77});

		const snow = useSnowFall({count: 2});

		snow.enable();
		await nextTick();

		expect(getCanvas().style.zIndex).toBe('1000');
	});

	test('The timed mode of the leaves is independent from the snow timer', async () => {
		const {useSnowFall, useLeavesFall, nextTick} = await loadFresh();
		const snow                                 = useSnowFall({count: 2});
		const leaves                               = useLeavesFall({count: 2});

		snow.enable();
		await nextTick();
		leaves.startTimed(3);
		await nextTick();

		expect(snow.isEnabled.value).toBe(true);
		expect(leaves.isEnabled.value).toBe(false);
		expect(leaves.isTimedRunning.value).toBe(true);

		vi.advanceTimersByTime(3000);
		await nextTick();

		// Листья закончились, снег идёт
		expect(leaves.isTimedRunning.value).toBe(false);
		expect(leaves.isActive.value).toBe(false);
		expect(snow.isActive.value).toBe(true);
	});
});
