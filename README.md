# seasons-fall-vue

Vue 3-адаптер для [seasons-fall](https://github.com/vnucka/seasons-fall): снегопад, листопад, пух и сакура - компонентами, кнопками и хуками с общим состоянием на всё приложение.

- **Слои** - `<SnowFall>`, `<LeavesFall>`, `<FluffFall>`, `<SakuraFall>`: включают осадки прямо в разметке.
- **Кнопки** - `<SnowFallToggleButton>`, `<SnowFallTimedButton>`, `<LeavesFallToggleButton>`, `<LeavesFallTimedButton>`, `<FluffFallToggleButton>`, `<FluffFallTimedButton>`, `<SakuraFallToggleButton>`, `<SakuraFallTimedButton>`: готовые кнопки-снежинки, кнопки-клёны, кнопки-пушинки и кнопки-лепестки.
- **Хуки** - `useSnowFall()`, `useLeavesFall()`, `useFluffFall()`, `useSakuraFall()`: состояние и управление из кода, для своей кнопки.

Ядро - зависимость адаптера: частицы, слои, таймер и ветер живут в `seasons-fall`.
Параметры осадков (`count`, `wind`, `settle`, `settleOn`, `speedMultiplier`, `pixelRatio`, `fps`, `exclude`…) - те же, [описаны в его README](https://github.com/vnucka/seasons-fall#параметры-осадков). Явный `count` ядро обрезает до 2000 (`MAX_COUNT` в seasons-fall 1.2.0+) - от случайной перегрузки страницы.

Что умеет:
- Состояние общее на всё приложение: кнопки в шапке, слой и хук одного вида видят одно и то же.
- Слои ничего не рендерят - частицы рисуются на canvas поверх страницы.
- Два взаимоисключающих режима: постоянный и «на N секунд».
- Любое выключение мягкое - хвост долетает.
- Иконку любой кнопки можно заменить своей картинкой (проп `icon`) или любой разметкой (слот - тогда кнопка выходит совсем без стилей библиотеки: ни её класса, ни атрибута `style`; вид задаёт проект).
- Снег, листья, пух и сакура независимы - у каждого своё состояние.
- Собран и безопасен для SSR: в пакете нет `.vue`-файлов, Nuxt 3 и Node грузят его без настройки; на сервере слой не создаётся, стили кнопок для SSR - в `dist/index.css`.

## Установка

Из npm:

```bash
npm i seasons-fall-vue
```

Ядро `seasons-fall` поставится автоматически: это peer-зависимость адаптера (npm 7+).

Из GitHub, без реестра (нужен `git`):

```bash
npm i github:vnucka/seasons-fall-vue3#v1.3.0 github:vnucka/seasons-fall#v1.3.0
```

`#v1.3.0` - теги релизов, подойдёт и `#semver:^1.0.0`.

Нужен `vue ^3.3`.
Адаптер собран: `dist/index.mjs` (ESM - для сборщиков и Node) и `dist/index.cjs` (CommonJS - для `require`), без `.vue`-файлов - Nuxt 3, Vite и Vue CLI подхватывают его без `build.transpile` и какой-либо настройки.
Стили кнопок едут внутри JS и вставляются в документ на клиенте, а разметка сервера и клиента совпадает - имена классов запечены при сборке.
Для SSR те же правила собраны в `dist/index.css`: пока не выполнится JS, кнопка с иконкой библиотеки выходила бы без стилей, поэтому подключите файл в Nuxt (3 и 4) - и стили приходят вместе с разметкой:

```js
// nuxt.config.ts
css: ['seasons-fall-vue/dist/index.css'],
```

В Vite и Vue CLI - импортом `seasons-fall-vue/dist/index.css` в точке входа. Кнопка со слотом в этом не нуждается: её стили - это CSS-модуль проекта.
Ядро `seasons-fall` отдаётся исходником с современным синтаксисом (`?.`, `??`): Vite, Nuxt 3 и webpack 5 понимают его без настройки, для Nuxt 2 есть адаптер `seasons-fall-vue2`.

## Использование

### Слои `<SnowFall>`, `<LeavesFall>`, `<FluffFall>` и `<SakuraFall>`

Достаточно одного слоя каждого вида на приложение.

```vue
<script setup>
import {FluffFall, LeavesFall, SakuraFall, SnowFall} from 'seasons-fall-vue';
</script>

<template>
	<SnowFall :enabled="true" :count="150" :settle="true" />
	<LeavesFall :shapes="['maple', 'birch']" :settle="true" />
	<FluffFall :wind="{min: -80, max: 80}" />
	<SakuraFall :shapes="['petal-1', 'petal-2']" :settle="true" />
</template>
```

- Пропсы - параметры осадков в kebab-case (`min-size`, `speed-multiplier`, `pixel-ratio`…), меняются на лету.
- `wind` принимает и число (постоянная сила), и объект `{min, max}` («гуляющий» ветер).
- `settle-on` - CSS-селекторы элементов, на которых оседают частицы («крыша»): `.card` или `['header', '.shelf']`, ядро seasons-fall 1.6.0+ (подробно - в [README ядра](https://github.com/vnucka/seasons-fall#снег-на-элементах-settleon)).
- Стиль падающих частиц и покрова настраивается раздельно: `:opacity="0.6"` бледнит снегопад, `:settle="{color: '#f8fafc', opacity: 0.9}"` даёт покрову свой цвет и прозрачность (подробно - в [README ядра](https://github.com/vnucka/seasons-fall#стили-падающие-частицы-и-покров)).
- `:z-index="-1000"` убирает осадки вместе с покровом за контент страницы - фоновый режим; если у `body` задан `background`, он закроет слой, фон нужно перенести на `html` (подробно - в [README ядра](https://github.com/vnucka/seasons-fall#осадки-за-контентом-zindex)).
- `enabled` - только начальное состояние: `true` включает постоянный режим при монтировании, дальше решает хук.
- При размонтировании слоя осадки снимаются, а оба режима сбрасываются.

### Кнопки `<SnowFallToggleButton>`, `<SnowFallTimedButton>`, `<LeavesFallToggleButton>`, `<LeavesFallTimedButton>`, `<FluffFallToggleButton>`, `<FluffFallTimedButton>`, `<SakuraFallToggleButton>` и `<SakuraFallTimedButton>`

Готовые кнопки включения осадков: снежинка - для снегопада, клён - для листопада, пушинка - для пуха, лепесток - для сакуры; клён, пушинка и лепесток - теми же контурами, что рисуются сами частицы.
Погасшая кнопка - непрозрачная, цветом текста приложения (`currentColor`, подстраивается под светлую и тёмную шапку сам): снежинка, клён и лепесток - контур, пушинка - волоски с контурным ядром.
Под курсором контур заливается тем же цветом (у снежинки - утолщается), горящая - залитая цветом вида, с мягкой подсветкой. Никакой прозрачности ни в одном состоянии.

```vue
<script setup>
import {FluffFall, FluffFallTimedButton, FluffFallToggleButton, LeavesFall, LeavesFallTimedButton, LeavesFallToggleButton, SakuraFall, SakuraFallTimedButton, SakuraFallToggleButton, SnowFall, SnowFallTimedButton, SnowFallToggleButton} from 'seasons-fall-vue';
</script>

<template>
	<header>
		<SnowFallToggleButton label="Снег" />
		<SnowFallTimedButton label="На 10 секунд" />
		<SnowFallToggleButton icon="/flake.svg" label="Своя картинка" />
		<SnowFallToggleButton class="star-button" title="Своя иконка">
			<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
				<path d="M12 2v20M2 12h20" />
			</svg>
		</SnowFallToggleButton>
		<LeavesFallToggleButton label="Листья" />
		<LeavesFallTimedButton label="На 10 секунд" />
		<LeavesFallToggleButton icon="/leaf.svg" label="Своя картинка" />
		<FluffFallToggleButton label="Пух" />
		<FluffFallTimedButton :duration-seconds="30" label="На 30 секунд" />
		<FluffFallToggleButton icon="/fluff.svg" label="Своя картинка" />
		<SakuraFallToggleButton label="Сакура" />
		<SakuraFallTimedButton label="На 10 секунд" />
		<SakuraFallToggleButton icon="/petal.svg" label="Своя картинка" />
	</header>

	<SnowFall :settle="true" />
	<LeavesFall :settle="true" />
	<FluffFall :settle="true" />
	<SakuraFall :settle="true" />
</template>
```

- `<SnowFallToggleButton>`, `<LeavesFallToggleButton>`, `<FluffFallToggleButton>`, `<SakuraFallToggleButton>` - постоянный режим: включает и выключает, горит, пока режим включён.
- `<SnowFallTimedButton>`, `<LeavesFallTimedButton>`, `<FluffFallTimedButton>`, `<SakuraFallTimedButton>` - режим «на N секунд»: горит, пока идёт отсчёт, затем гаснет, а запущенные частицы долетают. В углу - цифра длительности.
- Иконку любой кнопки можно заменить своей: проп `icon` - картинка по ссылке (под курсором не меняется, горит подсветкой, как исходная), слот - любая разметка, он приоритетнее.
- Со слотом кнопка - `<button>` без единого класса библиотеки и без атрибута `style`: вид задаёт проект своим классом через `class`, а состояние - селектором `[aria-pressed="true"]`. Проп `icon`, `label`, `size` и цифра длительности со слотом не действуют - остаётся только разметка слота.
- Режимы взаимоисключающие: постоянная кнопка прерывает отсчёт, кнопка «на время» выключает постоянный режим.
- Слоя рядом с кнопками может не быть: кнопка запускает слой сама, а параметры осадков задают хуком - `useLeavesFall({settle: true})`.
- Состояние кнопок читается атрибутом `aria-pressed`.

| Проп | Тип | По умолчанию | Что это |
| --- | --- | --- | --- |
| `icon` | `string` | - | Ссылка на картинку, заменяет снежинку, лист, пушинку или лепесток. Со слотом не используется |
| `label` | `string` | - | Подпись под снежинкой, листом, пушинкой или лепестком. Без неё кнопка - только картинка. Со слотом не рисуется |
| `title` | `string` | «Снег», «Листья», «Пух» или «Сакура», у кнопок «на время» - «…на N секунд» | Подсказка и доступное имя кнопки (`title`, `aria-label`) |
| `size` | `number` | `40` | Размер снежинки, листа, пушинки или лепестка, px. Со слотом не используется |
| `durationSeconds` | `number` | `10` | Только у кнопок «на время»: длительность осадков, с |

Вид кнопки настраивается кастомными свойствами:

| Свойство | Что красит | По умолчанию |
| --- | --- | --- |
| `--seasons-fall-snow-color` | горящая снежинка и рамка фокуса | `#ffffff` |
| `--seasons-fall-snow-badge-background` | фон цифры у кнопок-снежинок | `#c9552b` |
| `--seasons-fall-leaf-color` | горящий лист и рамка фокуса | `#e8a33d` |
| `--seasons-fall-leaf-badge-background` | фон цифры у кнопок-клёнов | `#c9552b` |
| `--seasons-fall-fluff-color` | горящая пушинка и рамка фокуса | `#ffffff` |
| `--seasons-fall-fluff-seed-color` | семечко пушинки, в любом состоянии кнопки | `#6e553c` |
| `--seasons-fall-fluff-badge-background` | фон цифры у кнопок-пушинок | `#c9552b` |
| `--seasons-fall-sakura-color` | горящий лепесток и рамка фокуса | `#ef829c` |
| `--seasons-fall-sakura-badge-background` | фон цифры у кнопок-лепестков | `#d95f7a` |

#### Своя кнопка через слот

Кнопка со слотом - голый `<button>`: браузерный сброс (рамка, фон, отступы, курсор) и весь вид - на совести проекта, библиотека не добавляет ни класса, ни стиля.
Класс проекта попадает на `<button>` через обычный `class`, а горящая кнопка отличается атрибутом `aria-pressed="true"` - по нему и стилизуют включённое состояние.

```vue
<script setup>
import {SnowFallToggleButton} from 'seasons-fall-vue'
</script>

<template>
	<header>
		<SnowFallToggleButton :class="$style.button" title="Снег">
			<div :class="$style.icon" />
		</SnowFallToggleButton>
	</header>
</template>
```

`.button` в стилях проекта - сброс (`border: 0`, `background: none`, `padding: 0`, `cursor: pointer`) плюс вид погасшей кнопки, `.button[aria-pressed="true"]` - вид горящей; `.icon` - любая разметка, например div с `mask-image` и `background-color: currentColor`.

Посмотреть кнопки вживую - [examples/index.html](examples/index.html) (после `npm run build`).

### Хуки `useSnowFall()`, `useLeavesFall()`, `useFluffFall()` и `useSakuraFall()`

Управление из кода - для своей кнопки. Хук принимает параметры осадков (плюс `autoStart: true` - включить постоянный режим сразу) и возвращает:

```vue
<script setup>
import {useLeavesFall} from 'seasons-fall-vue';

const {isEnabled, isTimedRunning, toggle, toggleTimed} = useLeavesFall({settle: true});
</script>

<template>
	<button :class="{'is-active': isEnabled}" @click="toggle">Листья</button>
	<button :class="{'is-active': isTimedRunning}" @click="toggleTimed(10)">Листья на 10 секунд</button>
</template>
```

| Имя | Тип | Что это |
| --- | --- | --- |
| `isEnabled` | `Ref<boolean>` | Включён ли постоянный режим |
| `isTimedRunning` | `Ref<boolean>` | Идёт ли отсчёт осадков «на время» |
| `isActive` | `Ref<boolean>` | Активны ли осадки: слой создан и не снят |
| `isFinishing` | `Ref<boolean>` | Завершаются ли осадки: новые частицы не появляются, оставшиеся улетают |
| `timedDurationSeconds` | `Ref<number>` | Длительность осадков «на время», по умолчанию 10 |
| `enable()`, `disable()`, `toggle()` | | Постоянный режим: включить, выключить мягко, переключить |
| `startTimed(seconds?)` | | Осадки «на время». Повторный вызов перезапускает отсчёт |
| `stopTimed()` | | Прервать отсчёт, оставшиеся частицы долетают |
| `toggleTimed(seconds?)` | | Запустить осадки «на время» либо прервать уже идущие |
| `pause()`, `resume()` | | Приостановить анимацию и продолжить |
| `update(params)` | | Изменить параметры на лету. До первого запуска применятся при запуске |
| `stop()` | | Остановить сразу и снять слой. Используется при размонтировании слоя |

Хук, вызванный вне `setup()`, не следит за жизненным циклом - остановка на совести вызывающего.

На сервере (SSR) хук ничего не делает: возвращает «пустышку» - отдельную на каждый вызов, со всеми выключенными состояниями и методами-заглушками. Общее состояние вида на сервере не создаётся: процесс Node живёт долго и обслуживает много запросов, и состояние, общее на всё приложение, перетекало бы из одного запроса в другой. Поэтому кнопки всегда выходят с сервера выключенными и включаются на клиенте. Чтобы разметка сервера и клиента совпадала, включайте осадки в `onMounted` (либо передавайте `autoStart` внутри `setup` - он срабатывает там же), а не на уровне модуля.

Собственный вид осадков подключается общим хуком `useFall(kind, params)`, где `kind` - объект `FallKind` из ядра:

```vue
<script setup>
import {useFall} from 'seasons-fall-vue';
import {leavesFallKind} from 'seasons-fall';

const {isEnabled, toggle} = useFall(leavesFallKind, {settle: true});
</script>
```

## Правила поведения

- Состояние общее на всё приложение: кнопки, слой и хук одного вида видят одно и то же. У снега, листьев, пуха и сакуры состояние раздельное.
- Режимы взаимоисключающие: включение одного выключает другой.
- Любое выключение мягкое: `disable()`, `stopTimed()`, истечение отсчёта - хвост долетает.
- Жёсткое `stop()` - при размонтировании слоя: снимает слой и сбрасывает оба режима.
- Проп `enabled` работает только при монтировании, дальше состоянием управляет хук.
- На сервере (SSR) пакет грузится как есть - без `transpile`: слой не создаётся, хук возвращает пустышку и общее состояние не создаётся, стили из JS не вставляются (для SSR их отдаёт `dist/index.css`), ошибок нет.
- `prefers-reduced-motion`, пауза в скрытой вкладке, `pixelRatio` и `fps` - наследуются от ядра.

## Разработка

Ядро ставится из npm. Чтобы работать с локальным ядром, склонируйте его рядом и выполните `npm link ../seasons-fall`.

```bash
npm install
npm test               # все тесты (vitest, happy-dom, Vue 3), перед ними пересобирается dist/
npm run test:watch
npm run check          # строгая проверка типов (tsc по JSDoc), генерация types/ и их самопроверка (skipLibCheck выключен)
npm run build:dist     # dist/index.{mjs,cjs,css}: сборка адаптера (esbuild + компилятор Vue), выполняется в pretest и prepublishOnly
npm run build          # страница-пример кнопок: examples/dist/vue-example.{js,css}
```

```
src/
	useFall.js                      хуки: общие слой и состояние на всё приложение для каждого вида
	fallProps.js                    пропсы слоёв
	style.js                        стили сборки dist: вставка CSS-строк в документ на клиенте
	SnowFall.vue                    компонент-слой снега
	LeavesFall.vue                  компонент-слой листопада
	FluffFall.vue                   компонент-слой пуха
	SnowButton.vue                  кнопка-снежинка: контурная снежинка, цифра и подпись (служебная, состояние ей дают кнопки ниже)
	SnowFallToggleButton.vue        кнопка-снежинка постоянного снегопада
	SnowFallTimedButton.vue         кнопка-снежинка снегопада «на время»
	LeafButton.vue                  кнопка-клён: лист, цифра и подпись (служебная, состояние ей дают кнопки ниже)
	LeavesFallToggleButton.vue      кнопка-клён постоянного листопада
	LeavesFallTimedButton.vue       кнопка-клён листопада «на время»
	FluffButton.vue                 кнопка-пушинка: кисточка, ядро, семечко, цифра и подпись (служебная)
	FluffFallToggleButton.vue       кнопка-пушинка постоянного пуха
	FluffFallTimedButton.vue        кнопка-пушинка пуха «на время»
	SakuraFall.vue                  компонент-слой сакуры
	SakuraButton.vue                кнопка-лепесток: лепесток, цифра и подпись (служебная, состояние ей дают кнопки ниже)
	SakuraFallToggleButton.vue      кнопка-лепесток постоянного цветения сакуры
	SakuraFallTimedButton.vue       кнопка-лепесток сакуры «на время»
	index.js                        публичный API адаптера
scripts/build.mjs                 сборка dist/: SFC компилирует компилятор Vue, классы CSS-модулей получают имена sf-<файл>__<класс>
dist/                             собранный пакет: index.mjs (ESM), index.cjs (CommonJS) и index.css (стили кнопок для SSR)
types/                            d.ts: генерируются из JSDoc командой npm run check, d.ts слоёв и кнопок написаны вручную
tests/                            тесты, examples/ - страница-пример кнопок
```

`dist/` и `types/` хранятся в репозитории: пакет отдаётся как есть, без сборки у потребителя. После правок в `src/` выполняйте `npm run check && npm test` - тесты сами пересобирают `dist/`.

## Лицензия

MIT © 2026 [Александр Галюк](https://github.com/vnucka).
