import type {DefineComponent} from 'vue';

/** Пропсы кнопки-клёна листопада «на время». */
export interface LeavesFallTimedButtonProps {
	/** Длительность листопада, с. По умолчанию — текущая длительность хука (`timedDurationSeconds`, изначально 10). */
	durationSeconds?: number;
	/** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
	icon?: string;
	/** Подпись под листом; без неё кнопка — только лист с цифрой длительности в углу. Со слотом не рисуется. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Листья на N секунд». */
	title?: string;
	/** Размер листа, px. По умолчанию 40. Со слотом не используется. */
	size?: number;
}

/** Кнопка-клён листопада «на время»: запускает листья на N секунд и горит, пока идёт отсчёт. */
declare const LeavesFallTimedButton: DefineComponent<LeavesFallTimedButtonProps, {}, {}>;

export default LeavesFallTimedButton;
