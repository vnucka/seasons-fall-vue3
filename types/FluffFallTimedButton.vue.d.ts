import type {DefineComponent} from 'vue';

/** Пропсы кнопки-пушинки пуха «на время». */
export interface FluffFallTimedButtonProps {
	/** Длительность пуха, с. По умолчанию — текущая длительность хука (`timedDurationSeconds`, изначально 10). */
	durationSeconds?: number;
	/** Ссылка на картинку-иконку: заменяет пушинку. Приоритет ниже слота. */
	icon?: string;
	/** Подпись под пушинкой; без неё кнопка — только пушинка с цифрой длительности в углу. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Пух на N секунд». */
	title?: string;
	/** Размер пушинки, px. По умолчанию 40. */
	size?: number;
}

/** Кнопка-пушинка пуха «на время»: запускает пух на N секунд и горит, пока идёт отсчёт. */
declare const FluffFallTimedButton: DefineComponent<FluffFallTimedButtonProps, {}, {}>;

export default FluffFallTimedButton;
