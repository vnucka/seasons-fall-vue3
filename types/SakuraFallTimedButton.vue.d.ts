import type {DefineComponent} from 'vue';

/** Пропсы кнопки-лепестка сакуры «на время». */
export interface SakuraFallTimedButtonProps {
	/** Длительность сакуры, с. По умолчанию — текущая длительность хука (`timedDurationSeconds`, изначально 10). */
	durationSeconds?: number;
	/** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
	icon?: string;
	/** Подпись под лепестком; без неё кнопка — только лепесток с цифрой длительности в углу. Со слотом не рисуется. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Сакура на N секунд». */
	title?: string;
	/** Размер лепестка, px. По умолчанию 40. Со слотом не используется. */
	size?: number;
}

/** Кнопка-лепесток сакуры «на время»: запускает лепестки на N секунд и горит, пока идёт отсчёт. */
declare const SakuraFallTimedButton: DefineComponent<SakuraFallTimedButtonProps, {}, {}>;

export default SakuraFallTimedButton;
