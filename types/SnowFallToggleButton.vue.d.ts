import type {DefineComponent} from 'vue';

/** Пропсы кнопки-снежинки постоянного снегопада. */
export interface SnowFallToggleButtonProps {
	/** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
	icon?: string;
	/** Подпись под снежинкой; без неё кнопка — только снежинка. Со слотом не рисуется. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Снег». */
	title?: string;
	/** Размер снежинки, px. По умолчанию 40. Со слотом не используется. */
	size?: number;
}

/** Кнопка-снежинка постоянного снегопада: включает и выключает снег, горит, пока режим включён. */
declare const SnowFallToggleButton: DefineComponent<SnowFallToggleButtonProps, {}, {}>;

export default SnowFallToggleButton;
