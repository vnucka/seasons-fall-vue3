import type {DefineComponent} from 'vue';
import type {FallComponentProps} from './useFall.js';

/** Слой пуха: ничего не рендерит, пушинки рисуются на canvas поверх страницы. */
declare const FluffFall: DefineComponent<FallComponentProps, {}, {}>;

export default FluffFall;
