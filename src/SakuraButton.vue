<script setup>
/**
 * Кнопка-лепесток сакуры с цифрой в углу и подписью.
 * Служебная: состояние и действие ей дают SakuraFallToggleButton и SakuraFallTimedButton.
 * Со слотом - <button> без стилей библиотеки: вид задаёт проект своим классом и [aria-pressed].
 */
import {getSakuraShapePath} from 'seasons-fall';
import {useSlotContent} from './slot.js';

defineProps({
	/** Горит ли кнопка: режим сакуры идёт. */
	isActive: {type: Boolean, default: false},
	/** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
	icon:     {type: String, default: undefined},
	/** Цифра в углу лепестка — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
	badge:    {type: [Number, String], default: undefined},
	/** Подпись под лепестком; без неё кнопка — только лепесток. Со слотом не рисуется. */
	label:    {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title:    {type: String, required: true},
	/** Размер лепестка, px; по умолчанию 40. Со слотом не используется. */
	size:     {type: Number, default: 40},
});

defineEmits(['click']);

/** Своя разметка в слоте: тогда кнопка - <button> без стилей библиотеки. */
const hasCustomIcon = useSlotContent('default');

/** Контур лепестка в единичных координатах — тот же, которым рисуются падающие лепестки. */
const petalPath = getSakuraShapePath('petal-1');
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
				<!-- Контурный лепесток по умолчанию -->
				<svg
					v-else
					:class="$style.petal"
					viewBox="-0.6 -0.6 1.2 1.2"
					aria-hidden="true"
					focusable="false"
				>
					<path :d="petalPath" />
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

/* Погасшая кнопка — контур лепестка цветом текста приложения */
.petal {
	display: block;
	width: 100%;
	height: 100%;
	fill: none;
	stroke: currentColor;
	stroke-width: 0.04;
	stroke-linejoin: round;
	transition: fill 0.2s ease-out, filter 0.2s ease-out;
}

/* Своя картинка: под курсором не меняется, горит подсветкой, как лепесток */
.image {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: contain;
	transition: filter 0.2s ease-out;
}

/* Погасшая кнопка под курсором — лепесток заливается цветом текста */
.button:not(.isActive):hover .petal {
	fill: currentColor;
}

/* Горящая кнопка — залитый розовый лепесток с подсветкой */
.isActive .petal {
	fill: var(--seasons-fall-sakura-color, #ef829c);
	stroke: none;
	filter: drop-shadow(0 0 6px rgba(239, 130, 156, 0.6));
}

.isActive .image {
	filter: drop-shadow(0 0 6px rgba(239, 130, 156, 0.6));
}

.badge {
	position: absolute;
	top: -4px;
	right: -8px;
	min-width: 16px;
	padding: 0 4px;
	border-radius: 8px;
	background: var(--seasons-fall-sakura-badge-background, #d95f7a);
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
	outline: 2px solid var(--seasons-fall-sakura-color, #ef829c);
	outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
	.petal,
	.image {
		transition: none;
	}
}
</style>
