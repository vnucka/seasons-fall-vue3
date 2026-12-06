import type {DefineComponent} from 'vue';
import type {FallComponentProps} from './useFall.js';

/** Слой снегопада: ничего не рендерит, снег рисуется на canvas поверх страницы. */
declare const SnowFall: DefineComponent<FallComponentProps, {}, {}>;

export default SnowFall;
