export {default as FluffFall} from './FluffFall.vue';
export {default as FluffFallTimedButton} from './FluffFallTimedButton.vue';
export {default as FluffFallToggleButton} from './FluffFallToggleButton.vue';
export {default as LeavesFall} from './LeavesFall.vue';
export {default as LeavesFallTimedButton} from './LeavesFallTimedButton.vue';
export {default as LeavesFallToggleButton} from './LeavesFallToggleButton.vue';
export {default as SnowFall} from './SnowFall.vue';
export {default as SnowFallTimedButton} from './SnowFallTimedButton.vue';
export {default as SnowFallToggleButton} from './SnowFallToggleButton.vue';
export {default as SakuraFall} from './SakuraFall.vue';
export {default as SakuraFallTimedButton} from './SakuraFallTimedButton.vue';
export {default as SakuraFallToggleButton} from './SakuraFallToggleButton.vue';
export {useFall, useFluffFall, useLeavesFall, useSakuraFall, useSnowFall} from './useFall.js';

/*
 * Типы для потребителей на TypeScript: JSDoc-типы модулей попадают в d.ts, здесь они переэкспортируются из «seasons-fall/vue».
 * Типы пропсов кнопок описаны в ручных d.ts рядом с компонентами.
 */

/** @typedef {import('./useFall.js').FallHook} FallHook */
/** @typedef {import('./useFall.js').UseFallParams} UseFallParams */
/** @typedef {import('./useFall.js').FallComponentProps} FallProps */
/** @typedef {import('./useFall.js').UseLeavesFallParams} UseLeavesFallParams */
/** @typedef {import('./useFall.js').LeavesFallComponentProps} LeavesFallProps */
/** @typedef {import('./useFall.js').UseSakuraFallParams} UseSakuraFallParams */
/** @typedef {import('./useFall.js').SakuraFallComponentProps} SakuraFallProps */
/** @typedef {import('./FluffFallToggleButton.vue.d.ts').FluffFallToggleButtonProps} FluffFallToggleButtonProps */
/** @typedef {import('./FluffFallTimedButton.vue.d.ts').FluffFallTimedButtonProps} FluffFallTimedButtonProps */
/** @typedef {import('./LeavesFallToggleButton.vue.d.ts').LeavesFallToggleButtonProps} LeavesFallToggleButtonProps */
/** @typedef {import('./LeavesFallTimedButton.vue.d.ts').LeavesFallTimedButtonProps} LeavesFallTimedButtonProps */
/** @typedef {import('./SnowFallToggleButton.vue.d.ts').SnowFallToggleButtonProps} SnowFallToggleButtonProps */
/** @typedef {import('./SnowFallTimedButton.vue.d.ts').SnowFallTimedButtonProps} SnowFallTimedButtonProps */
/** @typedef {import('./SakuraFallToggleButton.vue.d.ts').SakuraFallToggleButtonProps} SakuraFallToggleButtonProps */
/** @typedef {import('./SakuraFallTimedButton.vue.d.ts').SakuraFallTimedButtonProps} SakuraFallTimedButtonProps */
