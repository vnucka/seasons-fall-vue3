<script>
/**
 * Компонент ничего не рендерит: пух рисуется на canvas поверх страницы.
 */
export default {
	render: () => null,
};
</script>

<script setup>
import {fluffFallKind} from 'seasons-fall';
import {fallProps} from './fallProps.js';
import {useFallComponent} from './useFall.js';

const props = defineProps(fallProps);

useFallComponent(fluffFallKind, props);
</script>
