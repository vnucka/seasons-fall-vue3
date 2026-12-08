<script setup>
/**
 * Кнопка-снежинка с цифрой в углу и подписью.
 * Служебная: состояние и действие ей дают SnowFallToggleButton и SnowFallTimedButton.
 * Со слотом - <button> без стилей библиотеки: вид задаёт проект своим классом и [aria-pressed].
 */
import {useSlotContent} from './slot.js';

defineProps({
	/** Горит ли кнопка: режим снегопада идёт. */
	isActive: {type: Boolean, default: false},
	/** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
	icon:     {type: String, default: undefined},
	/** Цифра в углу снежинки — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
	badge:    {type: [Number, String], default: undefined},
	/** Подпись под снежинкой; без неё кнопка — только снежинка. Со слотом не рисуется. */
	label:    {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title:    {type: String, required: true},
	/** Размер снежинки, px; по умолчанию 40. Со слотом не используется. */
	size:     {type: Number, default: 40},
});

defineEmits(['click']);

/** Своя разметка в слоте: тогда кнопка - <button> без стилей библиотеки. */
const hasCustomIcon = useSlotContent('default');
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
				<!-- Контурная снежинка по умолчанию -->
				<svg
					v-else
					:class="$style.flake"
					viewBox="0 0 24 24"
					aria-hidden="true"
					focusable="false"
				>
					<path
						fill="currentColor"
						fill-rule="evenodd"
						clip-rule="evenodd"
						d="M12 2.25C12.4142 2.25 12.75 2.58579 12.75 3V4.48438L13.5478 3.88184C13.8782 3.63217 14.3488 3.698 14.5986 4.02832C14.8479 4.35867 14.7823 4.82942 14.4521 5.0791L12.75 6.36523V8.6875L14.4892 9.69336L16.4912 8.53711L16.7558 6.40723C16.807 5.99642 17.1818 5.70491 17.5927 5.75586C18.0035 5.80708 18.296 6.1819 18.2451 6.59277L18.1191 7.59766L19.415 6.85059C19.7737 6.64363 20.2323 6.76643 20.4394 7.125C20.6464 7.48365 20.5236 7.94228 20.165 8.14941L18.872 8.89551L19.8027 9.28906C20.1836 9.45045 20.3619 9.89026 20.2011 10.2715C20.04 10.6529 19.6002 10.8317 19.2187 10.6709L17.2431 9.83594L15.2402 10.9932V13.0068L17.2421 14.1631L19.2187 13.3291C19.6 13.1684 20.0399 13.3464 20.2011 13.7275C20.3622 14.1087 20.1835 14.5484 19.8027 14.71L18.8711 15.1025L20.165 15.8506C20.5234 16.0578 20.6463 16.5164 20.4394 16.875C20.2323 17.2334 19.7736 17.3571 19.415 17.1504L18.1191 16.4014L18.2451 17.4072C18.296 17.8181 18.0035 18.1929 17.5927 18.2441C17.1817 18.2951 16.8068 18.0029 16.7558 17.5918L16.4912 15.4619L14.4902 14.3057L12.75 15.3125V17.6338L14.4521 18.9219C14.7823 19.1717 14.8483 19.6423 14.5986 19.9727C14.3488 20.3029 13.8782 20.3679 13.5478 20.1182L12.75 19.5146V21C12.7499 21.4142 12.4141 21.75 12 21.75C11.5858 21.75 11.25 21.4141 11.25 21V19.5029L10.4443 20.1172C10.1146 20.3678 9.64419 20.3032 9.39352 19.9736C9.14293 19.6439 9.20646 19.1735 9.53609 18.9229L11.25 17.6201V15.3125L9.50875 14.3057L7.49801 15.4668L7.23434 17.5918C7.18338 18.0026 6.80919 18.2947 6.3984 18.2441C5.98733 18.1932 5.69508 17.8183 5.74606 17.4072L5.8691 16.4072L4.58492 17.1504C4.22637 17.3571 3.76762 17.2333 3.56051 16.875C3.35367 16.5164 3.47646 16.0577 3.83492 15.8506L5.12399 15.1055L4.18844 14.71C3.80707 14.5487 3.62886 14.109 3.79 13.7275C3.95147 13.3466 4.39114 13.168 4.77242 13.3291L6.75289 14.165L8.75973 13.0068V10.9932L6.75192 9.83398L4.77242 10.6709C4.39091 10.8321 3.95124 10.6529 3.79 10.2715C3.62894 9.88999 3.80699 9.45026 4.18844 9.28906L5.12301 8.89355L3.83492 8.14941C3.47626 7.94229 3.35343 7.48369 3.56051 7.125C3.76762 6.76632 4.22622 6.64351 4.58492 6.85059L5.8691 7.5918L5.74606 6.59277C5.69508 6.18171 5.98733 5.80683 6.3984 5.75586C6.80902 5.70532 7.18314 5.99666 7.23434 6.40723L7.49801 8.53223L9.50973 9.69336L11.25 8.68652V6.37988L9.53609 5.07715C9.20672 4.82649 9.14315 4.35601 9.39352 4.02637C9.64423 3.69693 10.1146 3.63326 10.4443 3.88379L11.25 4.49512V3C11.25 2.5858 11.5858 2.25002 12 2.25ZM10.2597 10.9922V13.0068L11.999 14.0127L13.7402 13.0068V10.9922L11.999 9.98633L10.2597 10.9922Z"
					/>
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

.flake {
	display: block;
	width: 100%;
	height: 100%;
	transition: filter 0.2s ease-out;
}

/* Погасшая кнопка — снежинка цветом текста приложения; обводка нулевой ширины, под курсором утолщается */
.flake path {
	fill: currentColor;
	stroke: currentColor;
	stroke-width: 0;
	stroke-linejoin: round;
	transition: fill 0.2s ease-out, stroke 0.2s ease-out, stroke-width 0.2s ease-out;
}

/* Погасшая кнопка под курсором — контур снежинки утолщается */
.button:not(.isActive):hover .flake path {
	stroke-width: 1;
}

/* Своя картинка: под курсором не меняется, горит подсветкой, как снежинка */
.image {
	display: block;
	width: 100%;
	height: 100%;
	object-fit: contain;
	transition: filter 0.2s ease-out;
}

/* Горящая кнопка — белая снежинка с подсветкой */
.isActive .flake {
	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));
}

.isActive .flake path {
	fill: var(--seasons-fall-snow-color, #ffffff);
	stroke: var(--seasons-fall-snow-color, #ffffff);
	stroke-width: 0;
}

.isActive .image {
	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));
}

.badge {
	position: absolute;
	top: -4px;
	right: -8px;
	min-width: 16px;
	padding: 0 4px;
	border-radius: 8px;
	background: var(--seasons-fall-snow-badge-background, #c9552b);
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
	outline: 2px solid var(--seasons-fall-snow-color, #ffffff);
	outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
	.flake,
	.flake path,
	.image {
		transition: none;
	}
}
</style>
