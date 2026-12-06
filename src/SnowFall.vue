<script>
/**
 * Компонент ничего не рендерит: снег рисуется на canvas поверх страницы.
 */
export default {
	render: () => null,
};
</script>

<script setup>
import {snowFallKind} from 'seasons-fall';
import {fallProps} from './fallProps.js';
import {useFallComponent} from './useFall.js';

const props = defineProps(fallProps);

useFallComponent(snowFallKind, props);
</script>
