<script setup>
/** Кнопка-лепесток постоянного цветения сакуры: включает и выключает лепестки, горит, пока режим включён. */
import SakuraButton from './SakuraButton.vue';
import {useSakuraFall} from './useFall.js';

defineProps({
	/** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
	icon:  {type: String, default: undefined},
	/** Подпись под лепестком; без неё кнопка — только лепесток. Со слотом не рисуется. */
	label: {type: String, default: undefined},
	/** Подсказка и доступное имя кнопки. */
	title: {type: String, default: 'Сакура'},
	/** Размер лепестка, px. Со слотом не используется. */
	size:  {type: Number, default: undefined},
});

const {isEnabled, toggle} = useSakuraFall();
</script>

<template>
	<SakuraButton
		:is-active="isEnabled"
		:icon="icon"
		:label="label"
		:title="title"
		:size="size"
		@click="toggle"
	>
		<slot />
	</SakuraButton>
</template>
