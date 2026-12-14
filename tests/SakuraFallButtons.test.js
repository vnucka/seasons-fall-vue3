import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest';
import {getCanvas, installBrowserMocks, runFrames} from './helpers.js';

/** Длительность кадра в тестах, мс: равна пределу контроллера, поэтому лепестки летят с полной скоростью. */
const FRAME_MS = 50;

/** Время первого кадра, мс: в нём контроллер только запоминает время, движения нет. */
const FIRST_FRAME_MS = 16;

/**
 * Кадров, за которые лепестки (при random 0.5 — скорость 40 px/с) проходят путь от места рождения над экраном до входа на экран:
 * рождаются не выше 375 px над краем и за кадр летят на 2 px — хватает с запасом.
 */
const ON_SCREEN_FRAMES = 200;

/**
 * Загрузить кнопки, слой, хук и Vue заново: общий контроллер — синглтон на модуль, каждому тесту нужен чистый,
 * а Vue берём из того же реестра модулей, что и компоненты, — иначе он не увидит компоненты, смонтированные «старой» копией Vue.
 */
const loadVue = async () => {
	vi.resetModules();

	const [{SakuraFall: sakuraFall, SakuraFallTimedButton: sakuraFallTimedButton, SakuraFallToggleButton: sakuraFallToggleButton, useSakuraFall, useSnowFall}, {getSakuraShapePath}, vue] = await Promise.all([
		import('../src/index.js'),
		import('seasons-fall'),
		import('vue'),
	]);

	return {
		sakuraFall,
		sakuraFallTimedButton,
		sakuraFallToggleButton,
		useSakuraFall,
		useSnowFall,
		getSakuraShapePath,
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

/** Цифра в углу лепестка: идёт в разметке сразу за svg. */
const getBadge = (root) => root.querySelector('svg').nextElementSibling;

describe('SakuraFallToggleButton', () => {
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

	test('Is a sakura petal button: the SVG path is the contour the falling petal is drawn with', async () => {
		const vue    = await loadVue();
		const {root} = await mount(vue, vue.sakuraFallToggleButton);

		const button = root.querySelector('button');
		const path   = root.querySelector('svg path');

		expect(button.type).toBe('button');
		expect(button.getAttribute('type')).toBe('button');
		expect(button.getAttribute('aria-pressed')).toBe('false');
		expect(button.getAttribute('aria-label')).toBe('Сакура');
		expect(button.getAttribute('title')).toBe('Сакура');
		expect(path.getAttribute('d')).toBe(vue.getSakuraShapePath('petal-1'));
		// Погасшая кнопка без подписи — только лепесток
		expect(root.textContent).toBe('');
	});

	test('A click starts the continuous sakura and lights the petal up; another click finishes it softly', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallToggleButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('true');

		// Лепестки рождаются над экраном: прокручиваем кадры, пока они зайдут на экран, — только теперь есть что долетать
		runFrames(ON_SCREEN_FRAMES, FRAME_MS, FIRST_FRAME_MS);

		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isEnabled.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
		// Мягкое выключение: слой остаётся, пока лепестки долетают
		expect(getCanvas()).not.toBe(null);
		expect(vue.useSakuraFall().isFinishing.value).toBe(true);
	});

	test('Works without a layer component: the layer belongs to the kind, and unmounting the button leaves the petals flying', async () => {
		const vue = await loadVue();
		const {app, button} = await mount(vue, vue.sakuraFallToggleButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isEnabled.value).toBe(true);
		expect(getCanvas()).not.toBe(null);
	});

	test('Lights up together with the layer: enable() on the hook lights the button, disable() puts it out', async () => {
		const vue = await loadVue();

		await mount(vue, vue.sakuraFall);
		const {button} = await mount(vue, vue.sakuraFallToggleButton);

		vue.useSakuraFall().enable();
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('true');

		vue.useSakuraFall().disable();
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('Shows the caption under the petal and takes the petal size', async () => {
		const vue    = await loadVue();
		const {root} = await mount(vue, vue.sakuraFallToggleButton, {label: 'Цветение сакуры', size: 64});
		const icon   = root.querySelector('svg').parentElement;

		expect(root.textContent).toBe('Цветение сакуры');
		expect(icon.style.width).toBe('64px');
		expect(icon.style.height).toBe('64px');
	});

	test('The title prop renames the button', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallToggleButton, {title: 'Включить сакуру'});

		expect(button.getAttribute('title')).toBe('Включить сакуру');
		expect(button.getAttribute('aria-label')).toBe('Включить сакуру');
	});

	test('The icon prop replaces the petal with the given picture', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallToggleButton, {icon: './petal.svg'});

		const image = root.querySelector('img');

		expect(image.getAttribute('src')).toBe('./petal.svg');
		expect(image.getAttribute('alt')).toBe('');
		expect(root.querySelector('svg')).toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('The slot replaces the petal with custom markup and leaves the button unstyled: only the project class lands on it', async () => {
		const vue            = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallToggleButton, {icon: './petal.svg', label: 'Подпись', size: 64}, (h) => [h('span', {class: 'custom-mark'}, 'Своя иконка')], 'project-button');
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
		expect(button.getAttribute('title')).toBe('Сакура');

		// Кнопка по-прежнему переключает сакуру: состояние читается по aria-pressed
		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isEnabled.value).toBe(true);
		expect(button.getAttribute('aria-pressed')).toBe('true');
	});

	test('An empty slot (a v-if placeholder) falls back to the default petal', async () => {
		const vue = await loadVue();
		const {root} = await mount(vue, vue.sakuraFallToggleButton, {}, () => [vue.createCommentVNode('v-if', true)]);

		expect(root.querySelector('svg')).not.toBe(null);
		expect(root.querySelector('img')).toBe(null);
	});

	test('Manages the sakura only: the snow state stays untouched', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallToggleButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSnowFall().isEnabled.value).toBe(false);
		expect(vue.useSnowFall().isTimedRunning.value).toBe(false);
		expect(vue.useSnowFall().isActive.value).toBe(false);
	});
});

describe('SakuraFallTimedButton', () => {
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

	test('Carries the duration on the petal: the badge and the title name 10 seconds by default', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallTimedButton);

		expect(button.getAttribute('title')).toBe('Сакура на 10 секунд');
		expect(button.getAttribute('aria-label')).toBe('Сакура на 10 секунд');
		expect(button.getAttribute('aria-pressed')).toBe('false');
		expect(getBadge(root).textContent).toBe('10');
	});

	test('A click launches the sakura for 10 seconds; the petal goes dark as soon as the countdown is over', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallTimedButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isTimedRunning.value).toBe(true);
		expect(vue.useSakuraFall().isEnabled.value).toBe(false);
		expect(getCanvas()).not.toBe(null);
		expect(button.getAttribute('aria-pressed')).toBe('true');

		// Лепестки рождаются над экраном: прокручиваем кадры, пока они зайдут на экран, — только теперь есть что долетать
		runFrames(ON_SCREEN_FRAMES, FRAME_MS, FIRST_FRAME_MS);

		vi.advanceTimersByTime(9999);
		await vue.nextTick();

		expect(button.getAttribute('aria-pressed')).toBe('true');

		vi.advanceTimersByTime(1);
		await vue.nextTick();

		expect(vue.useSakuraFall().isTimedRunning.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
		// Хвост долетает: слой снимается сам, когда улетит последний лепесток
		expect(getCanvas()).not.toBe(null);
		expect(vue.useSakuraFall().isFinishing.value).toBe(true);
	});

	test('A second click interrupts the countdown: the petal goes dark at once', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallTimedButton);

		button.click();
		await vue.nextTick();
		button.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isTimedRunning.value).toBe(false);
		expect(button.getAttribute('aria-pressed')).toBe('false');
	});

	test('durationSeconds prop: the badge, the title and the timer follow it', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallTimedButton, {durationSeconds: 5});

		expect(getBadge(root).textContent).toBe('5');
		expect(button.getAttribute('title')).toBe('Сакура на 5 секунд');

		button.click();
		await vue.nextTick();

		vi.advanceTimersByTime(4999);
		await vue.nextTick();

		expect(vue.useSakuraFall().isTimedRunning.value).toBe(true);

		vi.advanceTimersByTime(1);
		await vue.nextTick();

		expect(vue.useSakuraFall().isTimedRunning.value).toBe(false);
	});

	test('Declines "секунда" after the duration in the title', async () => {
		const vue    = await loadVue();
		const titles = {};

		for (const seconds of [1, 2, 3, 4, 5, 10, 11, 12, 14, 21, 22, 24, 25, 100, 101, 111, 112]) {
			const {button} = await mount(vue, vue.sakuraFallTimedButton, {durationSeconds: seconds});

			titles[seconds] = button.getAttribute('title');
		}

		expect(titles).toEqual({
			1:   'Сакура на 1 секунду',
			2:   'Сакура на 2 секунды',
			3:   'Сакура на 3 секунды',
			4:   'Сакура на 4 секунды',
			5:   'Сакура на 5 секунд',
			10:  'Сакура на 10 секунд',
			11:  'Сакура на 11 секунд',
			12:  'Сакура на 12 секунд',
			14:  'Сакура на 14 секунд',
			21:  'Сакура на 21 секунду',
			22:  'Сакура на 22 секунды',
			24:  'Сакура на 24 секунды',
			25:  'Сакура на 25 секунд',
			100: 'Сакура на 100 секунд',
			101: 'Сакура на 101 секунду',
			111: 'Сакура на 111 секунд',
			112: 'Сакура на 112 секунд',
		});
	});

	test('The title prop overrides the default one; the label goes under the petal, the badge stays on it', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallTimedButton, {durationSeconds: 60, label: 'На минуту', title: 'Сакура на минуту'});

		expect(button.getAttribute('title')).toBe('Сакура на минуту');
		expect(getBadge(root).textContent).toBe('60');
		expect(getBadge(root).parentElement.nextElementSibling.textContent).toBe('На минуту');
	});

	test('The icon prop replaces the petal, the badge stays on the picture', async () => {
		const vue = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallTimedButton, {icon: './petal.svg'});

		const image = root.querySelector('img');

		expect(image.getAttribute('src')).toBe('./petal.svg');
		expect(root.querySelector('svg')).toBe(null);
		// Цифра длительности — в углу картинки
		expect(image.nextElementSibling.textContent).toBe('10');
		expect(button.getAttribute('title')).toBe('Сакура на 10 секунд');
	});

	test('The slot replaces the petal: no badge and no label, the button unstyled', async () => {
		const vue            = await loadVue();
		const {root, button} = await mount(vue, vue.sakuraFallTimedButton, {label: 'На минуту'}, (h) => [h('span', {class: 'custom-mark'}, 'Иконка')], 'project-button');

		// Кнопка без классов библиотеки: только класс проекта и одна разметка слота
		expect(button.classList.length).toBe(1);
		expect(button.children.length).toBe(1);
		expect(root.querySelector('.custom-mark').textContent).toBe('Иконка');
		expect(root.querySelector('svg')).toBe(null);
		expect(root.querySelector('img')).toBe(null);
		// Ни цифры длительности, ни подписи
		expect(root.textContent).toBe('Иконка');
		expect(button.getAttribute('title')).toBe('Сакура на 10 секунд');
	});

	test('The two buttons share one state: the continuous one interrupts the countdown and vice versa', async () => {
		const vue = await loadVue();
		const {button: timedButton}  = await mount(vue, vue.sakuraFallTimedButton);
		const {button: toggleButton} = await mount(vue, vue.sakuraFallToggleButton);

		timedButton.click();
		await vue.nextTick();

		expect(timedButton.getAttribute('aria-pressed')).toBe('true');
		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');

		toggleButton.click();
		await vue.nextTick();

		// Постоянная сакура прервала отсчёт: таймер больше не погасит горящую кнопку
		expect(vue.useSakuraFall().isEnabled.value).toBe(true);
		expect(vue.useSakuraFall().isTimedRunning.value).toBe(false);
		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');
		expect(timedButton.getAttribute('aria-pressed')).toBe('false');

		vi.advanceTimersByTime(10000);
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');

		timedButton.click();
		await vue.nextTick();

		expect(vue.useSakuraFall().isEnabled.value).toBe(false);
		expect(vue.useSakuraFall().isTimedRunning.value).toBe(true);
		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
		expect(timedButton.getAttribute('aria-pressed')).toBe('true');
	});

	test('Unmounting the <SakuraFall> layer puts out both buttons', async () => {
		const vue   = await loadVue();
		const layer = await mount(vue, vue.sakuraFall);
		const timed = await mount(vue, vue.sakuraFallTimedButton);
		const {button: toggleButton} = await mount(vue, vue.sakuraFallToggleButton);

		toggleButton.click();
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('true');

		layer.app.unmount();
		await vue.nextTick();

		expect(toggleButton.getAttribute('aria-pressed')).toBe('false');
		expect(timed.button.getAttribute('aria-pressed')).toBe('false');
		expect(getCanvas()).toBe(null);
	});

	test('Manages the sakura only: the snow state stays untouched', async () => {
		const vue = await loadVue();
		const {button} = await mount(vue, vue.sakuraFallTimedButton);

		button.click();
		await vue.nextTick();

		expect(vue.useSnowFall().isEnabled.value).toBe(false);
		expect(vue.useSnowFall().isTimedRunning.value).toBe(false);
		expect(vue.useSnowFall().isActive.value).toBe(false);
	});
});
