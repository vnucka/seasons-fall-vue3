<script setup>
/** Кнопка-снежинка постоянного снегопада: включает и выключает снег, горит, пока режим включён. */
import SnowButton from './SnowButton.vue';
import {useSnowFall} from './useFall.js';

defineProps({
	/** Ссылка на картинку-иконку: заменяет снежинку. Приоритет ниже слота. */
	icon:  {type: String, default: undefined},
	/** Подпись под снежинкой; без неё кнопка — только снежинка. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Снег'},
	/** Размер снежинки, px. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useSnowFall();
</script>

<template>
	<SnowButton
		:is-active="isEnabled"
		:icon="icon"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	>
		<slot />
	</SnowButton>
</template>
