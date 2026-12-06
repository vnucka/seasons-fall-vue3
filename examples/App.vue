<script setup>
/**
 * Страница-пример кнопок-клёнов и кнопок-пушинок: те же компоненты, что экспортирует seasons-fall-vue.
 * Состояние у кнопок общее на всё приложение: любая кнопка режима зажигает и гасит остальные кнопки того же режима.
 */
import {FluffFall, FluffFallTimedButton, FluffFallToggleButton, LeavesFall, LeavesFallTimedButton, LeavesFallToggleButton} from '../src/index.js';
</script>

<template>
	<header class="toolbar">
		<span class="toolbar__caption">Светлая шапка</span>
		<LeavesFallToggleButton label="Листья" />
		<LeavesFallTimedButton label="На 10 секунд" />
		<FluffFallToggleButton label="Пух" />
		<FluffFallTimedButton label="На 10 секунд" />
	</header>

	<header class="toolbar toolbar--dark">
		<span class="toolbar__caption">Тёмная шапка</span>
		<LeavesFallToggleButton />
		<LeavesFallTimedButton
			:duration-seconds="30"
			title="Листопад на полминуты"
		/>
		<LeavesFallToggleButton
			:size="56"
			label="Крупный лист"
		/>
		<FluffFallToggleButton />
		<FluffFallTimedButton
			:duration-seconds="60"
			title="Пух на минуту"
		/>
		<FluffFallToggleButton
			:size="56"
			label="Крупный пух"
		/>
	</header>

	<main class="content">
		<h1>Кнопки-клёны и кнопки-пушинки</h1>
		<p>
			Лист на кнопке — тот же контур, которым рисуются падающие клёны; пушинка — та же кисточка, что летит
			в слое пуха. Погасшая кнопка — цветом текста приложения (на светлой и тёмной шапке она подстраивается сама),
			горящая — залитый осенний лист или белая пушинка с подсветкой.
			Цифра в углу — длительность режима «на время»; пока идёт отсчёт, кнопка горит.
		</p>
		<p>
			Кнопка «на время» гаснет, как только отсчёт истёк, а уже запущенные частицы долетают.
			Постоянная кнопка прерывает отсчёт, кнопка «на время» выключает постоянный режим.
			Снег, листья и пух независимы — могут идти одновременно.
		</p>
	</main>

	<LeavesFall :settle="true" />
	<FluffFall :settle="true" />
</template>
