<script setup>
/**
 * Кнопка-пушинка пуха «на время»: запускает пух на durationSeconds (по умолчанию 10) и горит, пока идёт отсчёт.
 * По истечении времени гаснет, а оставшиеся пушинки долетают; повторный клик прерывает отсчёт. Постоянный режим
 * при запуске выключается. В углу пушинки — цифра длительности.
 * Состояние общее с <FluffFall> и хуком useFluffFall() на всё приложение.
 */
import {computed} from 'vue';
import FluffButton from './FluffButton.vue';
import {useFluffFall} from './useFall.js';

const props = defineProps({
	/** Длительность пуха, с. По умолчанию — длительность хука (10). */
	durationSeconds: {type: Number, default: undefined},
	/** Подпись под пушинкой; без неё кнопка — только пушинка с цифрой длительности в углу. */
	label:           {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. По умолчанию — «Пух на N секунд». */
	title:           {type: String, default: undefined},
	/** Размер пушинки, px. */
	size:            {type: Number, default: undefined},
});

const {isTimedRunning, timedDurationSeconds, toggleTimed} = useFluffFall();

/** Длительность: своя, если задана, иначе текущая у хука. */
const seconds = computed(() => (props.durationSeconds ?? timedDurationSeconds.value));

/**
 * Склонить слово «секунда» после числа — для «на N секунд»: секунду (1, 21, 101, …), секунды (2–4, 22–24, …),
 * секунд (остальные; 11–14 всегда «секунд»).
 *
 * @param {number} count
 *
 * @returns {string}
 */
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
		:badge="seconds"
		:label="label"
		:title="buttonTitle"
		:size="size"
		@click="toggleTimed(seconds)"
	/>
</template>
