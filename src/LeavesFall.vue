<script>
/**
 * Компонент ничего не рендерит: листья рисуются на canvas поверх страницы.
 */
export default {
	render: () => null,
};
</script>

<script setup>
import {leavesFallKind} from 'seasons-fall';
import {leavesFallProps} from './fallProps.js';
import {useFallComponent} from './useFall.js';

const props = defineProps(leavesFallProps);

useFallComponent(leavesFallKind, props);
</script>
