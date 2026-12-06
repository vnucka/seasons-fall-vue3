import vue from '@vitejs/plugin-vue';
import {fileURLToPath} from 'node:url';
import {defineConfig} from 'vite';

/**
 * Сборка примера кнопок-клёнов в один классический скрипт + один css: examples/dist/vue-example.{js,css}.
 * Страница examples/index.html подключает их обычными тегами — так она открывается прямо с диска:
 * модульный <script type="module"> с file:// не грузится из-за CORS.
 */
export default defineConfig({
	root:    'examples',
	base:    './',
	plugins: [vue()],

	// Vue в сборке для браузера проверяет process.env.NODE_ENV — в lib-сборке Vite его не подставляет
	define: {'process.env.NODE_ENV': JSON.stringify('production')},

	build: {
		outDir:      'dist',
		emptyOutDir: true,
		lib:         {
			entry:       fileURLToPath(new URL('./main.js', import.meta.url)),
			name:        'LeavesExample',
			formats:     ['iife'],
			fileName:    () => 'vue-example.js',
			cssFileName: 'vue-example',
		},
	},
});
