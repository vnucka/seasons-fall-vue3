<script setup>
/** Страница-пример кнопок: те же компоненты, что экспортирует seasons-fall-vue. */
import {FluffFall, FluffFallTimedButton, FluffFallToggleButton, LeavesFall, LeavesFallTimedButton, LeavesFallToggleButton, SakuraFall, SakuraFallTimedButton, SakuraFallToggleButton, SnowFall, SnowFallTimedButton, SnowFallToggleButton} from '../src/index.js';
</script>

<template>
	<header class="toolbar">
		<span class="toolbar__caption">Светлая шапка</span>
		<SnowFallToggleButton label="Снег" />
		<SnowFallTimedButton label="На 10 секунд" />
		<LeavesFallToggleButton label="Листья" />
		<LeavesFallTimedButton label="На 10 секунд" />
		<FluffFallToggleButton label="Пух" />
		<FluffFallTimedButton label="На 10 секунд" />
		<SakuraFallToggleButton label="Сакура" />
		<SakuraFallTimedButton label="На 10 секунд" />
	</header>

	<header class="toolbar toolbar--dark">
		<span class="toolbar__caption">Тёмная шапка</span>
		<SnowFallToggleButton />
		<SnowFallTimedButton
			:duration-seconds="30"
			title="Снегопад на полминуты"
		/>
		<SnowFallToggleButton
			:size="56"
			label="Крупная снежинка"
		/>
		<SnowFallToggleButton
			icon="/flake-picture.svg"
			label="Своя картинка"
		/>
		<SnowFallToggleButton
			class="star-button"
			title="Своя иконка"
		>
			<svg
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
			>
				<path d="M12 2v20M2 12h20M5 5l14 14M19 5L5 19" />
			</svg>
		</SnowFallToggleButton>
		<LeavesFallToggleButton />
		<LeavesFallTimedButton
			:duration-seconds="30"
			title="Листопад на полминуты"
		/>
		<LeavesFallToggleButton
			:size="56"
			label="Крупный лист"
		/>
		<LeavesFallToggleButton
			icon="/leaf-picture.svg"
			label="Своя картинка"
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
		<FluffFallToggleButton
			icon="/fluff-picture.svg"
			label="Своя картинка"
		/>
		<SakuraFallToggleButton />
		<SakuraFallTimedButton
			:duration-seconds="30"
			title="Сакура на полминуты"
		/>
		<SakuraFallToggleButton
			:size="56"
			label="Крупный лепесток"
		/>
		<SakuraFallToggleButton
			icon="/petal-picture.svg"
			label="Своя картинка"
		/>
	</header>

	<main class="content">
		<h1>Кнопки-снежинки, кнопки-клёны, кнопки-пушинки и кнопки-лепестки</h1>
		<p>
			Лист на кнопке — тот же контур, которым рисуются падающие клёны; пушинка — та же кисточка, что летит
			в слое пуха, лепесток — тот же контур, что кружится в слое сакуры, а снежинка — контурная, о шести лучах.
			Погасшая кнопка — непрозрачная, цветом текста
			приложения (на светлой и тёмной шапке она подстраивается сама): снежинка — контур, клён — контур,
			пушинка — волоски с контурным ядром. Под курсором контур заливается тем же цветом, горящая кнопка —
			залитая цветом вида, с мягкой подсветкой.
			Цифра в углу — длительность режима «на время»; пока идёт отсчёт, кнопка горит.
		</p>
		<p>
			Иконку любой кнопки можно заменить: проп icon — картинка по ссылке, слот — любая разметка
			(например, своя SVG-иконка), и слот приоритетнее. Картинка под курсором не меняется, а горит
			подсветкой, как исходная. Со слотом кнопка выходит совсем без стилей библиотеки — ни её класса,
			ни атрибута style: сброс и вид задаёт страница своим классом (star-button ниже), состояние — по aria-pressed.
		</p>
		<p>
			Кнопка «на время» гаснет, как только отсчёт истёк, а уже запущенные частицы долетают.
			Постоянная кнопка прерывает отсчёт, кнопка «на время» выключает постоянный режим.
			Снег, листья, пух и сакура независимы — могут идти одновременно.
		</p>
	</main>

	<SnowFall :settle="true" />
	<LeavesFall :settle="true" />
	<FluffFall :settle="true" />
	<SakuraFall :settle="true" />
</template>
