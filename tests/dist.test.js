// @vitest-environment node
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {describe, expect, test, vi} from 'vitest';
import {createSSRApp, h} from 'vue';
import {renderToString} from 'vue/server-renderer';

const require = createRequire(import.meta.url);

/**
 * Рендер компонента в строку так, как это делает сервер Nuxt: Vue 3 + vue/server-renderer, без документа.
 *
 * @param {import('vue').Component} Component
 * @param {Record<string, unknown>} [props]
 * @param {string} [className] Класс проекта на кнопке.
 * @param {(h: Function) => unknown[]} [slotContent] Внутренности слота: vnode'ы, собранные через h.
 *
 * @returns {Promise<string>}
 */
const render = async (Component, props = {}, className = undefined, slotContent = null) => {
	const app = createSSRApp({render: () => h(Component, {class: className, ...props}, (slotContent ? {default: () => slotContent(h)} : undefined))});

	return renderToString(app);
};

describe('dist/: the compiled package in Node (SSR)', () => {
	test('The CommonJS entry loads without a document and renders the buttons with baked class names', async () => {
		const {SnowFallToggleButton, LeavesFallTimedButton, FluffFallToggleButton, SakuraFallToggleButton, SnowFall} = require('../dist/index.cjs');

		const toggle = await render(SnowFallToggleButton);
		const timed  = await render(LeavesFallTimedButton);
		const fluff  = await render(FluffFallToggleButton);
		const sakura = await render(SakuraFallToggleButton);
		const layer  = await render(SnowFall);

		expect(toggle).toContain('<button');
		expect(toggle).toContain('aria-pressed="false"');
		expect(toggle).toContain('class="sf-snow-button__button"');
		expect(toggle).toContain('<svg');
		expect(timed).toContain('sf-leaf-button__button');
		expect(timed).toContain('sf-leaf-button__badge');
		expect(fluff).toContain('sf-fluff-button__button');
		expect(sakura).toContain('sf-sakura-button__button');
		expect(sakura).toContain('<svg');
		expect(layer).toBe('<!---->');
		expect('undefined' === typeof globalThis.document).toBe(true);
	});

	test('A slotted button comes out unstyled: the project class only, no library classes, no style attribute', async () => {
		const {SnowFallToggleButton} = require('../dist/index.cjs');
		const html                   = await render(SnowFallToggleButton, {}, 'project-button', (h) => [h('span', {class: 'mark'}, 'Своя иконка')]);

		expect(html).toContain('class="project-button"');
		expect(html).toContain('<span class="mark">Своя иконка</span>');
		expect(html).not.toContain('sf-');
		expect(html).not.toContain(' style="');
		expect(html).toContain('aria-pressed="false"');
	});

	test('A module-scope autoStart on the server leaves the next request untouched: the layer enables nothing and the buttons come out off', async () => {
		const {SnowFall, SnowFallToggleButton, useSnowFall} = require('../dist/index.cjs');

		// Так включают снег на клиенте: хук на уровне модуля с autoStart. На сервере это не должно зажечь кнопки следующих запросов
		const snow = useSnowFall({autoStart: true});

		snow.startTimed(5);
		snow.update({count: 1000});

		const layer = await render(SnowFall, {enabled: true, count: 1000, wind: 80});
		const next  = await render(SnowFallToggleButton);

		expect(layer).toBe('<!---->');
		expect(next).toContain('aria-pressed="false"');
		expect(next).not.toContain('aria-pressed="true"');
		expect(next).not.toContain('sf-snow-button__isActive');
		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isTimedRunning.value).toBe(false);
	});

	test('The ESM entry imports in Node and exposes the same API', async () => {
		const api = await import('../dist/index.mjs');

		expect(typeof api.SnowFallToggleButton.setup).toBe('function');
		expect(typeof api.useSnowFall).toBe('function');
		expect(Object.keys(api).sort()).toEqual(Object.keys(require('../dist/index.cjs')).sort());
	});

	test('dist/index.css carries every style the runtime injects: an SSR project connects it and gets the styles with the markup', async () => {
		/** CSS, который сборка вставляет в <style> при загрузке модуля: собирается подложным document. */
		const injected = [];

		/** Ключи вставленных блоков - префиксы файлов стилей. */
		const ids = [];

		vi.stubGlobal('document', {
			createElement: () => ({setAttribute: (name, value) => ids.push(value), set textContent(css) { injected.push(css); }}),
			head:          {appendChild() {}},
		});
		vi.resetModules();
		await import('../dist/index.mjs');
		vi.unstubAllGlobals();

		const file = readFileSync(new URL('../dist/index.css', import.meta.url), 'utf8');

		expect(ids.sort()).toEqual(['sf-fluff-button', 'sf-leaf-button', 'sf-sakura-button', 'sf-snow-button']);
		expect(injected.length).toBe(ids.length);

		for (const css of injected) {
			expect(file).toContain(css);
		}

		expect(file).toContain('/*! seasons-fall-vue v');
		expect(file).toContain('.sf-snow-button__button');
		expect(file).toContain('.sf-leaf-button__leaf');
		expect(file).toContain('.sf-fluff-button__fluff');
		expect(file).toContain('.sf-sakura-button__petal');
		// Кнопки непрозрачны в любом состоянии: ни opacity у картинок, ни fill-opacity у контуров
		expect(file).not.toContain('opacity');
		expect('undefined' === typeof globalThis.document).toBe(true);
	});
});
