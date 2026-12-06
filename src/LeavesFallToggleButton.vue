<script setup>
/**
 * Кнопка-клён постоянного листопада: включает и выключает листья, горит, пока режим включён.
 * Включение прерывает листопад «на время»; выключение мягкое — оставшиеся листья долетают.
 * Состояние общее с <LeavesFall> и хуком useLeavesFall() на всё приложение.
 */
import LeafButton from './LeafButton.vue';
import {useLeavesFall} from './useFall.js';

defineProps({
	/** Подпись под листом; без неё кнопка — только лист. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Листья'},
	/** Размер листа, px. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useLeavesFall();
</script>

<template>
	<LeafButton
		:is-active="isEnabled"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	/>
</template>
