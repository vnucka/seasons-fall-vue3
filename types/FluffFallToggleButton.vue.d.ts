import type {DefineComponent} from 'vue';

/** Пропсы кнопки-пушинки постоянного пуха. */
export interface FluffFallToggleButtonProps {
	/** Ссылка на картинку-иконку: заменяет пушинку. Приоритет ниже слота. */
	icon?: string;
	/** Подпись под пушинкой; без неё кнопка — только пушинка. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Пух». */
	title?: string;
	/** Размер пушинки, px. По умолчанию 40. */
	size?: number;
}

/** Кнопка-пушинка постоянного пуха: включает и выключает пух, горит, пока режим включён. */
declare const FluffFallToggleButton: DefineComponent<FluffFallToggleButtonProps, {}, {}>;

export default FluffFallToggleButton;
