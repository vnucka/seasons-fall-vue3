<script setup>
/**
 * Кнопка-клён с цифрой в углу и подписью.
 * Служебная: состояние и действие ей дают LeavesFallToggleButton и LeavesFallTimedButton.
 * Со слотом - <button> без стилей библиотеки: вид задаёт проект своим классом и [aria-pressed].
 */
import {getLeafShapePath} from 'seasons-fall';
import {useSlotContent} from './slot.js';

defineProps({
	/** Горит ли кнопка: режим листопада идёт. */
	isActive: {type: Boolean, default: false},
	/** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
	icon:     {type: String, default: undefined},
	/** Цифра в углу листа — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
	badge:    {type: [Number, String], default: undefined},
	/** Подпись под листом; без неё кнопка — только лист. Со слотом не рисуется. */
	label:    {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title:    {type: String, required: true},
	/** Размер листа, px; по умолчанию 40. Со слотом не используется. */
	size:     {type: Number, default: 40},
});

defineEmits(['click']);

/** Своя разметка в слоте: тогда кнопка - <button> без стилей библиотеки. */
const hasCustomIcon = useSlotContent('default');

/** Контур клёна в единичных координатах — тот же, которым рисуются падающие листья. */
const leafPath = getLeafShapePath('maple');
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
				<!-- Контурный клён по умолчанию -->
				<svg
					v-else
					:class="$style.leaf"
					viewBox="-0.55 -0.55 1.1 1.1"
					aria-hidden="true"
					focusable="false"
				>
					<path :d="leafPath" />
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

.leaf {
	display: block;
	width: 100%;
	height: 100%;
	fill: currentColor;
	fill-opacity: 0;
	stroke: currentColor;
	stroke-width: 0.04;
	stroke-linejoin: round;
	transition: fill-opacity 0.2s ease-out;
}

/* Своя картинка: та же логика яркости, что у листа */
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

/* Погасшая кнопка под курсором — лист чуть заливается */
.button:not(.isActive):hover .leaf {
	fill-opacity: 0.25;
}

/* Горящая кнопка — залитый осенний лист с подсветкой */
.isActive .leaf {
	fill: var(--seasons-fall-leaf-color, #e8a33d);
	fill-opacity: 1;
	stroke: none;
	filter: drop-shadow(0 0 6px rgba(232, 163, 61, 0.6));
}

.isActive .image {
	opacity: 1;
	filter: drop-shadow(0 0 6px rgba(232, 163, 61, 0.6));
}

.badge {
	position: absolute;
	top: -4px;
	right: -8px;
	min-width: 16px;
	padding: 0 4px;
	border-radius: 8px;
	background: var(--seasons-fall-leaf-badge-background, #c9552b);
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
	outline: 2px solid var(--seasons-fall-leaf-color, #e8a33d);
	outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
	.leaf,
	.image {
		transition: none;
	}
}
</style>
