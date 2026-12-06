// Копирует ручные d.ts слоёв и кнопок из src/ в types/: оттуда их видит потребитель пакета (поле types → types/index.d.ts).
import {copyFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

const vueTypes = readdirSync('src').filter((file) => file.endsWith('.vue.d.ts'));

for (const name of vueTypes) {
	copyFileSync(join('src', name), join('types', name));
}
