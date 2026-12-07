<script setup>
/** Кнопка-клён постоянного листопада: включает и выключает листья, горит, пока режим включён. */
import LeafButton from './LeafButton.vue';
import {useLeavesFall} from './useFall.js';

defineProps({
	/** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
	icon:  {type: String, default: undefined},
	/** Подпись под листом; без неё кнопка — только лист. Со слотом не рисуется. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Листья'},
	/** Размер листа, px. Со слотом не используется. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useLeavesFall();
</script>

<template>
	<LeafButton
		:is-active="isEnabled"
		:icon="icon"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	>
		<slot />
	</LeafButton>
</template>
