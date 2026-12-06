import type {DefineComponent} from 'vue';
import type {LeavesFallComponentProps} from './useFall.js';

/** Слой листопада: ничего не рендерит, листья рисуются на canvas поверх страницы. */
declare const LeavesFall: DefineComponent<LeavesFallComponentProps, {}, {}>;

export default LeavesFall;
