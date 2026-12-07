<script setup>
/** Кнопка-пушинка пуха «на время»: запускает пух на N секунд (по умолчанию 10) и горит, пока идёт отсчёт. */
import {computed} from 'vue';
import FluffButton from './FluffButton.vue';
import {useFluffFall} from './useFall.js';

const props = defineProps({
	/** Длительность пуха, с. По умолчанию — длительность хука (10). */
	durationSeconds: {type: Number, default: undefined},
	/** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
	icon:            {type: String, default: undefined},
	/** Подпись под пушинкой; без неё кнопка — только пушинка с цифрой длительности в углу. Со слотом не рисуется. */
	label:           {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. По умолчанию — «Пух на N секунд». */
	title:           {type: String, default: undefined},
	/** Размер пушинки, px. Со слотом не используется. */
	size:            {type: Number, default: undefined},
});

const {isTimedRunning, timedDurationSeconds, toggleTimed} = useFluffFall();

/** Длительность: своя, если задана, иначе текущая у хука. */
const seconds = computed(() => (props.durationSeconds ?? timedDurationSeconds.value));

/** Склонение слова «секунда» после числа. */
const declineSeconds = (count) => {
	const mod10  = (count % 10);
	const mod100 = (count % 100);

	// 11–14 всегда «секунд»
	if (11 <= mod100 && 14 >= mod100) {
		return 'секунд';
	}

	if (1 === mod10) {
		return 'секунду';
	}

	return ((2 <= mod10 && 4 >= mod10) ? 'секунды' : 'секунд');
};

/** Подпись-подсказка по умолчанию: «Пух на N секунд». */
const buttonTitle = computed(() => (props.title ?? `Пух на ${seconds.value} ${declineSeconds(seconds.value)}`));
</script>

<template>
	<FluffButton
		:is-active="isTimedRunning"
		:icon="icon"
		:badge="seconds"
		:label="label"
		:title="buttonTitle"
		:size="size"
		@click="toggleTimed(seconds)"
	>
		<slot />
	</FluffButton>
</template>
