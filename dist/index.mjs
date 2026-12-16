/*! seasons-fall-vue v1.7.0 - MIT License - Copyright (c) 2026 Александр Галюк - https://github.com/vnucka/seasons-fall-vue3 */

// src/FluffFall.vue
import { fluffFallKind as fluffFallKind2 } from "seasons-fall";

// src/fallProps.js
var fallProps = {
  /**
   * Запущен ли постоянный снегопад (листопад, пух) при монтировании — дефолтное состояние.
   * По умолчанию false. Если true — слой включает осадки при монтировании, а дальше постоянный режим
   * переключается только хуком (useSnowFall, useLeavesFall, useFluffFall — кнопкой). На режим «на N секунд» не влияет.
   */
  enabled: { type: Boolean, default: false },
  /**
   * Количество частиц (снежинок, листьев, пушинок). Если не задано — рассчитывается по площади экрана.
   * Явное значение ядро обрезает до 2000 (MAX_COUNT в seasons-fall) — от случайной перегрузки страницы.
   */
  count: { type: Number, default: void 0 },
  /** Минимальный размер частицы, px: диаметр снежинки, длина листа, размер пушинки. */
  minSize: { type: Number, default: void 0 },
  /** Максимальный размер частицы, px. */
  maxSize: { type: Number, default: void 0 },
  /** Минимальная скорость падения, px/с. */
  minSpeed: { type: Number, default: void 0 },
  /** Максимальная скорость падения, px/с. */
  maxSpeed: { type: Number, default: void 0 },
  /**
   * Множитель скорости падения: 1 — как задано minSpeed/maxSpeed, 2 — вдвое быстрее, 0.5 — вдвое медленнее.
   * По умолчанию 1.
   */
  speedMultiplier: { type: Number, default: void 0 },
  /**
   * Ветер, px/с. Число — постоянная сила: положительная — вправо, отрицательная — влево; дует порывами.
   * Объект {min, max} — «гуляющий» ветер: случайно то усиливается, то стихает и меняет направление, оставаясь в диапазоне.
   */
  wind: { type: [Number, Object], default: void 0 },
  /** Цвет частиц (любой CSS-цвет) либо палитра — тогда цвет каждой частицы выбирается из неё случайно. */
  color: { type: [String, Array], default: void 0 },
  /**
   * Прозрачность падающих частиц: 1 — непрозрачны, 0.5 — вполовину прозрачны. Множитель прозрачности каждой частицы,
   * поэтому игра «мелкая частица дальше — прозрачнее» сохраняется. Покров (settle) не затрагивается — у него своя
   * прозрачность в его настройках. По умолчанию 1.
   */
  opacity: { type: Number, default: void 0 },
  /** z-index слоя осадков. */
  zIndex: { type: Number, default: void 0 },
  /**
   * Плотность пикселей слоя: 1 — в CSS-пикселях (по умолчанию, самый дешёвый режим), 2 — Retina-чёткость.
   * Работает как предел: плотность не бывает выше экранной. Память под canvas растёт как квадрат плотности.
   */
  pixelRatio: { type: Number, default: void 0 },
  /**
   * Предел кадров в секунду: 60 по умолчанию, до 120 — плавнее на экранах 120 Гц; чем ниже, тем меньше нагрузка
   * на процессор. Траектории частиц не меняются.
   */
  fps: { type: Number, default: void 0 },
  /**
   * CSS-селекторы элементов, над которыми осадки не рисуются: один селектор либо массив. Области следуют за элементами
   * при скролле и ресайзе; ненайденные элементы и некорректные селекторы игнорируются. По умолчанию выключено.
   */
  exclude: { type: [String, Array], default: void 0 },
  /**
   * Оседают ли частицы внизу экрана: снег — «барханами», листья и пух — ковром. Покров растёт от долетевших частиц
   * и тает со временем, не вырастая выше ~48 px (для листьев и пуха ~24 px), поэтому не закрывает контент. По умолчанию false.
   * Объект — с настройками: максимальная толщина (maxHeight), скорость таяния (meltRate), стиль покрова — свой цвет (color)
   * и прозрачность (opacity), чтобы покров отличался от падающих частиц.
   */
  settle: { type: [Boolean, Object], default: false },
  /**
   * CSS-селекторы элементов, на которых оседают частицы («крыша»): один селектор либо массив. Сдвинется элемент —
   * крыша осыплется вниз. Работает вместе с settle и без него. По умолчанию выключено; подробно — в README ядра.
   */
  settleOn: { type: [String, Array], default: void 0 }
};
var leavesFallProps = {
  ...fallProps,
  /**
   * Силуэты листьев: 'oval' — округлый лист, 'maple' — клён, 'oak' — дуб с округлыми лопастями,
   * 'birch' — вытянутый лист с зубчатым краем. Каждый лист выбирает силуэт из списка случайно, поэтому
   * повторённый силуэт выпадает чаще. По умолчанию все четыре поровну.
   */
  shapes: { type: Array, default: void 0 }
};
var sakuraFallProps = {
  ...fallProps,
  /**
   * Силуэты лепестков: 'petal-1' … 'petal-8' — восемь форм лепестка сакуры. Каждый лепесток выбирает
   * силуэт из списка случайно, поэтому повторённый силуэт выпадает чаще. По умолчанию все восемь поровну.
   */
  shapes: { type: Array, default: void 0 }
};

// src/useFall.js
import { computed, effectScope, getCurrentInstance, onMounted, onUnmounted, ref, watch } from "vue";
import { createFall, createTimedFall, fluffFallKind, leavesFallKind, sakuraFallKind, skipUndefinedParams, snowFallKind } from "seasons-fall";
var DEFAULT_TIMED_DURATION_SECONDS = 10;
var hasDocument = () => {
  return "undefined" !== typeof document && "undefined" !== typeof window;
};
var createInertFall = () => {
  const noop = () => {
  };
  return {
    isActive: ref(false),
    isFinishing: ref(false),
    isEnabled: ref(false),
    isTimedRunning: ref(false),
    timedDurationSeconds: ref(DEFAULT_TIMED_DURATION_SECONDS),
    enable: noop,
    disable: noop,
    toggle: noop,
    startTimed: noop,
    stopTimed: noop,
    toggleTimed: noop,
    pause: noop,
    resume: noop,
    update: noop,
    stop: noop
  };
};
var createSharedFall = (kind) => {
  const scope = effectScope(true);
  const isActive = ref(false);
  const isFinishing = ref(false);
  const isEnabled = ref(false);
  const isTimedRunning = ref(false);
  const timedDurationSeconds = ref(DEFAULT_TIMED_DURATION_SECONDS);
  let params = {};
  let fall = null;
  const launch = () => {
    if (null === fall) {
      fall = createFall(kind, params, {
        onFinish: () => {
          isActive.value = false;
          isFinishing.value = false;
        }
      });
    }
    fall.start();
    isActive.value = fall.isActive();
    isFinishing.value = false;
  };
  const finish = () => {
    if (null === fall) {
      return;
    }
    fall.finish();
    isFinishing.value = fall.isActive();
  };
  const timer = createTimedFall({ start: launch, finish }, {
    onFinish: () => {
      isTimedRunning.value = false;
    }
  });
  const syncFall = () => {
    if (isTimedRunning.value) {
      timer.start(timedDurationSeconds.value);
      return;
    }
    timer.cancel();
    if (isEnabled.value) {
      launch();
      return;
    }
    if (isFinishing.value) {
      return;
    }
    finish();
  };
  scope.run(() => {
    watch([isEnabled, isTimedRunning], syncFall);
  });
  const enable = () => {
    isTimedRunning.value = false;
    isEnabled.value = true;
  };
  const disable = () => {
    isEnabled.value = false;
  };
  const toggle = () => {
    false === isEnabled.value ? enable() : disable();
  };
  const startTimed = (durationSeconds) => {
    if (void 0 !== durationSeconds) {
      timedDurationSeconds.value = durationSeconds;
    }
    if (isTimedRunning.value) {
      timer.start(timedDurationSeconds.value);
      return;
    }
    isEnabled.value = false;
    isTimedRunning.value = true;
  };
  const stopTimed = () => {
    isTimedRunning.value = false;
  };
  const toggleTimed = (durationSeconds) => {
    isTimedRunning.value ? stopTimed() : startTimed(durationSeconds);
  };
  const pause = () => {
    fall == null ? void 0 : fall.pause();
  };
  const resume = () => {
    fall == null ? void 0 : fall.resume();
  };
  const update = (newParams) => {
    params = { ...params, ...skipUndefinedParams(newParams) };
    fall == null ? void 0 : fall.update(newParams);
  };
  const stop = () => {
    timer.cancel();
    fall == null ? void 0 : fall.stop();
    fall = null;
    isActive.value = false;
    isFinishing.value = false;
    isEnabled.value = false;
    isTimedRunning.value = false;
  };
  return {
    isActive,
    isFinishing,
    isEnabled,
    isTimedRunning,
    timedDurationSeconds,
    enable,
    disable,
    toggle,
    startTimed,
    stopTimed,
    toggleTimed,
    pause,
    resume,
    update,
    stop
  };
};
var shared = /* @__PURE__ */ new Map();
var getSharedFall = (kind) => {
  const existing = shared.get(kind.id);
  if (void 0 !== existing) {
    return existing;
  }
  const created = createSharedFall(kind);
  shared.set(kind.id, created);
  return created;
};
var pickFallParams = (props) => {
  const entries = Object.entries(props).filter(([key]) => "enabled" !== key);
  return Object.fromEntries(entries);
};
var useFall = (kind, params = {}) => {
  if (false === hasDocument()) {
    return createInertFall();
  }
  const { autoStart = false, ...fallParams } = params;
  const fall = getSharedFall(kind);
  if (0 < Object.keys(fallParams).length) {
    fall.update(skipUndefinedParams(fallParams));
  }
  if (null !== getCurrentInstance()) {
    if (autoStart) {
      onMounted(() => {
        fall.enable();
      });
    }
    onUnmounted(() => {
      if (autoStart) {
        fall.stop();
      }
    });
  } else if (autoStart) {
    fall.enable();
  }
  return fall;
};
var useSnowFall = (params = {}) => {
  return useFall(snowFallKind, params);
};
var useLeavesFall = (params = {}) => {
  return useFall(leavesFallKind, params);
};
var useFluffFall = (params = {}) => {
  return useFall(fluffFallKind, params);
};
var useSakuraFall = (params = {}) => {
  return useFall(sakuraFallKind, params);
};
var useFallComponent = (kind, props) => {
  if (false === hasDocument()) {
    return;
  }
  const fall = useFall(kind);
  const fallParams = computed(() => pickFallParams(props));
  onMounted(() => {
    if (props.enabled) {
      fall.enable();
    }
  });
  onUnmounted(() => {
    fall.stop();
  });
  watch(fallParams, (params) => {
    fall.update(params);
  }, { immediate: true });
};

// src/FluffFall.vue
var __default__ = {
  render: () => null
};
var __script = Object.assign(__default__, {
  __name: "FluffFall",
  props: fallProps,
  setup(__props) {
    const props = __props;
    useFallComponent(fluffFallKind2, props);
    return { props };
  }
});
var FluffFall_default = __script;

// src/FluffFallTimedButton.vue
import { unref as _unref2, renderSlot as _renderSlot2, withCtx as _withCtx, openBlock as _openBlock2, createBlock as _createBlock } from "vue";
import { computed as computed2 } from "vue";

// src/style.js
var injected = /* @__PURE__ */ new Set();
var injectStyle = (id, css) => {
  if ("undefined" === typeof document || injected.has(id)) {
    return;
  }
  injected.add(id);
  const node = document.createElement("style");
  node.setAttribute("data-seasons-fall-style", id);
  node.textContent = css;
  document.head.appendChild(node);
};

// src/FluffButton.vue
import { unref as _unref, createCommentVNode as _createCommentVNode, renderSlot as _renderSlot, normalizeClass as _normalizeClass, openBlock as _openBlock, createElementBlock as _createElementBlock, createElementVNode as _createElementVNode, Fragment as _Fragment, toDisplayString as _toDisplayString, normalizeStyle as _normalizeStyle } from "vue";
import { getFluffShape } from "seasons-fall";

// src/slot.js
import { Comment, Fragment, useSlots } from "vue";
var isContent = (vnode) => {
  if (Comment === vnode.type) {
    return false;
  }
  if (Fragment === vnode.type) {
    const children = (
      /** @type {import('vue').VNode[]} */
      vnode.children
    );
    return Array.isArray(children) && children.some(isContent);
  }
  return true;
};
var useSlotContent = (name) => {
  const slots = useSlots();
  return () => {
    var _a, _b;
    return ((_b = (_a = slots[name]) == null ? void 0 : _a.call(slots)) != null ? _b : []).some(isContent);
  };
};

// src/FluffButton.vue
injectStyle("sf-fluff-button", "\n.sf-fluff-button__button {\n	display: inline-flex;\n	flex-direction: column;\n	gap: 2px;\n	align-items: center;\n	padding: 6px;\n	border: 0;\n	background: none;\n	color: inherit;\n	font: inherit;\n	cursor: pointer;\n}\n\n.sf-fluff-button__icon {\n	position: relative;\n	display: block;\n	line-height: 0;\n}\n\n.sf-fluff-button__fluff {\n	display: block;\n	width: 100%;\n	height: 100%;\n	transition: filter 0.2s ease-out;\n}\n\n/* Погасшая кнопка — пушинка цветом текста приложения: волоски залиты, ядро — контур, семечко — цветом семечка в любом состоянии */\n.sf-fluff-button__hairs {\n	fill: currentColor;\n	transition: fill 0.2s ease-out;\n}\n\n.sf-fluff-button__core {\n	fill: none;\n	stroke: currentColor;\n	stroke-width: 0.03;\n	transition: fill 0.2s ease-out, stroke 0.2s ease-out;\n}\n\n.sf-fluff-button__seed {\n	fill: var(--seasons-fall-fluff-seed-color, #6e553c);\n}\n\n/* Своя картинка: под курсором не меняется, горит подсветкой, как пушинка */\n.sf-fluff-button__image {\n	display: block;\n	width: 100%;\n	height: 100%;\n	object-fit: contain;\n	transition: filter 0.2s ease-out;\n}\n\n/* Погасшая кнопка под курсором — ядро заливается цветом текста */\n.sf-fluff-button__button:not(.sf-fluff-button__isActive):hover .sf-fluff-button__core {\n	fill: currentColor;\n}\n\n/* Горящая кнопка — белая пушинка с подсветкой */\n.sf-fluff-button__isActive .sf-fluff-button__fluff {\n	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));\n}\n\n.sf-fluff-button__isActive .sf-fluff-button__image {\n	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));\n}\n\n.sf-fluff-button__isActive .sf-fluff-button__hairs,\n.sf-fluff-button__isActive .sf-fluff-button__core {\n	fill: var(--seasons-fall-fluff-color, #ffffff);\n}\n\n.sf-fluff-button__isActive .sf-fluff-button__core {\n	stroke: var(--seasons-fall-fluff-color, #ffffff);\n}\n\n.sf-fluff-button__badge {\n	position: absolute;\n	top: -4px;\n	right: -8px;\n	min-width: 16px;\n	padding: 0 4px;\n	border-radius: 8px;\n	background: var(--seasons-fall-fluff-badge-background, #c9552b);\n	color: #ffffff;\n	font-size: 10px;\n	font-weight: 700;\n	line-height: 1.6;\n	text-align: center;\n}\n\n.sf-fluff-button__label {\n	font-size: 12px;\n	line-height: 1.4;\n}\n\n.sf-fluff-button__button:focus-visible {\n	border-radius: 8px;\n	outline: 2px solid var(--seasons-fall-fluff-color, #ffffff);\n	outline-offset: 2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n	.sf-fluff-button__fluff,\n	.sf-fluff-button__image,\n	.sf-fluff-button__hairs,\n	.sf-fluff-button__core {\n		transition: none;\n	}\n}\n");
var _hoisted_1 = ["title", "aria-label", "aria-pressed"];
var _hoisted_2 = ["src"];
var _hoisted_3 = { transform: "translate(0 -0.1)" };
var _hoisted_4 = ["cx", "cy", "r"];
var _hoisted_5 = ["d"];
var _hoisted_6 = ["cx", "cy", "rx", "ry"];
var __script2 = {
  __name: "FluffButton",
  props: {
    /** Горит ли кнопка: режим пуха идёт. */
    isActive: { type: Boolean, default: false },
    /** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Цифра в углу пушинки — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
    badge: { type: [Number, String], default: void 0 },
    /** Подпись под пушинкой; без неё кнопка — только пушинка. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, required: true },
    /** Размер пушинки, px; по умолчанию 40. Со слотом не используется. */
    size: { type: Number, default: 40 }
  },
  emits: ["click"],
  setup(__props) {
    const hasCustomIcon = useSlotContent("default");
    const fluff = getFluffShape("tuft", 1);
    return (_ctx, _cache) => {
      return _openBlock(), _createElementBlock("button", {
        class: _normalizeClass(_unref(hasCustomIcon)() ? void 0 : [_ctx.$style.button, { [_ctx.$style.isActive]: __props.isActive }]),
        type: "button",
        title: __props.title,
        "aria-label": __props.title,
        "aria-pressed": __props.isActive ? "true" : "false",
        onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("click"))
      }, [
        _createCommentVNode(" Слот - кнопка без стилей библиотеки: вид задаёт проект, состояние читает по aria-pressed "),
        _unref(hasCustomIcon)() ? _renderSlot(_ctx.$slots, "default", {}, void 0, void 0, 0) : (_openBlock(), _createElementBlock(
          _Fragment,
          { key: 1 },
          [
            _createElementVNode(
              "span",
              {
                class: _normalizeClass(_ctx.$style.icon),
                style: _normalizeStyle({ width: __props.size + "px", height: __props.size + "px" })
              },
              [
                _createCommentVNode(" Своя картинка по ссылке "),
                void 0 !== __props.icon ? (_openBlock(), _createElementBlock("img", {
                  key: 0,
                  class: _normalizeClass(_ctx.$style.image),
                  src: __props.icon,
                  alt: ""
                }, null, 10, _hoisted_2)) : (_openBlock(), _createElementBlock(
                  _Fragment,
                  { key: 1 },
                  [
                    _createCommentVNode(" Пушинка по умолчанию "),
                    (_openBlock(), _createElementBlock(
                      "svg",
                      {
                        class: _normalizeClass(_ctx.$style.fluff),
                        viewBox: "-0.55 -0.55 1.1 1.1",
                        "aria-hidden": "true",
                        focusable: "false"
                      },
                      [
                        _createCommentVNode(" Кисточка сидит в нижней половине своего квадрата: семечко внизу, веер вверх — сдвигаем к центру иконки "),
                        _createElementVNode("g", _hoisted_3, [
                          _createElementVNode("circle", {
                            class: _normalizeClass(_ctx.$style.core),
                            cx: _unref(fluff).core.x,
                            cy: _unref(fluff).core.y,
                            r: _unref(fluff).core.radius
                          }, null, 10, _hoisted_4),
                          _createElementVNode("path", {
                            class: _normalizeClass(_ctx.$style.hairs),
                            d: _unref(fluff).path
                          }, null, 10, _hoisted_5),
                          _unref(fluff).seed ? (_openBlock(), _createElementBlock("ellipse", {
                            key: 0,
                            class: _normalizeClass(_ctx.$style.seed),
                            cx: _unref(fluff).seed.x,
                            cy: _unref(fluff).seed.y,
                            rx: _unref(fluff).seed.radiusX,
                            ry: _unref(fluff).seed.radiusY
                          }, null, 10, _hoisted_6)) : _createCommentVNode("v-if", true)
                        ])
                      ],
                      2
                      /* CLASS */
                    ))
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )),
                void 0 !== __props.badge ? (_openBlock(), _createElementBlock(
                  "span",
                  {
                    key: 2,
                    class: _normalizeClass(_ctx.$style.badge)
                  },
                  _toDisplayString(__props.badge),
                  3
                  /* TEXT, CLASS */
                )) : _createCommentVNode("v-if", true)
              ],
              6
              /* CLASS, STYLE */
            ),
            __props.label ? (_openBlock(), _createElementBlock(
              "span",
              {
                key: 0,
                class: _normalizeClass(_ctx.$style.label)
              },
              _toDisplayString(__props.label),
              3
              /* TEXT, CLASS */
            )) : _createCommentVNode("v-if", true)
          ],
          64
          /* STABLE_FRAGMENT */
        ))
      ], 10, _hoisted_1);
    };
  }
};
var __style = { "button": "sf-fluff-button__button", "icon": "sf-fluff-button__icon", "fluff": "sf-fluff-button__fluff", "hairs": "sf-fluff-button__hairs", "core": "sf-fluff-button__core", "seed": "sf-fluff-button__seed", "image": "sf-fluff-button__image", "isActive": "sf-fluff-button__isActive", "badge": "sf-fluff-button__badge", "label": "sf-fluff-button__label" };
__script2.__cssModules = { $style: __style };
var FluffButton_default = __script2;

// src/FluffFallTimedButton.vue
var __script3 = {
  __name: "FluffFallTimedButton",
  props: {
    /** Длительность пуха, с. По умолчанию — длительность хука (10). */
    durationSeconds: { type: Number, default: void 0 },
    /** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под пушинкой; без неё кнопка — только пушинка с цифрой длительности в углу. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. По умолчанию — «Пух на N секунд». */
    title: { type: String, default: void 0 },
    /** Размер пушинки, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const props = __props;
    const { isTimedRunning, timedDurationSeconds, toggleTimed } = useFluffFall();
    const seconds = computed2(() => {
      var _a;
      return (_a = props.durationSeconds) != null ? _a : timedDurationSeconds.value;
    });
    const declineSeconds = (count) => {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (11 <= mod100 && 14 >= mod100) {
        return "секунд";
      }
      if (1 === mod10) {
        return "секунду";
      }
      return 2 <= mod10 && 4 >= mod10 ? "секунды" : "секунд";
    };
    const buttonTitle = computed2(() => {
      var _a;
      return (_a = props.title) != null ? _a : `Пух на ${seconds.value} ${declineSeconds(seconds.value)}`;
    });
    return (_ctx, _cache) => {
      return _openBlock2(), _createBlock(FluffButton_default, {
        "is-active": _unref2(isTimedRunning),
        icon: __props.icon,
        badge: seconds.value,
        label: __props.label,
        title: buttonTitle.value,
        size: __props.size,
        onClick: _cache[0] || (_cache[0] = ($event) => _unref2(toggleTimed)(seconds.value))
      }, {
        default: _withCtx(() => [
          _renderSlot2(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "badge", "label", "title", "size"]);
    };
  }
};
var FluffFallTimedButton_default = __script3;

// src/FluffFallToggleButton.vue
import { unref as _unref3, renderSlot as _renderSlot3, withCtx as _withCtx2, openBlock as _openBlock3, createBlock as _createBlock2 } from "vue";
var __script4 = {
  __name: "FluffFallToggleButton",
  props: {
    /** Ссылка на картинку-иконку: заменяет пушинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под пушинкой; без неё кнопка — только пушинка. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, default: "Пух" },
    /** Размер пушинки, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const { isEnabled, toggle } = useFluffFall();
    return (_ctx, _cache) => {
      return _openBlock3(), _createBlock2(FluffButton_default, {
        "is-active": _unref3(isEnabled),
        icon: __props.icon,
        label: __props.label,
        title: __props.title,
        size: __props.size,
        onClick: _unref3(toggle)
      }, {
        default: _withCtx2(() => [
          _renderSlot3(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "label", "title", "size", "onClick"]);
    };
  }
};
var FluffFallToggleButton_default = __script4;

// src/LeavesFall.vue
import { leavesFallKind as leavesFallKind2 } from "seasons-fall";
var __default__2 = {
  render: () => null
};
var __script5 = Object.assign(__default__2, {
  __name: "LeavesFall",
  props: leavesFallProps,
  setup(__props) {
    const props = __props;
    useFallComponent(leavesFallKind2, props);
    return { props };
  }
});
var LeavesFall_default = __script5;

// src/LeavesFallTimedButton.vue
import { unref as _unref5, renderSlot as _renderSlot5, withCtx as _withCtx3, openBlock as _openBlock5, createBlock as _createBlock3 } from "vue";
import { computed as computed3 } from "vue";

// src/LeafButton.vue
import { unref as _unref4, createCommentVNode as _createCommentVNode2, renderSlot as _renderSlot4, normalizeClass as _normalizeClass2, openBlock as _openBlock4, createElementBlock as _createElementBlock2, createElementVNode as _createElementVNode2, Fragment as _Fragment2, toDisplayString as _toDisplayString2, normalizeStyle as _normalizeStyle2 } from "vue";
import { getLeafShapePath } from "seasons-fall";
injectStyle("sf-leaf-button", "\n.sf-leaf-button__button {\n	display: inline-flex;\n	flex-direction: column;\n	gap: 2px;\n	align-items: center;\n	padding: 6px;\n	border: 0;\n	background: none;\n	color: inherit;\n	font: inherit;\n	cursor: pointer;\n}\n\n.sf-leaf-button__icon {\n	position: relative;\n	display: block;\n	line-height: 0;\n}\n\n/* Погасшая кнопка — контур клёна цветом текста приложения */\n.sf-leaf-button__leaf {\n	display: block;\n	width: 100%;\n	height: 100%;\n	fill: none;\n	stroke: currentColor;\n	stroke-width: 0.04;\n	stroke-linejoin: round;\n	transition: fill 0.2s ease-out, filter 0.2s ease-out;\n}\n\n/* Своя картинка: под курсором не меняется, горит подсветкой, как лист */\n.sf-leaf-button__image {\n	display: block;\n	width: 100%;\n	height: 100%;\n	object-fit: contain;\n	transition: filter 0.2s ease-out;\n}\n\n/* Погасшая кнопка под курсором — лист заливается цветом текста */\n.sf-leaf-button__button:not(.sf-leaf-button__isActive):hover .sf-leaf-button__leaf {\n	fill: currentColor;\n}\n\n/* Горящая кнопка — залитый осенний лист с подсветкой */\n.sf-leaf-button__isActive .sf-leaf-button__leaf {\n	fill: var(--seasons-fall-leaf-color, #e8a33d);\n	stroke: none;\n	filter: drop-shadow(0 0 6px rgba(232, 163, 61, 0.6));\n}\n\n.sf-leaf-button__isActive .sf-leaf-button__image {\n	filter: drop-shadow(0 0 6px rgba(232, 163, 61, 0.6));\n}\n\n.sf-leaf-button__badge {\n	position: absolute;\n	top: -4px;\n	right: -8px;\n	min-width: 16px;\n	padding: 0 4px;\n	border-radius: 8px;\n	background: var(--seasons-fall-leaf-badge-background, #c9552b);\n	color: #ffffff;\n	font-size: 10px;\n	font-weight: 700;\n	line-height: 1.6;\n	text-align: center;\n}\n\n.sf-leaf-button__label {\n	font-size: 12px;\n	line-height: 1.4;\n}\n\n.sf-leaf-button__button:focus-visible {\n	border-radius: 8px;\n	outline: 2px solid var(--seasons-fall-leaf-color, #e8a33d);\n	outline-offset: 2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n	.sf-leaf-button__leaf,\n	.sf-leaf-button__image {\n		transition: none;\n	}\n}\n");
var _hoisted_12 = ["title", "aria-label", "aria-pressed"];
var _hoisted_22 = ["src"];
var _hoisted_32 = ["d"];
var __script6 = {
  __name: "LeafButton",
  props: {
    /** Горит ли кнопка: режим листопада идёт. */
    isActive: { type: Boolean, default: false },
    /** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Цифра в углу листа — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
    badge: { type: [Number, String], default: void 0 },
    /** Подпись под листом; без неё кнопка — только лист. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, required: true },
    /** Размер листа, px; по умолчанию 40. Со слотом не используется. */
    size: { type: Number, default: 40 }
  },
  emits: ["click"],
  setup(__props) {
    const hasCustomIcon = useSlotContent("default");
    const leafPath = getLeafShapePath("maple");
    return (_ctx, _cache) => {
      return _openBlock4(), _createElementBlock2("button", {
        class: _normalizeClass2(_unref4(hasCustomIcon)() ? void 0 : [_ctx.$style.button, { [_ctx.$style.isActive]: __props.isActive }]),
        type: "button",
        title: __props.title,
        "aria-label": __props.title,
        "aria-pressed": __props.isActive ? "true" : "false",
        onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("click"))
      }, [
        _createCommentVNode2(" Слот - кнопка без стилей библиотеки: вид задаёт проект, состояние читает по aria-pressed "),
        _unref4(hasCustomIcon)() ? _renderSlot4(_ctx.$slots, "default", {}, void 0, void 0, 0) : (_openBlock4(), _createElementBlock2(
          _Fragment2,
          { key: 1 },
          [
            _createElementVNode2(
              "span",
              {
                class: _normalizeClass2(_ctx.$style.icon),
                style: _normalizeStyle2({ width: __props.size + "px", height: __props.size + "px" })
              },
              [
                _createCommentVNode2(" Своя картинка по ссылке "),
                void 0 !== __props.icon ? (_openBlock4(), _createElementBlock2("img", {
                  key: 0,
                  class: _normalizeClass2(_ctx.$style.image),
                  src: __props.icon,
                  alt: ""
                }, null, 10, _hoisted_22)) : (_openBlock4(), _createElementBlock2(
                  _Fragment2,
                  { key: 1 },
                  [
                    _createCommentVNode2(" Контурный клён по умолчанию "),
                    (_openBlock4(), _createElementBlock2(
                      "svg",
                      {
                        class: _normalizeClass2(_ctx.$style.leaf),
                        viewBox: "-0.55 -0.55 1.1 1.1",
                        "aria-hidden": "true",
                        focusable: "false"
                      },
                      [
                        _createElementVNode2("path", { d: _unref4(leafPath) }, null, 8, _hoisted_32)
                      ],
                      2
                      /* CLASS */
                    ))
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )),
                void 0 !== __props.badge ? (_openBlock4(), _createElementBlock2(
                  "span",
                  {
                    key: 2,
                    class: _normalizeClass2(_ctx.$style.badge)
                  },
                  _toDisplayString2(__props.badge),
                  3
                  /* TEXT, CLASS */
                )) : _createCommentVNode2("v-if", true)
              ],
              6
              /* CLASS, STYLE */
            ),
            __props.label ? (_openBlock4(), _createElementBlock2(
              "span",
              {
                key: 0,
                class: _normalizeClass2(_ctx.$style.label)
              },
              _toDisplayString2(__props.label),
              3
              /* TEXT, CLASS */
            )) : _createCommentVNode2("v-if", true)
          ],
          64
          /* STABLE_FRAGMENT */
        ))
      ], 10, _hoisted_12);
    };
  }
};
var __style2 = { "button": "sf-leaf-button__button", "icon": "sf-leaf-button__icon", "leaf": "sf-leaf-button__leaf", "image": "sf-leaf-button__image", "isActive": "sf-leaf-button__isActive", "badge": "sf-leaf-button__badge", "label": "sf-leaf-button__label" };
__script6.__cssModules = { $style: __style2 };
var LeafButton_default = __script6;

// src/LeavesFallTimedButton.vue
var __script7 = {
  __name: "LeavesFallTimedButton",
  props: {
    /** Длительность листопада, с. По умолчанию — длительность хука (10). */
    durationSeconds: { type: Number, default: void 0 },
    /** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под листом; без неё кнопка — только лист с цифрой длительности в углу. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. По умолчанию — «Листья на N секунд». */
    title: { type: String, default: void 0 },
    /** Размер листа, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const props = __props;
    const { isTimedRunning, timedDurationSeconds, toggleTimed } = useLeavesFall();
    const seconds = computed3(() => {
      var _a;
      return (_a = props.durationSeconds) != null ? _a : timedDurationSeconds.value;
    });
    const declineSeconds = (count) => {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (11 <= mod100 && 14 >= mod100) {
        return "секунд";
      }
      if (1 === mod10) {
        return "секунду";
      }
      return 2 <= mod10 && 4 >= mod10 ? "секунды" : "секунд";
    };
    const buttonTitle = computed3(() => {
      var _a;
      return (_a = props.title) != null ? _a : `Листья на ${seconds.value} ${declineSeconds(seconds.value)}`;
    });
    return (_ctx, _cache) => {
      return _openBlock5(), _createBlock3(LeafButton_default, {
        "is-active": _unref5(isTimedRunning),
        icon: __props.icon,
        badge: seconds.value,
        label: __props.label,
        title: buttonTitle.value,
        size: __props.size,
        onClick: _cache[0] || (_cache[0] = ($event) => _unref5(toggleTimed)(seconds.value))
      }, {
        default: _withCtx3(() => [
          _renderSlot5(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "badge", "label", "title", "size"]);
    };
  }
};
var LeavesFallTimedButton_default = __script7;

// src/LeavesFallToggleButton.vue
import { unref as _unref6, renderSlot as _renderSlot6, withCtx as _withCtx4, openBlock as _openBlock6, createBlock as _createBlock4 } from "vue";
var __script8 = {
  __name: "LeavesFallToggleButton",
  props: {
    /** Ссылка на картинку-иконку: заменяет лист. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под листом; без неё кнопка — только лист. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, default: "Листья" },
    /** Размер листа, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const { isEnabled, toggle } = useLeavesFall();
    return (_ctx, _cache) => {
      return _openBlock6(), _createBlock4(LeafButton_default, {
        "is-active": _unref6(isEnabled),
        icon: __props.icon,
        label: __props.label,
        title: __props.title,
        size: __props.size,
        onClick: _unref6(toggle)
      }, {
        default: _withCtx4(() => [
          _renderSlot6(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "label", "title", "size", "onClick"]);
    };
  }
};
var LeavesFallToggleButton_default = __script8;

// src/SnowFall.vue
import { snowFallKind as snowFallKind2 } from "seasons-fall";
var __default__3 = {
  render: () => null
};
var __script9 = Object.assign(__default__3, {
  __name: "SnowFall",
  props: fallProps,
  setup(__props) {
    const props = __props;
    useFallComponent(snowFallKind2, props);
    return { props };
  }
});
var SnowFall_default = __script9;

// src/SnowFallTimedButton.vue
import { unref as _unref8, renderSlot as _renderSlot8, withCtx as _withCtx5, openBlock as _openBlock8, createBlock as _createBlock5 } from "vue";
import { computed as computed4 } from "vue";

// src/SnowButton.vue
import { unref as _unref7, createCommentVNode as _createCommentVNode3, renderSlot as _renderSlot7, normalizeClass as _normalizeClass3, openBlock as _openBlock7, createElementBlock as _createElementBlock3, createElementVNode as _createElementVNode3, Fragment as _Fragment3, toDisplayString as _toDisplayString3, normalizeStyle as _normalizeStyle3 } from "vue";
injectStyle("sf-snow-button", "\n.sf-snow-button__button {\n	display: inline-flex;\n	flex-direction: column;\n	gap: 2px;\n	align-items: center;\n	padding: 6px;\n	border: 0;\n	background: none;\n	color: inherit;\n	font: inherit;\n	cursor: pointer;\n}\n\n.sf-snow-button__icon {\n	position: relative;\n	display: block;\n	line-height: 0;\n}\n\n.sf-snow-button__flake {\n	display: block;\n	width: 100%;\n	height: 100%;\n	transition: filter 0.2s ease-out;\n}\n\n/* Погасшая кнопка — снежинка цветом текста приложения; обводка нулевой ширины, под курсором утолщается */\n.sf-snow-button__flake path {\n	fill: currentColor;\n	stroke: currentColor;\n	stroke-width: 0;\n	stroke-linejoin: round;\n	transition: fill 0.2s ease-out, stroke 0.2s ease-out, stroke-width 0.2s ease-out;\n}\n\n/* Погасшая кнопка под курсором — контур снежинки утолщается */\n.sf-snow-button__button:not(.sf-snow-button__isActive):hover .sf-snow-button__flake path {\n	stroke-width: 1;\n}\n\n/* Своя картинка: под курсором не меняется, горит подсветкой, как снежинка */\n.sf-snow-button__image {\n	display: block;\n	width: 100%;\n	height: 100%;\n	object-fit: contain;\n	transition: filter 0.2s ease-out;\n}\n\n/* Горящая кнопка — белая снежинка с подсветкой */\n.sf-snow-button__isActive .sf-snow-button__flake {\n	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));\n}\n\n.sf-snow-button__isActive .sf-snow-button__flake path {\n	fill: var(--seasons-fall-snow-color, #ffffff);\n	stroke: var(--seasons-fall-snow-color, #ffffff);\n	stroke-width: 0;\n}\n\n.sf-snow-button__isActive .sf-snow-button__image {\n	filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35)) drop-shadow(0 0 6px rgba(255, 255, 255, 0.6));\n}\n\n.sf-snow-button__badge {\n	position: absolute;\n	top: -4px;\n	right: -8px;\n	min-width: 16px;\n	padding: 0 4px;\n	border-radius: 8px;\n	background: var(--seasons-fall-snow-badge-background, #c9552b);\n	color: #ffffff;\n	font-size: 10px;\n	font-weight: 700;\n	line-height: 1.6;\n	text-align: center;\n}\n\n.sf-snow-button__label {\n	font-size: 12px;\n	line-height: 1.4;\n}\n\n.sf-snow-button__button:focus-visible {\n	border-radius: 8px;\n	outline: 2px solid var(--seasons-fall-snow-color, #ffffff);\n	outline-offset: 2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n	.sf-snow-button__flake,\n	.sf-snow-button__flake path,\n	.sf-snow-button__image {\n		transition: none;\n	}\n}\n");
var _hoisted_13 = ["title", "aria-label", "aria-pressed"];
var _hoisted_23 = ["src"];
var __script10 = {
  __name: "SnowButton",
  props: {
    /** Горит ли кнопка: режим снегопада идёт. */
    isActive: { type: Boolean, default: false },
    /** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Цифра в углу снежинки — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
    badge: { type: [Number, String], default: void 0 },
    /** Подпись под снежинкой; без неё кнопка — только снежинка. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, required: true },
    /** Размер снежинки, px; по умолчанию 40. Со слотом не используется. */
    size: { type: Number, default: 40 }
  },
  emits: ["click"],
  setup(__props) {
    const hasCustomIcon = useSlotContent("default");
    return (_ctx, _cache) => {
      return _openBlock7(), _createElementBlock3("button", {
        class: _normalizeClass3(_unref7(hasCustomIcon)() ? void 0 : [_ctx.$style.button, { [_ctx.$style.isActive]: __props.isActive }]),
        type: "button",
        title: __props.title,
        "aria-label": __props.title,
        "aria-pressed": __props.isActive ? "true" : "false",
        onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("click"))
      }, [
        _createCommentVNode3(" Слот - кнопка без стилей библиотеки: вид задаёт проект, состояние читает по aria-pressed "),
        _unref7(hasCustomIcon)() ? _renderSlot7(_ctx.$slots, "default", {}, void 0, void 0, 0) : (_openBlock7(), _createElementBlock3(
          _Fragment3,
          { key: 1 },
          [
            _createElementVNode3(
              "span",
              {
                class: _normalizeClass3(_ctx.$style.icon),
                style: _normalizeStyle3({ width: __props.size + "px", height: __props.size + "px" })
              },
              [
                _createCommentVNode3(" Своя картинка по ссылке "),
                void 0 !== __props.icon ? (_openBlock7(), _createElementBlock3("img", {
                  key: 0,
                  class: _normalizeClass3(_ctx.$style.image),
                  src: __props.icon,
                  alt: ""
                }, null, 10, _hoisted_23)) : (_openBlock7(), _createElementBlock3(
                  _Fragment3,
                  { key: 1 },
                  [
                    _createCommentVNode3(" Контурная снежинка по умолчанию "),
                    (_openBlock7(), _createElementBlock3(
                      "svg",
                      {
                        class: _normalizeClass3(_ctx.$style.flake),
                        viewBox: "0 0 24 24",
                        "aria-hidden": "true",
                        focusable: "false"
                      },
                      [..._cache[1] || (_cache[1] = [
                        _createElementVNode3(
                          "path",
                          {
                            fill: "currentColor",
                            "fill-rule": "evenodd",
                            "clip-rule": "evenodd",
                            d: "M12 2.25C12.4142 2.25 12.75 2.58579 12.75 3V4.48438L13.5478 3.88184C13.8782 3.63217 14.3488 3.698 14.5986 4.02832C14.8479 4.35867 14.7823 4.82942 14.4521 5.0791L12.75 6.36523V8.6875L14.4892 9.69336L16.4912 8.53711L16.7558 6.40723C16.807 5.99642 17.1818 5.70491 17.5927 5.75586C18.0035 5.80708 18.296 6.1819 18.2451 6.59277L18.1191 7.59766L19.415 6.85059C19.7737 6.64363 20.2323 6.76643 20.4394 7.125C20.6464 7.48365 20.5236 7.94228 20.165 8.14941L18.872 8.89551L19.8027 9.28906C20.1836 9.45045 20.3619 9.89026 20.2011 10.2715C20.04 10.6529 19.6002 10.8317 19.2187 10.6709L17.2431 9.83594L15.2402 10.9932V13.0068L17.2421 14.1631L19.2187 13.3291C19.6 13.1684 20.0399 13.3464 20.2011 13.7275C20.3622 14.1087 20.1835 14.5484 19.8027 14.71L18.8711 15.1025L20.165 15.8506C20.5234 16.0578 20.6463 16.5164 20.4394 16.875C20.2323 17.2334 19.7736 17.3571 19.415 17.1504L18.1191 16.4014L18.2451 17.4072C18.296 17.8181 18.0035 18.1929 17.5927 18.2441C17.1817 18.2951 16.8068 18.0029 16.7558 17.5918L16.4912 15.4619L14.4902 14.3057L12.75 15.3125V17.6338L14.4521 18.9219C14.7823 19.1717 14.8483 19.6423 14.5986 19.9727C14.3488 20.3029 13.8782 20.3679 13.5478 20.1182L12.75 19.5146V21C12.7499 21.4142 12.4141 21.75 12 21.75C11.5858 21.75 11.25 21.4141 11.25 21V19.5029L10.4443 20.1172C10.1146 20.3678 9.64419 20.3032 9.39352 19.9736C9.14293 19.6439 9.20646 19.1735 9.53609 18.9229L11.25 17.6201V15.3125L9.50875 14.3057L7.49801 15.4668L7.23434 17.5918C7.18338 18.0026 6.80919 18.2947 6.3984 18.2441C5.98733 18.1932 5.69508 17.8183 5.74606 17.4072L5.8691 16.4072L4.58492 17.1504C4.22637 17.3571 3.76762 17.2333 3.56051 16.875C3.35367 16.5164 3.47646 16.0577 3.83492 15.8506L5.12399 15.1055L4.18844 14.71C3.80707 14.5487 3.62886 14.109 3.79 13.7275C3.95147 13.3466 4.39114 13.168 4.77242 13.3291L6.75289 14.165L8.75973 13.0068V10.9932L6.75192 9.83398L4.77242 10.6709C4.39091 10.8321 3.95124 10.6529 3.79 10.2715C3.62894 9.88999 3.80699 9.45026 4.18844 9.28906L5.12301 8.89355L3.83492 8.14941C3.47626 7.94229 3.35343 7.48369 3.56051 7.125C3.76762 6.76632 4.22622 6.64351 4.58492 6.85059L5.8691 7.5918L5.74606 6.59277C5.69508 6.18171 5.98733 5.80683 6.3984 5.75586C6.80902 5.70532 7.18314 5.99666 7.23434 6.40723L7.49801 8.53223L9.50973 9.69336L11.25 8.68652V6.37988L9.53609 5.07715C9.20672 4.82649 9.14315 4.35601 9.39352 4.02637C9.64423 3.69693 10.1146 3.63326 10.4443 3.88379L11.25 4.49512V3C11.25 2.5858 11.5858 2.25002 12 2.25ZM10.2597 10.9922V13.0068L11.999 14.0127L13.7402 13.0068V10.9922L11.999 9.98633L10.2597 10.9922Z"
                          },
                          null,
                          -1
                          /* CACHED */
                        )
                      ])],
                      2
                      /* CLASS */
                    ))
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )),
                void 0 !== __props.badge ? (_openBlock7(), _createElementBlock3(
                  "span",
                  {
                    key: 2,
                    class: _normalizeClass3(_ctx.$style.badge)
                  },
                  _toDisplayString3(__props.badge),
                  3
                  /* TEXT, CLASS */
                )) : _createCommentVNode3("v-if", true)
              ],
              6
              /* CLASS, STYLE */
            ),
            __props.label ? (_openBlock7(), _createElementBlock3(
              "span",
              {
                key: 0,
                class: _normalizeClass3(_ctx.$style.label)
              },
              _toDisplayString3(__props.label),
              3
              /* TEXT, CLASS */
            )) : _createCommentVNode3("v-if", true)
          ],
          64
          /* STABLE_FRAGMENT */
        ))
      ], 10, _hoisted_13);
    };
  }
};
var __style3 = { "button": "sf-snow-button__button", "icon": "sf-snow-button__icon", "flake": "sf-snow-button__flake", "isActive": "sf-snow-button__isActive", "image": "sf-snow-button__image", "badge": "sf-snow-button__badge", "label": "sf-snow-button__label" };
__script10.__cssModules = { $style: __style3 };
var SnowButton_default = __script10;

// src/SnowFallTimedButton.vue
var __script11 = {
  __name: "SnowFallTimedButton",
  props: {
    /** Длительность снегопада, с. По умолчанию — текущая длительность хука (10). */
    durationSeconds: { type: Number, default: void 0 },
    /** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под снежинкой; без неё кнопка — только снежинка с цифрой длительности в углу. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. По умолчанию — «Снег на N секунд». */
    title: { type: String, default: void 0 },
    /** Размер снежинки, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const props = __props;
    const { isTimedRunning, timedDurationSeconds, toggleTimed } = useSnowFall();
    const seconds = computed4(() => {
      var _a;
      return (_a = props.durationSeconds) != null ? _a : timedDurationSeconds.value;
    });
    const declineSeconds = (count) => {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (11 <= mod100 && 14 >= mod100) {
        return "секунд";
      }
      if (1 === mod10) {
        return "секунду";
      }
      return 2 <= mod10 && 4 >= mod10 ? "секунды" : "секунд";
    };
    const buttonTitle = computed4(() => {
      var _a;
      return (_a = props.title) != null ? _a : `Снег на ${seconds.value} ${declineSeconds(seconds.value)}`;
    });
    return (_ctx, _cache) => {
      return _openBlock8(), _createBlock5(SnowButton_default, {
        "is-active": _unref8(isTimedRunning),
        icon: __props.icon,
        badge: seconds.value,
        label: __props.label,
        title: buttonTitle.value,
        size: __props.size,
        onClick: _cache[0] || (_cache[0] = ($event) => _unref8(toggleTimed)(seconds.value))
      }, {
        default: _withCtx5(() => [
          _renderSlot8(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "badge", "label", "title", "size"]);
    };
  }
};
var SnowFallTimedButton_default = __script11;

// src/SnowFallToggleButton.vue
import { unref as _unref9, renderSlot as _renderSlot9, withCtx as _withCtx6, openBlock as _openBlock9, createBlock as _createBlock6 } from "vue";
var __script12 = {
  __name: "SnowFallToggleButton",
  props: {
    /** Ссылка на картинку-иконку: заменяет снежинку. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под снежинкой; без неё кнопка — только снежинка. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, default: "Снег" },
    /** Размер снежинки, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const { isEnabled, toggle } = useSnowFall();
    return (_ctx, _cache) => {
      return _openBlock9(), _createBlock6(SnowButton_default, {
        "is-active": _unref9(isEnabled),
        icon: __props.icon,
        label: __props.label,
        title: __props.title,
        size: __props.size,
        onClick: _unref9(toggle)
      }, {
        default: _withCtx6(() => [
          _renderSlot9(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "label", "title", "size", "onClick"]);
    };
  }
};
var SnowFallToggleButton_default = __script12;

// src/SakuraFall.vue
import { sakuraFallKind as sakuraFallKind2 } from "seasons-fall";
var __default__4 = {
  render: () => null
};
var __script13 = Object.assign(__default__4, {
  __name: "SakuraFall",
  props: sakuraFallProps,
  setup(__props) {
    const props = __props;
    useFallComponent(sakuraFallKind2, props);
    return { props };
  }
});
var SakuraFall_default = __script13;

// src/SakuraFallTimedButton.vue
import { unref as _unref11, renderSlot as _renderSlot11, withCtx as _withCtx7, openBlock as _openBlock11, createBlock as _createBlock7 } from "vue";
import { computed as computed5 } from "vue";

// src/SakuraButton.vue
import { unref as _unref10, createCommentVNode as _createCommentVNode4, renderSlot as _renderSlot10, normalizeClass as _normalizeClass4, openBlock as _openBlock10, createElementBlock as _createElementBlock4, createElementVNode as _createElementVNode4, Fragment as _Fragment4, toDisplayString as _toDisplayString4, normalizeStyle as _normalizeStyle4 } from "vue";
import { getSakuraShapePath } from "seasons-fall";
injectStyle("sf-sakura-button", "\n.sf-sakura-button__button {\n	display: inline-flex;\n	flex-direction: column;\n	gap: 2px;\n	align-items: center;\n	padding: 6px;\n	border: 0;\n	background: none;\n	color: inherit;\n	font: inherit;\n	cursor: pointer;\n}\n\n.sf-sakura-button__icon {\n	position: relative;\n	display: block;\n	line-height: 0;\n}\n\n/* Погасшая кнопка — контур лепестка цветом текста приложения */\n.sf-sakura-button__petal {\n	display: block;\n	width: 100%;\n	height: 100%;\n	fill: none;\n	stroke: currentColor;\n	stroke-width: 0.04;\n	stroke-linejoin: round;\n	transition: fill 0.2s ease-out, filter 0.2s ease-out;\n}\n\n/* Своя картинка: под курсором не меняется, горит подсветкой, как лепесток */\n.sf-sakura-button__image {\n	display: block;\n	width: 100%;\n	height: 100%;\n	object-fit: contain;\n	transition: filter 0.2s ease-out;\n}\n\n/* Погасшая кнопка под курсором — лепесток заливается цветом текста */\n.sf-sakura-button__button:not(.sf-sakura-button__isActive):hover .sf-sakura-button__petal {\n	fill: currentColor;\n}\n\n/* Горящая кнопка — залитый розовый лепесток с подсветкой */\n.sf-sakura-button__isActive .sf-sakura-button__petal {\n	fill: var(--seasons-fall-sakura-color, #ef829c);\n	stroke: none;\n	filter: drop-shadow(0 0 6px rgba(239, 130, 156, 0.6));\n}\n\n.sf-sakura-button__isActive .sf-sakura-button__image {\n	filter: drop-shadow(0 0 6px rgba(239, 130, 156, 0.6));\n}\n\n.sf-sakura-button__badge {\n	position: absolute;\n	top: -4px;\n	right: -8px;\n	min-width: 16px;\n	padding: 0 4px;\n	border-radius: 8px;\n	background: var(--seasons-fall-sakura-badge-background, #d95f7a);\n	color: #ffffff;\n	font-size: 10px;\n	font-weight: 700;\n	line-height: 1.6;\n	text-align: center;\n}\n\n.sf-sakura-button__label {\n	font-size: 12px;\n	line-height: 1.4;\n}\n\n.sf-sakura-button__button:focus-visible {\n	border-radius: 8px;\n	outline: 2px solid var(--seasons-fall-sakura-color, #ef829c);\n	outline-offset: 2px;\n}\n\n@media (prefers-reduced-motion: reduce) {\n	.sf-sakura-button__petal,\n	.sf-sakura-button__image {\n		transition: none;\n	}\n}\n");
var _hoisted_14 = ["title", "aria-label", "aria-pressed"];
var _hoisted_24 = ["src"];
var _hoisted_33 = ["d"];
var __script14 = {
  __name: "SakuraButton",
  props: {
    /** Горит ли кнопка: режим сакуры идёт. */
    isActive: { type: Boolean, default: false },
    /** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Цифра в углу лепестка — например, длительность в секундах; без неё угла нет. Со слотом не рисуется. */
    badge: { type: [Number, String], default: void 0 },
    /** Подпись под лепестком; без неё кнопка — только лепесток. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, required: true },
    /** Размер лепестка, px; по умолчанию 40. Со слотом не используется. */
    size: { type: Number, default: 40 }
  },
  emits: ["click"],
  setup(__props) {
    const hasCustomIcon = useSlotContent("default");
    const petalPath = getSakuraShapePath("petal-1");
    return (_ctx, _cache) => {
      return _openBlock10(), _createElementBlock4("button", {
        class: _normalizeClass4(_unref10(hasCustomIcon)() ? void 0 : [_ctx.$style.button, { [_ctx.$style.isActive]: __props.isActive }]),
        type: "button",
        title: __props.title,
        "aria-label": __props.title,
        "aria-pressed": __props.isActive ? "true" : "false",
        onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$emit("click"))
      }, [
        _createCommentVNode4(" Слот - кнопка без стилей библиотеки: вид задаёт проект, состояние читает по aria-pressed "),
        _unref10(hasCustomIcon)() ? _renderSlot10(_ctx.$slots, "default", {}, void 0, void 0, 0) : (_openBlock10(), _createElementBlock4(
          _Fragment4,
          { key: 1 },
          [
            _createElementVNode4(
              "span",
              {
                class: _normalizeClass4(_ctx.$style.icon),
                style: _normalizeStyle4({ width: __props.size + "px", height: __props.size + "px" })
              },
              [
                _createCommentVNode4(" Своя картинка по ссылке "),
                void 0 !== __props.icon ? (_openBlock10(), _createElementBlock4("img", {
                  key: 0,
                  class: _normalizeClass4(_ctx.$style.image),
                  src: __props.icon,
                  alt: ""
                }, null, 10, _hoisted_24)) : (_openBlock10(), _createElementBlock4(
                  _Fragment4,
                  { key: 1 },
                  [
                    _createCommentVNode4(" Контурный лепесток по умолчанию "),
                    (_openBlock10(), _createElementBlock4(
                      "svg",
                      {
                        class: _normalizeClass4(_ctx.$style.petal),
                        viewBox: "-0.6 -0.6 1.2 1.2",
                        "aria-hidden": "true",
                        focusable: "false"
                      },
                      [
                        _createElementVNode4("path", { d: _unref10(petalPath) }, null, 8, _hoisted_33)
                      ],
                      2
                      /* CLASS */
                    ))
                  ],
                  2112
                  /* STABLE_FRAGMENT, DEV_ROOT_FRAGMENT */
                )),
                void 0 !== __props.badge ? (_openBlock10(), _createElementBlock4(
                  "span",
                  {
                    key: 2,
                    class: _normalizeClass4(_ctx.$style.badge)
                  },
                  _toDisplayString4(__props.badge),
                  3
                  /* TEXT, CLASS */
                )) : _createCommentVNode4("v-if", true)
              ],
              6
              /* CLASS, STYLE */
            ),
            __props.label ? (_openBlock10(), _createElementBlock4(
              "span",
              {
                key: 0,
                class: _normalizeClass4(_ctx.$style.label)
              },
              _toDisplayString4(__props.label),
              3
              /* TEXT, CLASS */
            )) : _createCommentVNode4("v-if", true)
          ],
          64
          /* STABLE_FRAGMENT */
        ))
      ], 10, _hoisted_14);
    };
  }
};
var __style4 = { "button": "sf-sakura-button__button", "icon": "sf-sakura-button__icon", "petal": "sf-sakura-button__petal", "image": "sf-sakura-button__image", "isActive": "sf-sakura-button__isActive", "badge": "sf-sakura-button__badge", "label": "sf-sakura-button__label" };
__script14.__cssModules = { $style: __style4 };
var SakuraButton_default = __script14;

// src/SakuraFallTimedButton.vue
var __script15 = {
  __name: "SakuraFallTimedButton",
  props: {
    /** Длительность сакуры, с. По умолчанию — длительность хука (10). */
    durationSeconds: { type: Number, default: void 0 },
    /** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под лепестком; без неё кнопка — только лепесток с цифрой длительности в углу. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. По умолчанию — «Сакура на N секунд». */
    title: { type: String, default: void 0 },
    /** Размер лепестка, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const props = __props;
    const { isTimedRunning, timedDurationSeconds, toggleTimed } = useSakuraFall();
    const seconds = computed5(() => {
      var _a;
      return (_a = props.durationSeconds) != null ? _a : timedDurationSeconds.value;
    });
    const declineSeconds = (count) => {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (11 <= mod100 && 14 >= mod100) {
        return "секунд";
      }
      if (1 === mod10) {
        return "секунду";
      }
      return 2 <= mod10 && 4 >= mod10 ? "секунды" : "секунд";
    };
    const buttonTitle = computed5(() => {
      var _a;
      return (_a = props.title) != null ? _a : `Сакура на ${seconds.value} ${declineSeconds(seconds.value)}`;
    });
    return (_ctx, _cache) => {
      return _openBlock11(), _createBlock7(SakuraButton_default, {
        "is-active": _unref11(isTimedRunning),
        icon: __props.icon,
        badge: seconds.value,
        label: __props.label,
        title: buttonTitle.value,
        size: __props.size,
        onClick: _cache[0] || (_cache[0] = ($event) => _unref11(toggleTimed)(seconds.value))
      }, {
        default: _withCtx7(() => [
          _renderSlot11(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "badge", "label", "title", "size"]);
    };
  }
};
var SakuraFallTimedButton_default = __script15;

// src/SakuraFallToggleButton.vue
import { unref as _unref12, renderSlot as _renderSlot12, withCtx as _withCtx8, openBlock as _openBlock12, createBlock as _createBlock8 } from "vue";
var __script16 = {
  __name: "SakuraFallToggleButton",
  props: {
    /** Ссылка на картинку-иконку: заменяет лепесток. Со слотом не используется. */
    icon: { type: String, default: void 0 },
    /** Подпись под лепестком; без неё кнопка — только лепесток. Со слотом не рисуется. */
    label: { type: String, default: void 0 },
    /** Подсказка и доступное имя кнопки. */
    title: { type: String, default: "Сакура" },
    /** Размер лепестка, px. Со слотом не используется. */
    size: { type: Number, default: void 0 }
  },
  setup(__props) {
    const { isEnabled, toggle } = useSakuraFall();
    return (_ctx, _cache) => {
      return _openBlock12(), _createBlock8(SakuraButton_default, {
        "is-active": _unref12(isEnabled),
        icon: __props.icon,
        label: __props.label,
        title: __props.title,
        size: __props.size,
        onClick: _unref12(toggle)
      }, {
        default: _withCtx8(() => [
          _renderSlot12(_ctx.$slots, "default")
        ]),
        _: 3
        /* FORWARDED */
      }, 8, ["is-active", "icon", "label", "title", "size", "onClick"]);
    };
  }
};
var SakuraFallToggleButton_default = __script16;
export {
  FluffFall_default as FluffFall,
  FluffFallTimedButton_default as FluffFallTimedButton,
  FluffFallToggleButton_default as FluffFallToggleButton,
  LeavesFall_default as LeavesFall,
  LeavesFallTimedButton_default as LeavesFallTimedButton,
  LeavesFallToggleButton_default as LeavesFallToggleButton,
  SakuraFall_default as SakuraFall,
  SakuraFallTimedButton_default as SakuraFallTimedButton,
  SakuraFallToggleButton_default as SakuraFallToggleButton,
  SnowFall_default as SnowFall,
  SnowFallTimedButton_default as SnowFallTimedButton,
  SnowFallToggleButton_default as SnowFallToggleButton,
  useFall,
  useFluffFall,
  useLeavesFall,
  useSakuraFall,
  useSnowFall
};
