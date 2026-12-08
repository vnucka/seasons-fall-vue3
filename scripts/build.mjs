// Собирает dist/: ESM для сборщиков и CommonJS для Node - пакет грузится на сервере (SSR) без transpile, в нём нет .vue.
// SFC компилирует штатный компилятор Vue (скрипт и шаблон), классы CSS-модулей получают детерминированные имена,
// чтобы сервер и клиент собрали одинаковую разметку; стили едут в сборке строкой и тем же файлом dist/index.css.
import {readFileSync, writeFileSync} from 'node:fs';
import {basename, dirname} from 'node:path';
import {build} from 'esbuild';
import postcss from 'postcss';
import {compileScript, parse, rewriteDefault} from 'vue/compiler-sfc';

const pkg       = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const copyright = /Copyright \(c\) (\d{4}) (.+)/.exec(readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'));

if (null === copyright) {
	throw new Error('В LICENSE нет строки Copyright (c) - баннер не собрать');
}

const banner = `/*! ${pkg.name} v${pkg.version} - ${pkg.license} License - Copyright (c) ${copyright[1]} ${copyright[2].trim()} - ${pkg.homepage.replace(/#readme$/, '')} */`;

/** Класс в селекторе: точка и имя. */
const CLASS_IN_SELECTOR = /\.([A-Za-z_][A-Za-z0-9_-]*)/g;

/** Префикс имён классов файла: sf- и имя SFC в kebab-case (SnowFallToggleButton.vue → sf-snow-fall-toggle-button). */
const classPrefix = (file) => ('sf-' + basename(file, '.vue').replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase());

/**
 * Стили всех SFC по префиксу файла: из них собирается dist/index.css - те же правила, что сборка вставляет в документ на клиенте.
 * Файл нужен SSR-проектам: пока не выполнится JS, кнопка с иконкой библиотеки выходила бы без стилей.
 *
 * @type {Map<string, {file: string, css: string}>}
 */
const compiledStyles = new Map();

/**
 * Скомпилировать CSS-модуль: классы в селекторах получают имена <префикс>__<класс>.
 *
 * @param {string} css
 * @param {string} prefix
 *
 * @returns {{css: string, names: Record<string, string>}}
 */
const compileCssModule = (css, prefix) => {
	const root  = postcss.parse(css);
	const names = new Set();

	root.walkRules((rule) => {
		for (const match of rule.selector.matchAll(CLASS_IN_SELECTOR)) {
			names.add(match[1]);
		}
	});

	/** @type {Record<string, string>} */
	const map = Object.fromEntries([...names].map((name) => [name, `${prefix}__${name}`]));

	root.walkRules((rule) => {
		rule.selector = rule.selector.replace(CLASS_IN_SELECTOR, (match, name) => ('.' + map[name]));
	});

	return {css: root.toString(), names: map};
};

/**
 * Скомпилировать SFC в модуль JavaScript: шаблон - в render внутри setup, стили - строкой и картой классов в $style.
 *
 * @param {string} file
 */
const compileSfc = (file) => {
	const {descriptor, errors} = parse(readFileSync(file, 'utf8'), {filename: file});
	const prefix                = classPrefix(file);
	const script                = compileScript(descriptor, {id: 'data-v-' + prefix, inlineTemplate: true, isProd: true});
	const styles                = descriptor.styles.map((style) => (style.module ? compileCssModule(style.content, prefix) : {css: style.content, names: {}}));

	if (0 < errors.length) {
		throw new Error(`${file}: ${errors.join('\n')}`);
	}

	const css   = styles.map((style) => style.css).join('\n');
	const names = Object.assign({}, ...styles.map((style) => style.names));
	const lines = [];

	if ('' !== css) {
		compiledStyles.set(prefix, {file, css});
		lines.push(
			'import {injectStyle} from \'./style.js\';',
			`injectStyle(${JSON.stringify(prefix)}, ${JSON.stringify(css)});`,
		);
	}

	lines.push(rewriteDefault(script.content, '__script'));

	if ('' !== css) {
		// Карту классов читает прокси экземпляра: $style в шаблоне - это __cssModules
		lines.push(
			`const __style = ${JSON.stringify(names)};`,
			'__script.__cssModules = {$style: __style};',
		);
	}

	lines.push('export default __script');

	return lines.join('\n');
};

/** Отдаёт esbuild скомпилированный SFC вместо файла .vue. */
const sfcPlugin = {
	name:  'seasons-fall-sfc',
	setup: (builder) => {
		builder.onLoad({filter: /\.vue$/}, ({path: file}) => ({contents: compileSfc(file), loader: 'js', resolveDir: dirname(file)}));
	},
};

const common = {
	entryPoints: ['src/index.js'],
	bundle:      true,
	external:    ['vue', 'seasons-fall'],
	target:      'es2018',
	charset:     'utf8',
	banner:      {js: banner},
	plugins:     [sfcPlugin],
	// HMR-хук Vite в исходнике нужен только в разработке: в собранном пакете ему нечего делать
	define:      {'import.meta.hot': 'undefined'},
};

await build({...common, format: 'esm', outfile: 'dist/index.mjs'});
await build({...common, format: 'cjs', outfile: 'dist/index.cjs'});

/**
 * Сортирует блоки стилей по имени файла: esbuild грузит модули параллельно, и порядок onLoad от запуска к запуску отличается.
 *
 * @param {{file: string, css: string}} a
 * @param {{file: string, css: string}} b
 *
 * @returns {number}
 */
const byFile = (a, b) => (a.file < b.file ? -1 : (a.file > b.file ? 1 : 0));

// Файл стилей для SSR-проектов: баннер и по блоку на SFC, блоки - по алфавиту имён файлов
const cssFile = [banner, ...[...compiledStyles.values()].sort(byFile).map(({file, css}) => (`/* src/${basename(file)} */\n${css}`))].join('\n');

writeFileSync('dist/index.css', cssFile + '\n');
