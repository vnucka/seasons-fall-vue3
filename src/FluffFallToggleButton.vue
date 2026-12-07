<script setup>
/** Кнопка-пушинка постоянного пуха: включает и выключает пух, горит, пока режим включён. */
import FluffButton from './FluffButton.vue';
import {useFluffFall} from './useFall.js';

defineProps({
	/** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
	icon:  {type: String, default: undefined},
	/** Подпись под пушинкой; без неё кнопка — только пушинка. Со слотом не рисуется. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Пух'},
	/** Размер пушинки, px. Со слотом не используется. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useFluffFall();
</script>

<template>
	<FluffButton
		:is-active="isEnabled"
		:icon="icon"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	>
		<slot />
	</FluffButton>
</template>
