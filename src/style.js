/**
 * Стили сборки dist: CSS-модули кнопок скомпилированы в строки и вставляются в документ при загрузке модуля кнопки.
 * На сервере документа нет, и стили там не нужны: разметку собирают готовые имена классов из той же карты.
 */

/**
 * Уже вставленные стили по ключу: каждый файл стилей попадает в документ один раз, сколько бы модулей его ни импортировало.
 *
 * @type {Set<string>}
 */
const injected = new Set();

/**
 * Вставить CSS в <style> при первом вызове с таким ключом; без документа (сервер) - ничего не делать.
 *
 * @param {string} id Ключ файла стилей: попадает в data-атрибут тега.
 * @param {string} css
 */
export const injectStyle = (id, css) => {
	if ('undefined' === typeof document || injected.has(id)) {
		return;
	}

	injected.add(id);

	/** @type {HTMLStyleElement} */
	const node = document.createElement('style');

	node.setAttribute('data-seasons-fall-style', id);
	node.textContent = css;
	document.head.appendChild(node);
};
