import type {DefineComponent} from 'vue';

/** Пропсы кнопки-лепестка постоянного цветения сакуры. */
export interface SakuraFallToggleButtonProps {
	/** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
	icon?: string;
	/** Подпись под лепестком; без неё кнопка — только лепесток. Со слотом не рисуется. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Сакура». */
	title?: string;
	/** Размер лепестка, px. По умолчанию 40. Со слотом не используется. */
	size?: number;
}

/** Кнопка-лепесток постоянного цветения сакуры: включает и выключает лепестки, горит, пока режим включён. */
declare const SakuraFallToggleButton: DefineComponent<SakuraFallToggleButtonProps, {}, {}>;

export default SakuraFallToggleButton;
