import type {DefineComponent} from 'vue';

/** Пропсы кнопки-клёна постоянного листопада. */
export interface LeavesFallToggleButtonProps {
	/** Ссылка на картинку-иконку: заменяет лист. Приоритет ниже слота. */
	icon?: string;
	/** Подпись под листом; без неё кнопка — только лист. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Листья». */
	title?: string;
	/** Размер листа, px. По умолчанию 40. */
	size?: number;
}

/** Кнопка-клён постоянного листопада: включает и выключает листья, горит, пока режим включён. */
declare const LeavesFallToggleButton: DefineComponent<LeavesFallToggleButtonProps, {}, {}>;

export default LeavesFallToggleButton;
