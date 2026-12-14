<script>
/**
 * Компонент ничего не рендерит: лепестки рисуются на canvas поверх страницы.
 */
export default {
	render: () => null,
};
</script>

<script setup>
import {sakuraFallKind} from 'seasons-fall';
import {sakuraFallProps} from './fallProps.js';
import {useFallComponent} from './useFall.js';

const props = defineProps(sakuraFallProps);

useFallComponent(sakuraFallKind, props);
</script>
