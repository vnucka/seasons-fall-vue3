<script setup>
/**
 * Кнопка-пушинка с цифрой в углу и подписью.
 * Служебная: состояние и действие ей дают FluffFallToggleButton и FluffFallTimedButton.
 * Со слотом - <button> без стилей библиотеки: вид задаёт проект своим классом и [aria-pressed].
 */
import {getFluffShape} from 'seasons-fall';
import {useSlotContent} from './slot.js';

defineProps({
	/** Горит ли кнопка: режим пуха идёт. */
	isActive: {type: Boolean, default: false},
	/** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
	icon:     {type: String, default: undefined},
	/** Цифра в углу пушинки — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
	badge:    {type: [Number, String], default: undefined},
	/** Подпись под пушинкой; без неё кнопка — только пушинка. Со слотом не рисуется. */
	label:    {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title:    {type: String, required: true},
	/** Размер пушинки, px; по умолчанию 40. Со слотом не используется. */
	size:     {type: Number, default: 40},
});

defineEmits(['click']);

/** Своя разметка в слоте: тогда кнопка - <button> без стилей библиотеки. */
const hasCustomIcon = useSlotContent('default');

/** Кисточка в единичных координатах — тот же контур, что у первого спрайта слоя. */
const fluff = getFluffShape('tuft', 1);
</script>

<template>
	<button
		:class="(hasCustomIcon() ? undefined : [$style.button, {[$style.isActive]: isActive}])"
		type="button"
		:title="title"
		:aria-label="title"
		:aria-pressed="isActive ? 'true' : 'false'"
		@click="$emit('click')"
	>
		<!-- Слот - кнопка без стилей библиотеки: вид задаёт проект, состояние читает по aria-pressed -->
		<slot v-if="hasCustomIcon()" />
		<template v-else>
			<span
				:class="$style.icon"
				:style="{width: (size + 'px'), height: (size + 'px')}"
			>
				<!-- Своя картинка по ссылке -->
				<img
					v-if="undefined !== icon"
					:class="$style.image"
					:src="icon"
					alt=""
				>
				<!-- Пушинка по умолчанию -->
				<svg
					v-else
					:class="$style.fluff"
					viewBox="-0.55 -0.55 1.1 1.1"
					aria-hidden="true"
					focusable="false"
				>
					<!-- Кисточка сидит в нижней половине своего квадрата: семечко внизу, веер вверх — сдвигаем к центру иконки -->
					<g transform="translate(0 -0.1)">
						<circle
							:class="$style.core"
							:cx="fluff.core.x"
							:cy="fluff.core.y"
							:r="fluff.core.radius"
						/>
						<circle
							:class="$style.core"
							:cx="fluff.core.x"
							:cy="fluff.core.y"
							:r="(fluff.core.radius * 0.6)"
						/>
						<path
							:class="$style.hairs"
							:d="fluff.path"
						/>
						<ellipse
							v-if="fluff.seed"
							:class="$style.seed"
							:cx="fluff.seed.x"
							:cy="fluff.seed.y"
							:rx="fluff.seed.radiusX"
							:ry="fluff.seed.radiusY"
						/>
					</g>
				</svg>
				<span
					v-if="undefined !== badge"
					:class="$style.badge"
				>{{ badge }}</span>
			</span>
			<span
				v-if="label"
				:class="$style.label"
			>{{ label }}</span>
		</template>
	</button>
</template>

<style module>
.button {
	display: inline-flex;
	flex-direction: column;
	gap: 2px;
	align-items: center;
	padding: 6px;
	border: 0;
	background: none;
	color: inherit;
	font: inherit;
	cursor: pointer;
}

.icon {
	position: relative;
	display: block;
	line-height: 0;
}

.fluff {
	display: block;
	width: 100%;
	height: 100%;
	transition: filter 0.2s ease-out;
}

/* Погасшая кнопка — полупрозрачная пушинка цветом текста приложения */
.hairs,
.core,
.seed {
	fill: currentColor;
	transition: fill 0.2s ease-out, fill-opacity 0.2s ease-out;
}

.hairs {
	fill-opacity: 0.4;
}

.core {
	fill-opacity: 0.25;
}

.seed {
	fill-opacity: 0.9;
}

/* Своя картинка: та же логика яркости, что у пушинки */
.image {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: contain;
	opacity: 0.45;
	transition: opacity 0.2s ease-out;
}

.button:not(.isActive):hover .image {
	opacity: 0.7;
}

/* Погасшая кнопка под курсором — пушинка уплотняется */
.button:not(.isActive):hover .hairs {
	fill-opacity: 0.65;
}

.button:not(.isActive):hover .core {
	fill-opacity: 0.4;
}

/* Горящая кнопка — белая пушинка с подсветкой */
.isActive .fluff {
	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));
}

.isActive .image {
	opacity: 1;
	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));
}

.isActive .hairs,
.isActive .core {
	fill: var(--seasons-fall-fluff-color, #ffffff);
}

.isActive .hairs {
	fill-opacity: 0.75;
}

.isActive .core {
	fill-opacity: 1;
}

.isActive .seed {
	fill: var(--seasons-fall-fluff-seed-color, #6e553c);
	fill-opacity: 1;
}

.badge {
	position: absolute;
	top: -4px;
	right: -8px;
	min-width: 16px;
	padding: 0 4px;
	border-radius: 8px;
	background: var(--seasons-fall-fluff-badge-background, #c9552b);
	color: #ffffff;
	font-size: 10px;
	font-weight: 700;
	line-height: 1.6;
	text-align: center;
}

.label {
	font-size: 12px;
	line-height: 1.4;
}

.button:focus-visible {
	border-radius: 8px;
	outline: 2px solid var(--seasons-fall-fluff-color, #ffffff);
	outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
	.fluff,
	.image,
	.hairs,
	.core,
	.seed {
		transition: none;
	}
}
</style>
