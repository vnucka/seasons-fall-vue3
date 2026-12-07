import type {DefineComponent} from 'vue';

/** Пропсы кнопки-снежинки снегопада «на время». */
export interface SnowFallTimedButtonProps {
	/** Длительность снегопада, с. По умолчанию — текущая длительность хука (`timedDurationSeconds`, изначально 10). */
	durationSeconds?: number;
	/** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
	icon?: string;
	/** Подпись под снежинкой; без неё кнопка — только снежинка с цифрой длительности в углу. Со слотом не рисуется. */
	label?: string;
	/** Подсказка и доступное имя кнопки. По умолчанию «Снег на N секунд». */
	title?: string;
	/** Размер снежинки, px. По умолчанию 40. Со слотом не используется. */
	size?: number;
}

/** Кнопка-снежинка снегопада «на время»: запускает снег на N секунд и горит, пока идёт отсчёт. */
declare const SnowFallTimedButton: DefineComponent<SnowFallTimedButtonProps, {}, {}>;

export default SnowFallTimedButton;
