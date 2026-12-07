<script setup>
/** Кнопка-снежинка постоянного снегопада: включает и выключает снег, горит, пока режим включён. */
import SnowButton from './SnowButton.vue';
import {useSnowFall} from './useFall.js';

defineProps({
	/** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
	icon:  {type: String, default: undefined},
	/** Подпись под снежинкой; без неё кнопка — только снежинка. Со слотом не рисуется. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Снег'},
	/** Размер снежинки, px. Со слотом не используется. */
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
