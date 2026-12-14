<script setup>
/** Кнопка-лепесток сакуры «на время»: запускает лепестки на N секунд (по умолчанию 10) и горит, пока идёт отсчёт. */
import {computed} from 'vue';
import SakuraButton from './SakuraButton.vue';
import {useSakuraFall} from './useFall.js';

const props = defineProps({
	/** Длительность сакуры, с. По умолчанию — длительность хука (10). */
	durationSeconds: {type: Number, default: undefined},
	/** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
	icon:            {type: String, default: undefined},
	/** Подпись под лепестком; без неё кнопка — только лепесток с цифрой длительности в углу. Со слотом не рисуется. */
	label:           {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. По умолчанию — «Сакура на N секунд». */
	title:           {type: String, default: undefined},
	/** Размер лепестка, px. Со слотом не используется. */
	size:            {type: Number, default: undefined},
});

const {isTimedRunning, timedDurationSeconds, toggleTimed} = useSakuraFall();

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

/** Подпись-подсказка по умолчанию: «Сакура на N секунд». */
const buttonTitle = computed(() => (props.title ?? `Сакура на ${seconds.value} ${declineSeconds(seconds.value)}`));
</script>

<template>
	<SakuraButton
		:is-active="isTimedRunning"
		:icon="icon"
		:badge="seconds"
		:label="label"
		:title="buttonTitle"
		:size="size"
		@click="toggleTimed(seconds)"
	>
		<slot />
	</SakuraButton>
</template>
