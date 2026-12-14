import {computed, effectScope, getCurrentInstance, onMounted, onUnmounted, ref, watch} from 'vue';
import {createFall, createTimedFall, fluffFallKind, leavesFallKind, sakuraFallKind, skipUndefinedParams, snowFallKind} from 'seasons-fall';

/** @typedef {import('seasons-fall').Fall} Fall */
/** @template T @typedef {import('seasons-fall').FallKind<T>} FallKind */
/** @typedef {import('seasons-fall').FallParams} FallParams */
/** @typedef {import('seasons-fall').Particle} Particle */
/** @typedef {import('seasons-fall').LeafParams} LeafParams */
/** @typedef {import('seasons-fall').SakuraParams} SakuraParams */

/** Длительность осадков, ограниченных по времени, по умолчанию, с. */
const DEFAULT_TIMED_DURATION_SECONDS = 10;

/**
 * Есть ли в окружении документ: на сервере (SSR) слой не создаётся, поэтому и общее состояние вида там не нужно.
 *
 * @returns {boolean}
 */
const hasDocument = () => {
	return ('undefined' !== typeof document && 'undefined' !== typeof window);
};

/**
 * Интерфейс параметров хука: параметры осадков и признак автозапуска.
 *
 * @typedef {FallParams & {autoStart?: boolean}} UseFallParams
 */

/**
 * Интерфейс параметров хука листопада: параметры листопада (с силуэтами листьев) и признак автозапуска.
 *
 * @typedef {LeafParams & {autoStart?: boolean}} UseLeavesFallParams
 */

/**
 * Интерфейс параметров хука сакуры: параметры сакуры (с силуэтами лепестков) и признак автозапуска.
 *
 * @typedef {SakuraParams & {autoStart?: boolean}} UseSakuraFallParams
 */

/**
 * Интерфейс пропсов слоя (<SnowFall>, <LeavesFall>, <FluffFall>, <SakuraFall>): параметры осадков и признак включения при монтировании.
 *
 * @typedef {FallParams & {enabled?: boolean}} FallComponentProps
 */

/**
 * Интерфейс пропсов слоя листопада (<LeavesFall>): параметры листопада (с силуэтами листьев) и признак включения
 * при монтировании.
 *
 * @typedef {LeafParams & {enabled?: boolean}} LeavesFallComponentProps
 */

/**
 * Интерфейс пропсов слоя сакуры (<SakuraFall>): параметры сакуры (с силуэтами лепестков) и признак включения
 * при монтировании.
 *
 * @typedef {SakuraParams & {enabled?: boolean}} SakuraFallComponentProps
 */

/**
 * Интерфейс хука осадков: общее состояние вида на всё приложение и управление им.
 *
 * @typedef {Object} FallHook
 * @property {import('vue').Ref<boolean>} isActive Активны ли осадки в данный момент (слой создан и не остановлен).
 * @property {import('vue').Ref<boolean>} isFinishing Завершаются ли осадки в данный момент: новые частицы не появляются,
 * оставшиеся улетают вниз. Наступает после выключения (disable, stopTimed, истечения таймера) и сбрасывается, когда слой снят
 * или осадки запущены снова.
 * @property {import('vue').Ref<boolean>} isEnabled Включён ли постоянный режим («кнопка» горит).
 * @property {import('vue').Ref<boolean>} isTimedRunning Идёт ли отсчёт осадков на время («кнопка» горит).
 * Когда время истекает — сбрасывается сразу, пока оставшиеся частицы ещё улетают вниз.
 * @property {import('vue').Ref<number>} timedDurationSeconds Длительность осадков на время, с. По умолчанию 10.
 * @property {() => void} enable Включить постоянный режим; осадки на время при этом прерываются.
 * @property {() => void} disable Выключить постоянный режим: частицы плавно долетают до низа и исчезают.
 * @property {() => void} toggle Переключить постоянный режим на противоположное состояние.
 * @property {(durationSeconds?: number) => void} startTimed Запустить осадки на ограниченное время: постоянный режим при
 * этом выключается. Когда время истечёт, новые частицы перестанут появляться. Повторный вызов перезапускает отсчёт.
 * @property {() => void} stopTimed Сбросить запуск осадков, ограниченных по времени: оставшиеся частицы плавно долетают
 * до низа. Само сбрасывается, когда отсчёт истёк.
 * @property {(durationSeconds?: number) => void} toggleTimed Запустить осадки на ограниченное время либо прервать уже идущие.
 * @property {() => void} pause Приостановить анимацию: частицы замирают на месте.
 * @property {() => void} resume Возобновить анимацию после паузы.
 * @property {(params: FallParams) => void} update Изменить параметры осадков на лету (до первого запуска — применятся при запуске).
 * @property {() => void} stop Остановить осадки и снять слой сразу, сбросив оба режима. Мягкое выключение — disable() и stopTimed().
 */

/**
 * Интерфейс хука листопада: общий контроллер листьев, чей update() принимает и параметры листьев — например, силуэты.
 *
 * @typedef {Omit<FallHook, 'update'> & {update: (params: LeafParams) => void}} LeavesFallHook
 */

/**
 * Интерфейс хука сакуры: общий контроллер лепестков, чей update() принимает и параметры сакуры — например, силуэты.
 *
 * @typedef {Omit<FallHook, 'update'> & {update: (params: SakuraParams) => void}} SakuraFallHook
 */

/**
 * Создать «пустышку» хука для сервера (SSR): отдельную на каждый вызов, со всеми выключенными состояниями
 * и методами, которые ничего не делают. Слоя на сервере нет, поэтому «выключено» — единственное честное состояние,
 * а общий контроллер здесь не нужен: он жил бы в модуле весь процесс Node и делился бы между запросами.
 *
 * @returns {FallHook}
 */
const createInertFall = () => {
	/** Метод-пустышка: принимает любые аргументы и ничего не делает. */
	const noop = () => {};

	return {
		isActive:             ref(false),
		isFinishing:          ref(false),
		isEnabled:            ref(false),
		isTimedRunning:       ref(false),
		timedDurationSeconds: ref(DEFAULT_TIMED_DURATION_SECONDS),
		enable:      noop,
		disable:     noop,
		toggle:      noop,
		startTimed:  noop,
		stopTimed:   noop,
		toggleTimed: noop,
		pause:       noop,
		resume:      noop,
		update:      noop,
		stop:        noop,
	};
};

/**
 * Создать общий контроллер осадков одного вида: слой и состояние одни на всё приложение, какие бы компоненты их ни запросили.
 *
 * @template {Particle} T Частица вида.
 * @param {FallKind<T>} kind
 *
 * @returns {FallHook}
 */
const createSharedFall = (kind) => {
	/** Область реактивности контроллера: его watcher-ы живут, пока контроллер не будет сброшен. */
	const scope = effectScope(true);

	/** Активны ли осадки (слой создан и не остановлен). */
	const isActive = ref(false);

	/** Завершаются ли осадки: новые частицы не появляются, оставшиеся улетают вниз. */
	const isFinishing = ref(false);

	/** Включён ли постоянный режим («кнопка» горит). */
	const isEnabled = ref(false);

	/** Идёт ли отсчёт осадков на время («кнопка» горит). */
	const isTimedRunning = ref(false);

	/** Длительность осадков на время, с. */
	const timedDurationSeconds = ref(DEFAULT_TIMED_DURATION_SECONDS);

	/**
	 * Текущие параметры осадков: задаются при вызове хука, дополняются через update().
	 *
	 * @type {FallParams}
	 */
	let params = {};

	/**
	 * Контроллер слоя; null — слой ещё не создан.
	 *
	 * @type {Fall|null}
	 */
	let fall = null;

	/** Запустить слой: создаётся при первом запуске; завершающиеся осадки снова начинают сыпать. */
	const launch = () => {
		if (null === fall) {
			fall = createFall(kind, params, {
				onFinish: () => {
					isActive.value    = false;
					isFinishing.value = false;
				},
			});
		}

		// Повторный запуск безвреден, а завершающиеся осадки (после finish) снова начинают сыпать
		fall.start();

		// На сервере (SSR) слой не создаётся — тогда и активными осадки не считаются
		isActive.value    = fall.isActive();
		isFinishing.value = false;
	};

	/** Завершить осадки мягко: новые частицы перестают появляться, оставшиеся долетают до низа, после чего слой снимается сам. */
	const finish = () => {
		if (null === fall) {
			return;
		}

		fall.finish();

		// Слой мог сняться сразу (без анимации или без частиц) — тогда завершать нечего
		isFinishing.value = fall.isActive();
	};

	/** Таймер поверх слоя: сам запускает неидущие осадки и завершает их по истечении времени. */
	const timer = createTimedFall({start: launch, finish}, {
		onFinish: () => {
			// Отсчёт истёк: новые частицы не появляются — кнопка гаснет, а хвост улетает и слой снимется сам
			isTimedRunning.value = false;
		},
	});

	/**
	 * Сверить слой с состоянием режимов.
	 * Режимы взаимоисключающие (это гарантируют enable и startTimed), поэтому слой всегда один:
	 * либо осадки на время, либо постоянные, либо улетающий хвост, либо ничего.
	 * Осадки всегда выключаются мягко: новые частицы перестают появляться, оставшиеся долетают до низа.
	 */
	const syncFall = () => {
		if (isTimedRunning.value) {
			timer.start(timedDurationSeconds.value);

			return;
		}

		timer.cancel();

		if (isEnabled.value) {
			// Постоянные осадки; если улетал хвост — он продолжается без разрыва
			launch();

			return;
		}

		if (isFinishing.value) {
			// Хвост уже улетает — не мешаем, слой снимется сам
			return;
		}

		finish();
	};

	scope.run(() => {
		watch([isEnabled, isTimedRunning], syncFall);
	});

	/** Включить постоянный режим; осадки на время при этом прерываются. */
	const enable = () => {
		isTimedRunning.value = false;
		isEnabled.value      = true;
	};

	/** Выключить постоянный режим. */
	const disable = () => {
		isEnabled.value = false;
	};

	/** Переключить постоянный режим на противоположное состояние. */
	const toggle = () => {
		(false === isEnabled.value ? enable() : disable());
	};

	/**
	 * Запустить осадки на ограниченное время: постоянный режим при этом выключается.
	 *
	 * @param {number} [durationSeconds]
	 */
	const startTimed = (durationSeconds) => {
		if (undefined !== durationSeconds) {
			timedDurationSeconds.value = durationSeconds;
		}

		if (isTimedRunning.value) {
			// Отсчёт уже идёт — перезапускаем его с новой длительностью
			timer.start(timedDurationSeconds.value);

			return;
		}

		isEnabled.value      = false;
		isTimedRunning.value = true;
	};

	/** Сбросить запуск осадков, ограниченных по времени: оставшиеся частицы плавно долетают до низа. */
	const stopTimed = () => {
		isTimedRunning.value = false;
	};

	/**
	 * Запустить осадки на ограниченное время либо прервать уже идущие.
	 *
	 * @param {number} [durationSeconds]
	 */
	const toggleTimed = (durationSeconds) => {
		(isTimedRunning.value ? stopTimed() : startTimed(durationSeconds));
	};

	/** Приостановить анимацию. */
	const pause = () => {
		fall?.pause();
	};

	/** Возобновить анимацию. */
	const resume = () => {
		fall?.resume();
	};

	/**
	 * Изменить параметры осадков на лету.
	 *
	 * @param {FallParams} newParams
	 */
	const update = (newParams) => {
		// До первого запуска контроллера ещё нет — параметры применятся при запуске
		params = {...params, ...skipUndefinedParams(newParams)};
		fall?.update(newParams);
	};

	/** Остановить осадки и снять слой сразу, сбросив оба режима (слой-компонент снимает так осадки при размонтировании). */
	const stop = () => {
		timer.cancel();
		fall?.stop();

		fall                 = null;
		isActive.value       = false;
		isFinishing.value    = false;
		isEnabled.value      = false;
		isTimedRunning.value = false;
	};

	return {
		isActive,
		isFinishing,
		isEnabled,
		isTimedRunning,
		timedDurationSeconds,
		enable,
		disable,
		toggle,
		startTimed,
		stopTimed,
		toggleTimed,
		pause,
		resume,
		update,
		stop,
	};
};

/**
 * Общие контроллеры осадков по видам: по одному слою и состоянию на всё приложение для каждого вида.
 *
 * @type {Map<string, FallHook>}
 */
const shared = new Map();

/**
 * Получить общий контроллер вида осадков, создав его при первом обращении.
 *
 * @template {Particle} T Частица вида.
 * @param {FallKind<T>} kind
 *
 * @returns {FallHook}
 */
const getSharedFall = (kind) => {
	const existing = shared.get(kind.id);

	if (undefined !== existing) {
		return existing;
	}

	const created = createSharedFall(kind);

	shared.set(kind.id, created);

	return created;
};

/**
 * Отобрать из пропсов слоя параметры осадков: всё, кроме enabled.
 *
 * @param {Readonly<FallComponentProps>} props
 *
 * @returns {FallParams}
 */
const pickFallParams = (props) => {
	const entries = Object.entries(props).filter(([key]) => ('enabled' !== key));

	return Object.fromEntries(entries);
};

// Горячая перезагрузка модуля в разработке: снимаем слои старых контроллеров, иначе они останутся на странице
import.meta.hot?.dispose(() => {
	for (const fall of shared.values()) {
		fall.stop();
	}
});

/**
 * Хук осадков заданного вида: единый слой и единое состояние вида на всё приложение.
 * Обычно берут готовый хук вида — useSnowFall(), useLeavesFall(), useFluffFall() или useSakuraFall().
 * По умолчанию осадки выключены — их включают вызовом enable() (либо startTimed() — на ограниченное время),
 * или передают autoStart: true. Состояние общее для всех компонентов, где вызван хук: кнопки в шапке
 * и слой в любом месте приложения видят одни и те же isEnabled, isTimedRunning и т. д.
 * Два режима взаимоисключающие, слой вида всегда один, любое выключение мягкое (частицы долетают до низа).
 * Вызванный вне setup() хук не следит за жизненным циклом: остановка — забота вызывающего.
 * На сервере (SSR) хук ничего не делает: возвращает пустышку с выключенными состояниями и методами-заглушками —
 * общее состояние вида на сервере не создаётся, иначе один процесс Node делил бы его между запросами. Кнопки
 * поэтому всегда выходят на сервере выключенными; чтобы разметка сервера и клиента совпадала, включайте осадки
 * в onMounted (или через autoStart внутри setup — он срабатывает там же), а не на уровне модуля.
 *
 * @example
 * import {useFall} from 'seasons-fall-vue';
 * import {leavesFallKind} from 'seasons-fall';
 *
 * const {isEnabled, toggle} = useFall(leavesFallKind);
 *
 * @template {Particle} T Частица вида.
 * @param {FallKind<T>} kind
 * @param {UseFallParams} [params]
 *
 * @returns {FallHook}
 */
export const useFall = (kind, params = {}) => {
	if (false === hasDocument()) {
		// На сервере (SSR) общее состояние не создаётся: каждый вызов получает свою пустышку
		return createInertFall();
	}

	const {autoStart = false, ...fallParams} = params;

	/** Общий контроллер вида осадков. */
	const fall = getSharedFall(kind);

	if (0 < Object.keys(fallParams).length) {
		// Параметры из вызова дополняют общие: применятся при первом запуске либо на лету
		fall.update(skipUndefinedParams(fallParams));
	}

	if (null !== getCurrentInstance()) {
		if (autoStart) {
			onMounted(() => {
				fall.enable();
			});
		}

		onUnmounted(() => {
			// Слой, запущенный этим компонентом (autoStart), заканчивается вместе с ним
			if (autoStart) {
				fall.stop();
			}
		});
	}
	else if (autoStart) {
		fall.enable();
	}

	return fall;
};

/**
 * Хук снегопада: единый слой снега и состояние на всё приложение.
 *
 * @example
 * // Кнопки в любом компоненте приложения
 * const {isEnabled, isTimedRunning, toggle, toggleTimed} = useSnowFall();
 * // <button :class="{'is-active': isEnabled}" @click="toggle">Снег</button>
 * // <button :class="{'is-active': isTimedRunning}" @click="toggleTimed(10)">Снег на 10 секунд</button>
 *
 * @param {UseFallParams} [params]
 *
 * @returns {FallHook}
 */
export const useSnowFall = (params = {}) => {
	return useFall(snowFallKind, params);
};

/**
 * Хук листопада: единый слой листьев и состояние на всё приложение — отдельные от снега.
 *
 * @example
 * const {isEnabled, toggle} = useLeavesFall({wind: -20});
 * // <button :class="{'is-active': isEnabled}" @click="toggle">Листья</button>
 *
 * @example
 * // Только клён
 * useLeavesFall({shapes: ['maple']});
 *
 * @param {UseLeavesFallParams} [params]
 *
 * @returns {LeavesFallHook}
 */
export const useLeavesFall = (params = {}) => {
	return useFall(leavesFallKind, params);
};

/**
 * Хук пуха: единый слой тополиного пуха и состояние на всё приложение — отдельные от снега и листьев.
 *
 * @example
 * const {isEnabled, toggle} = useFluffFall({wind: 30});
 * // <button :class="{'is-active': isEnabled}" @click="toggle">Пух</button>
 *
 * @param {UseFallParams} [params]
 *
 * @returns {FallHook}
 */
export const useFluffFall = (params = {}) => {
	return useFall(fluffFallKind, params);
};

/**
 * Хук сакуры: единый слой лепестков сакуры и состояние на всё приложение — отдельные от снега, листьев и пуха.
 *
 * @example
 * const {isEnabled, toggle} = useSakuraFall({wind: 40});
 * // <button :class="{'is-active': isEnabled}" @click="toggle">Сакура</button>
 *
 * @example
 * // Один силуэт лепестка
 * useSakuraFall({shapes: ['petal-1']});
 *
 * @param {UseSakuraFallParams} [params]
 *
 * @returns {SakuraFallHook}
 */
export const useSakuraFall = (params = {}) => {
	return useFall(sakuraFallKind, params);
};

/**
 * Логика компонента-слоя (<SnowFall>, <LeavesFall>, <FluffFall>, <SakuraFall>): связывает его пропсы с общим состоянием вида.
 * Проп enabled — дефолтное состояние: включает постоянный режим при монтировании, дальше решает только хук.
 * Параметры из пропсов применяются к слою на лету. При размонтировании слоя осадки снимаются, а оба режима сбрасываются.
 * На сервере (SSR) ничего не делает: слоя там нет, и пропсы связывать не с чем.
 *
 * @template {Particle} T Частица вида.
 * @param {FallKind<T>} kind
 * @param {Readonly<FallComponentProps>} props
 */
export const useFallComponent = (kind, props) => {
	if (false === hasDocument()) {
		return;
	}

	/** Хук осадков вида: слой и состояние общие на всё приложение. */
	const fall = useFall(kind);

	/** Текущие параметры осадков из пропсов. */
	const fallParams = computed(() => pickFallParams(props));

	onMounted(() => {
		// Проп — дефолтное состояние: если слой разрешает осадки, включаем их, дальше решает только хук
		if (props.enabled) {
			fall.enable();
		}
	});

	onUnmounted(() => {
		// Слоя больше нет — снимаем осадки и сбрасываем режимы: горящих кнопок без осадков не остаётся
		fall.stop();
	});

	watch(fallParams, (params) => {
		fall.update(params);
	}, {immediate: true});
};
