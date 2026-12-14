export function useFall<T extends Particle>(kind: FallKind<T>, params?: UseFallParams): FallHook;
export function useSnowFall(params?: UseFallParams): FallHook;
export function useLeavesFall(params?: UseLeavesFallParams): LeavesFallHook;
export function useFluffFall(params?: UseFallParams): FallHook;
export function useSakuraFall(params?: UseSakuraFallParams): SakuraFallHook;
export function useFallComponent<T extends Particle>(kind: FallKind<T>, props: Readonly<FallComponentProps>): void;
export type Fall = import("seasons-fall").Fall;
export type FallKind<T> = import("seasons-fall").FallKind<T>;
export type FallParams = import("seasons-fall").FallParams;
export type Particle = import("seasons-fall").Particle;
export type LeafParams = import("seasons-fall").LeafParams;
export type SakuraParams = import("seasons-fall").SakuraParams;
/**
 * Интерфейс параметров хука: параметры осадков и признак автозапуска.
 */
export type UseFallParams = FallParams & {
    autoStart?: boolean;
};
/**
 * Интерфейс параметров хука листопада: параметры листопада (с силуэтами листьев) и признак автозапуска.
 */
export type UseLeavesFallParams = LeafParams & {
    autoStart?: boolean;
};
/**
 * Интерфейс параметров хука сакуры: параметры сакуры (с силуэтами лепестков) и признак автозапуска.
 */
export type UseSakuraFallParams = SakuraParams & {
    autoStart?: boolean;
};
/**
 * Интерфейс пропсов слоя (<SnowFall>, <LeavesFall>, <FluffFall>, <SakuraFall>): параметры осадков и признак включения при монтировании.
 */
export type FallComponentProps = FallParams & {
    enabled?: boolean;
};
/**
 * Интерфейс пропсов слоя листопада (<LeavesFall>): параметры листопада (с силуэтами листьев) и признак включения
 * при монтировании.
 */
export type LeavesFallComponentProps = LeafParams & {
    enabled?: boolean;
};
/**
 * Интерфейс пропсов слоя сакуры (<SakuraFall>): параметры сакуры (с силуэтами лепестков) и признак включения
 * при монтировании.
 */
export type SakuraFallComponentProps = SakuraParams & {
    enabled?: boolean;
};
/**
 * Интерфейс хука осадков: общее состояние вида на всё приложение и управление им.
 */
export type FallHook = {
    /**
     * Активны ли осадки в данный момент (слой создан и не остановлен).
     */
    isActive: import("vue").Ref<boolean>;
    /**
     * Завершаются ли осадки в данный момент: новые частицы не появляются,
     * оставшиеся улетают вниз. Наступает после выключения (disable, stopTimed, истечения таймера) и сбрасывается, когда слой снят
     * или осадки запущены снова.
     */
    isFinishing: import("vue").Ref<boolean>;
    /**
     * Включён ли постоянный режим («кнопка» горит).
     */
    isEnabled: import("vue").Ref<boolean>;
    /**
     * Идёт ли отсчёт осадков на время («кнопка» горит).
     * Когда время истекает — сбрасывается сразу, пока оставшиеся частицы ещё улетают вниз.
     */
    isTimedRunning: import("vue").Ref<boolean>;
    /**
     * Длительность осадков на время, с. По умолчанию 10.
     */
    timedDurationSeconds: import("vue").Ref<number>;
    /**
     * Включить постоянный режим; осадки на время при этом прерываются.
     */
    enable: () => void;
    /**
     * Выключить постоянный режим: частицы плавно долетают до низа и исчезают.
     */
    disable: () => void;
    /**
     * Переключить постоянный режим на противоположное состояние.
     */
    toggle: () => void;
    /**
     * Запустить осадки на ограниченное время: постоянный режим при
     * этом выключается. Когда время истечёт, новые частицы перестанут появляться. Повторный вызов перезапускает отсчёт.
     */
    startTimed: (durationSeconds?: number) => void;
    /**
     * Сбросить запуск осадков, ограниченных по времени: оставшиеся частицы плавно долетают
     * до низа. Само сбрасывается, когда отсчёт истёк.
     */
    stopTimed: () => void;
    /**
     * Запустить осадки на ограниченное время либо прервать уже идущие.
     */
    toggleTimed: (durationSeconds?: number) => void;
    /**
     * Приостановить анимацию: частицы замирают на месте.
     */
    pause: () => void;
    /**
     * Возобновить анимацию после паузы.
     */
    resume: () => void;
    /**
     * Изменить параметры осадков на лету (до первого запуска — применятся при запуске).
     */
    update: (params: FallParams) => void;
    /**
     * Остановить осадки и снять слой сразу, сбросив оба режима. Мягкое выключение — disable() и stopTimed().
     */
    stop: () => void;
};
/**
 * Интерфейс хука листопада: общий контроллер листьев, чей update() принимает и параметры листьев — например, силуэты.
 */
export type LeavesFallHook = Omit<FallHook, "update"> & {
    update: (params: LeafParams) => void;
};
/**
 * Интерфейс хука сакуры: общий контроллер лепестков, чей update() принимает и параметры сакуры — например, силуэты.
 */
export type SakuraFallHook = Omit<FallHook, "update"> & {
    update: (params: SakuraParams) => void;
};
