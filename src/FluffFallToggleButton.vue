<script setup>
/**
 * Кнопка-пушинка постоянного пуха: включает и выключает пух, горит, пока режим включён.
 * Включение прерывает пух «на время»; выключение мягкое — оставшиеся пушинки долетают.
 * Состояние общее с <FluffFall> и хуком useFluffFall() на всё приложение.
 */
import FluffButton from './FluffButton.vue';
import {useFluffFall} from './useFall.js';

defineProps({
	/** Подпись под пушинкой; без неё кнопка — только пушинка. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Пух'},
	/** Размер пушинки, px. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useFluffFall();
</script>

<template>
	<FluffButton
		:is-active="isEnabled"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	/>
</template>
