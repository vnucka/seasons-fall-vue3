import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, installBrowserMocks, runFrames} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому пушинки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/**
 * Кадров, за которые пушинки (при random 0.5 — скорость 30 px/с) проходят путь от места рождения над экраном до входа на экран:
 * рождаются не выше 363 px над краем и за кадр летят на 1.5 px — хватает с запасом.
 */
const ON_SCREEN_FRAMES = 260;

/**
 * Загрузить кнопки, слой, хук и Vue заново: общий контроллер — синглтон на модуль, каждому тесту нужен чистый,
 * а Vue берём из того же реестра модулей, что и компоненты, — иначе он не увидит компоненты, смонтированные «старой» копией Vue.
 */
const loadVue = async () => {
	vi.resetModules();

	const [{FluffFall: fluffFall, FluffFallTimedButton: fluffFallTimedButton, FluffFallToggleButton: fluffFallToggleButton, useFluffFall, useLeavesFall, useSnowFall}, {getFluffShape}, vue] = await Promise.all([
		import('../src/index.js'),
		import('seasons-fall'),
		import('vue'),
	]);

	return {
		fluffFall,
		fluffFallTimedButton,
		fluffFallToggleButton,
		useFluffFall,
		useLeavesFall,
		useSnowFall,
		getFluffShape,
		createApp:          vue.createApp,
		createCommentVNode: vue.createCommentVNode,
		h:                  vue.h,
		nextTick:           vue.nextTick,
	};
};

/**
 * Смонтировать компонент с пропсами (и, если задано, содержимым слота) в новом корне на странице.
 *
 * @param {Awaited<ReturnType<loadVue>>} vue
 * @param {import('vue').Component} component
 * @param {Record<string, unknown>} [props]
 * @param {(h: Function) => unknown[]} [slotContent] Внутренности слота: vnode'ы, собранные через h.
 * @param {string} [className] Класс проекта на кнопке: попадает в корневой элемент, как класс из шаблона проекта.
 *
 * @returns {Promise<{root: HTMLElement, app: {unmount: () => void}, button: HTMLButtonElement}>}
 */
const mount = async (vue, component, props = {}, slotContent = null, className = undefined) => {
	const root = document.createElement('div');

	document.body.append(root);

	const app = vue.createApp({
		render: () => vue.h(component, {class: className, ...props}, (slotContent ? {default: () => slotContent(vue.h)} : undefined)),
	});

	app.mount(root);
	await vue.nextTick();

	return {root, app, button: root.querySelector('button')};
};

/** Цифра в углу пушинки: идёт в разметке сразу за svg. */
const getBadge = (root) => root.querySelector('svg').nextElementSibling;

describe('FluffFallToggleButton', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(Math, 'random').mockReturnValue(0.5);

		// После включения фейковых таймеров подменяем rAF заново: кадры тест крутит сам
		installBrowserMocks();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Is a fluff button: the SVG is the tuft the falling fluff is drawn with — hairs, core and seed', async () => {
		const vue    = await loadVue();
		const {root} = await mount(vue, vue.fluffFallToggleButton);

		const button    = root.querySelector('button');
		const svg       = root.querySelector('svg');
		const tuft      = vue.getFluffShape('tuft', 1);
		const circles   = svg.querySelectorAll('circle');
		const [ellipse] = svg.querySelectorAll('ellipse');

		expect(button.type).toBe('button');
		expect(button.getAttribute('type')).toBe('button');
		expect(button.getAttribute('aria-pressed')).toBe('false');
		expect(button.getAttribute('aria-label')).toBe('Пух');
		expect(button.getAttribute('title')).toBe('Пух');
		expect(svg.getAttribute('viewBox')).toBe('-0.55 -0.55 1.1 1.1');
		// Волоски — тем же контуром, что первый спрайт слоя
		expect(svg.querySelector('path').getAttribute('d')).toBe(tuft.path);
		// Ядро — круг (погасшая кнопка — контур, под курсором и горящая — заливка), семечко — вытянутый эллипс в основании веера
		expect(circles).toHaveLength(1);
		expect(circles[0].getAttribute('cx')).toBe(String(tuft.core.x));
		expect(circles[0].getAttribute('cy')).toBe(String(tuft.core.y));
		expect(circles[0].getAttribute('r')).toBe(String(tuft.core.radius));
		// Никакой прозрачности: у ядра и семечка нет атрибута fill-opacity
		expect(svg.querySelector('[fill-opacity]')).toBe(null);
		expect(ellipse.getAttribute('rx')).toBe(String(tuft.seed.radiusX));
		expect(ellipse.getAttribute('ry')).toBe(String(tuft.seed.radiusY));
		// Погасшая кнопка без подписи — только пушинка
		expect(root.textContent).toBe('');
	});

	test('A click starts the continuous fluff and lights the fluff up; another click finishes it softly', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallToggleButton);

		button.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('true');

		// Пушинки рождаются над экраном: прокручиваем кадры, пока они зайдут на экран, — только теперь есть что долетать
		runFrames(ON_SCREEN_FRAMES, FRAME_MS, FIRST_FRAME_MS);

		button.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isEnabled.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
		// Мягкое выключение: слой остаётся, пока пушинки долетают
		expect(getCanvas()).not.toBe(null);
		expect(vue.useFluffFall().isFinishing.value).toBe(true);
	});

	test('Works without a layer component: the layer belongs to the kind, and unmounting the button leaves the fluff flying', async () => {
		const vue = await loadVue();
		const {app, button} = await mount(vue, vue.fluffFallToggleButton);

		button.click();
		await vue.nextTick();

		app.unmount();
		await vue.nextTick();

		expect(vue.useFluffFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);
	});

	test('Lights up together with the layer: enable() on the hook lights the button, disable() puts it out', async () => {
		const vue = await loadVue();

		await mount(vue, vue.fluffFall);
		const {button} = await mount(vue, vue.fluffFallToggleButton);

		vue.useFluffFall().enable();
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('true');

		vue.useFluffFall().disable();
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('Shows the caption under the fluff and takes the fluff size', async () => {
		const vue = await loadVue();
		const {root} = await mount(vue, vue.fluffFallToggleButton, {label: 'Тополиный пух', size: 64});
		const icon   = root.querySelector('svg').parentElement;

		expect(root.textContent).toBe('Тополиный пух');
		expect(icon.style.width).toBe('64px');
		expect(icon.style.height).toBe('64px');
	});

	test('The title prop renames the button', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallToggleButton, {title: 'Запустить пух'});

		expect(button.getAttribute('title')).toBe('Запустить пух');
		expect(button.getAttribute('aria-label')).toBe('Запустить пух');
	});

	test('The icon prop replaces the fluff with the given picture', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallToggleButton, {icon: './fluff.svg'});

		const image = root.querySelector('img');

		expect(image.getAttribute('src')).toBe('./fluff.svg');
		expect(image.getAttribute('alt')).toBe('');
		expect(root.querySelector('svg')).toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('The slot replaces the fluff with custom markup and leaves the button unstyled: only the project class lands on it', async () => {
		const vue            = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallToggleButton, {icon: './fluff.svg', label: 'Подпись', size: 64}, (h) => [h('span', {class: 'custom-mark'}, 'Своя иконка')], 'project-button');
		const custom         = root.querySelector('.custom-mark');

		// Кнопка без классов библиотеки: на ней только класс проекта, а единственный ребёнок - разметка слота
		expect(button.classList.length).toBe(1);
		expect(button.classList.contains('project-button')).toBe(true);
		// Ни одного атрибута style: со слотом библиотека не стилизует кнопку вообще — только класс проекта
		expect(button.hasAttribute('style')).toBe(false);
		expect(button.children.length).toBe(1);
		expect(button.firstElementChild).toBe(custom);
		expect(custom.textContent).toBe('Своя иконка');
		// Иконка, подпись и размер со слотом не действуют
		expect(root.querySelector('svg')).toBe(null);
		expect(root.querySelector('img')).toBe(null);
		expect(root.textContent).toBe('Своя иконка');
		expect(button.getAttribute('aria-pressed')).toBe('false');
		expect(button.getAttribute('title')).toBe('Пух');

		// Кнопка по-прежнему переключает пух: состояние читается по aria-pressed
		button.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isEnabled.value).toBe(true);
		expect(button.getAttribute('aria-pressed')).toBe('true');
	});

	test('An empty slot (a v-if placeholder) falls back to the default fluff', async () => {
		const vue = await loadVue();
		const {root} = await mount(vue, vue.fluffFallToggleButton, {}, () => [vue.createCommentVNode('v-if', true)]);

		expect(root.querySelector('svg')).not.toBe(null);
		expect(root.querySelector('img')).toBe(null);
	});

	test('Manages the fluff only: the snow and the leaves states stay untouched', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallToggleButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSnowFall().isEnabled.value).toBe(false);
		expect(vue.useSnowFall().isTimedRunning.value).toBe(false);
		expect(vue.useSnowFall().isActive.value).toBe(false);
		expect(vue.useLeavesFall().isEnabled.value).toBe(false);
		expect(vue.useLeavesFall().isActive.value).toBe(false);
	});
});

describe('FluffFallTimedButton', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.spyOn(Math, 'random').mockReturnValue(0.5);

		// После включения фейковых таймеров подменяем rAF заново: кадры тест крутит сам
		installBrowserMocks();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
		document.body.innerHTML = '';
	});

	test('Carries the duration on the fluff: the badge and the title name 10 seconds by default', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallTimedButton);

		expect(button.getAttribute('title')).toBe('Пух на 10 секунд');
		expect(button.getAttribute('aria-label')).toBe('Пух на 10 секунд');
		expect(button.getAttribute('aria-pressed')).toBe('false');
		expect(getBadge(root).textContent).toBe('10');
	});

	test('A click launches the fluff for 10 seconds; the fluff goes dark as soon as the countdown is over', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallTimedButton);

		button.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isTimedRunning.value).toBe(true);
		expect(vue.useFluffFall().isEnabled.value).toBe(false);
		expect(getCanvas()).not.toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('true');

		// Пушинки рождаются над экраном: прокручиваем кадры, пока они зайдут на экран, — только теперь есть что долетать
		runFrames(ON_SCREEN_FRAMES, FRAME_MS, FIRST_FRAME_MS);

		vi.advanceTimersByTime(9999);
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('true');

		vi.advanceTimersByTime(1);
		await vue.nextTick();

		expect(vue.useFluffFall().isTimedRunning.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
		// Хвост долетает: слой снимается сам, когда улетит последняя пушинка
		expect(getCanvas()).not.toBe(null);
		expect(vue.useFluffFall().isFinishing.value).toBe(true);
	});

	test('A second click interrupts the countdown: the fluff goes dark at once', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallTimedButton);

		button.click();
		await vue.nextTick();
		button.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isTimedRunning.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('durationSeconds prop: the badge, the title and the timer follow it', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallTimedButton, {durationSeconds: 5});

		expect(getBadge(root).textContent).toBe('5');
		expect(button.getAttribute('title')).toBe('Пух на 5 секунд');

		button.click();
		await vue.nextTick();

		vi.advanceTimersByTime(4999);
		await vue.nextTick();

		expect(vue.useFluffFall().isTimedRunning.value).toBe(true);

		vi.advanceTimersByTime(1);
		await vue.nextTick();

		expect(vue.useFluffFall().isTimedRunning.value).toBe(false);
	});

	test('Declines "секунда" after the duration in the title', async () => {
		const vue    = await loadVue();
		const titles = {};

		for (const seconds of [1, 2, 3, 4, 5, 10, 11, 12, 14, 21, 22, 24, 25, 100, 101, 111, 112]) {
			const {button} = await mount(vue, vue.fluffFallTimedButton, {durationSeconds: seconds});

			titles[seconds] = button.getAttribute('title');
		}

		expect(titles).toEqual({
			1:   'Пух на 1 секунду',
			2:   'Пух на 2 секунды',
			3:   'Пух на 3 секунды',
			4:   'Пух на 4 секунды',
			5:   'Пух на 5 секунд',
			10:  'Пух на 10 секунд',
			11:  'Пух на 11 секунд',
			12:  'Пух на 12 секунд',
			14:  'Пух на 14 секунд',
			21:  'Пух на 21 секунду',
			22:  'Пух на 22 секунды',
			24:  'Пух на 24 секунды',
			25:  'Пух на 25 секунд',
			100: 'Пух на 100 секунд',
			101: 'Пух на 101 секунду',
			111: 'Пух на 111 секунд',
			112: 'Пух на 112 секунд',
		});
	});

	test('The title prop overrides the default one; the label goes under the fluff, the badge stays on it', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallTimedButton, {durationSeconds: 60, label: 'На минуту', title: 'Пух на минуту'});

		expect(button.getAttribute('title')).toBe('Пух на минуту');
		expect(getBadge(root).textContent).toBe('60');
		expect(getBadge(root).parentElement.nextElementSibling.textContent).toBe('На минуту');
	});

	test('The icon prop replaces the fluff, the badge stays on the picture', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallTimedButton, {icon: './fluff.svg'});

		const image = root.querySelector('img');

		expect(image.getAttribute('src')).toBe('./fluff.svg');
		expect(root.querySelector('svg')).toBe(null);
		// Цифра длительности — в углу картинки
		expect(image.nextElementSibling.textContent).toBe('10');
		expect(button.getAttribute('title')).toBe('Пух на 10 секунд');
	});

	test('The slot replaces the fluff: no badge and no label, the button unstyled', async () => {
		const vue            = await loadVue();
		const {root, button} = await mount(vue, vue.fluffFallTimedButton, {label: 'На минуту'}, (h) => [h('span', {class: 'custom-mark'}, 'Иконка')], 'project-button');

		// Кнопка без классов библиотеки: только класс проекта и одна разметка слота
		expect(button.classList.length).toBe(1);
		expect(button.children.length).toBe(1);
		expect(root.querySelector('.custom-mark').textContent).toBe('Иконка');
		expect(root.querySelector('svg')).toBe(null);
		expect(root.querySelector('img')).toBe(null);
		// Ни цифры длительности, ни подписи
		expect(root.textContent).toBe('Иконка');
		expect(button.getAttribute('title')).toBe('Пух на 10 секунд');
	});

	test('The two buttons share one state: the continuous one interrupts the countdown and vice versa', async () => {
		const vue = await loadVue();
		const {button: timedButton}  = await mount(vue, vue.fluffFallTimedButton);
		const {button: toggleButton} = await mount(vue, vue.fluffFallToggleButton);

		timedButton.click();
		await vue.nextTick();

		expect(timedButton.getAttribute('aria-pressed')).toBe('true');
		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');

		toggleButton.click();
		await vue.nextTick();

		// Постоянный пух прервал отсчёт: таймер больше не погасит горящую кнопку
		expect(vue.useFluffFall().isEnabled.value).toBe(true);
		expect(vue.useFluffFall().isTimedRunning.value).toBe(false);
		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');
		expect(timedButton.getAttribute('aria-pressed')).toBe('false');

		vi.advanceTimersByTime(10000);
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');

		timedButton.click();
		await vue.nextTick();

		expect(vue.useFluffFall().isEnabled.value).toBe(false);
		expect(vue.useFluffFall().isTimedRunning.value).toBe(true);
		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
		expect(timedButton.getAttribute('aria-pressed')).toBe('true');
	});

	test('Unmounting the <FluffFall> layer puts out both buttons', async () => {
		const vue   = await loadVue();
		const layer = await mount(vue, vue.fluffFall);
		const timed = await mount(vue, vue.fluffFallTimedButton);
		const {button: toggleButton} = await mount(vue, vue.fluffFallToggleButton);

		toggleButton.click();
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');

		layer.app.unmount();
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
		expect(timed.button.getAttribute('aria-pressed')).toBe('false');
		expect(getCanvas()).toBe(null);
	});

	test('Manages the fluff only: the snow and the leaves states stay untouched', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.fluffFallTimedButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSnowFall().isEnabled.value).toBe(false);
		expect(vue.useSnowFall().isTimedRunning.value).toBe(false);
		expect(vue.useSnowFall().isActive.value).toBe(false);
		expect(vue.useLeavesFall().isEnabled.value).toBe(false);
		expect(vue.useLeavesFall().isTimedRunning.value).toBe(false);
		expect(vue.useLeavesFall().isActive.value).toBe(false);
	});
});
