import {Comment, Fragment, useSlots} from 'vue';

/**
 * Vnode с реальным содержимым: comment-заглушка и пустой фрагмент пересланного слота — не содержимое.
 *
 * @param {import('vue').VNode} vnode
 */
const isContent = (vnode) => {
	if (Comment === vnode.type) {
		return false;
	}

	if (Fragment === vnode.type) {
		const children = /** @type {import('vue').VNode[]} */ (vnode.children);

		return (Array.isArray(children) && children.some(isContent));
	}

	return true;
};

/**
 * Проверка слота на содержимое — функция для шаблона: пустой пересланный слот даёт заглушку, а не отсутствие слота.
 *
 * @param {string} name
 */
export const useSlotContent = (name) => {
	const slots = useSlots();

	return () => ((slots[name]?.() ?? []).some(isContent));
};
