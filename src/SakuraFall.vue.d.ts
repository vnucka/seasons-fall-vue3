import type {DefineComponent} from 'vue';
import type {SakuraFallComponentProps} from './useFall.js';

/** Слой сакуры: ничего не рендерит, лепестки рисуются на canvas поверх страницы. */
declare const SakuraFall: DefineComponent<SakuraFallComponentProps, {}, {}>;

export default SakuraFall;
