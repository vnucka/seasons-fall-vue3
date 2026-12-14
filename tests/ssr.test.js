// @vitest-environment node
import {describe, expect, test, vi} from 'vitest';

describe('In an environment without a document (server, SSR)', () => {
	test('The package root exports the components and hooks', async () => {
		const api = await import('../src/index.js');

		expect(typeof api.SnowFall).toBe('object');
		expect(typeof api.LeavesFall).toBe('object');
		expect(typeof api.FluffFall).toBe('object');
		expect(typeof api.SakuraFall).toBe('object');
		expect(typeof api.LeavesFallToggleButton).toBe('object');
		expect(typeof api.LeavesFallTimedButton).toBe('object');
		expect(typeof api.SakuraFallToggleButton).toBe('object');
		expect(typeof api.SakuraFallTimedButton).toBe('object');
		expect(typeof api.FluffFallToggleButton).toBe('object');
		expect(typeof api.FluffFallTimedButton).toBe('object');
		expect(typeof api.useFall).toBe('function');
		expect(typeof api.useSnowFall).toBe('function');
		expect(typeof api.useLeavesFall).toBe('function');
		expect(typeof api.useFluffFall).toBe('function');
		expect(typeof api.useSakuraFall).toBe('function');
	});

	test('useSnowFall, useLeavesFall, useFluffFall and useSakuraFall can be imported and used outside a component', async () => {
		const {useFluffFall, useLeavesFall, useSakuraFall, useSnowFall} = await import('../src/index.js');

		const snow   = useSnowFall({autoStart: true, count: 10});
		const leaves = useLeavesFall({autoStart: true, count: 10});
		const fluff  = useFluffFall({autoStart: true, count: 10});
		const sakura = useSakuraFall({autoStart: true, count: 10});

		snow.startTimed(1);
		snow.stopTimed();
		snow.enable();
		snow.disable();
		snow.update({wind: 5});

		leaves.enable();
		leaves.disable();

		fluff.startTimed(1);
		fluff.stopTimed();
		fluff.enable();
		fluff.disable();
		fluff.update({wind: 5});

		sakura.startTimed(1);
		sakura.stopTimed();
		sakura.enable();
		sakura.disable();
		sakura.update({wind: 5, shapes: ['petal-1']});

		await Promise.resolve();

		expect(snow.isActive.value).toBe(false);
		expect(snow.isEnabled.value).toBe(false);
		expect(snow.isTimedRunning.value).toBe(false);
		expect(leaves.isActive.value).toBe(false);
		expect(leaves.isEnabled.value).toBe(false);
		expect(leaves.isTimedRunning.value).toBe(false);
		expect(fluff.isActive.value).toBe(false);
		expect(fluff.isEnabled.value).toBe(false);
		expect(fluff.isTimedRunning.value).toBe(false);
		expect(sakura.isActive.value).toBe(false);
		expect(sakura.isEnabled.value).toBe(false);
		expect(sakura.isTimedRunning.value).toBe(false);
	});

	test('Hook calls on the server share no state: each call gets its own inert hook, and no call lights another', async () => {
		const {useSnowFall} = await import('../src/index.js');

		const first  = useSnowFall({autoStart: true, count: 10});
		const second = useSnowFall();

		// На клиенте autoStart вне компонента включил бы снег сразу; на сервере не происходит ничего
		expect(first.isEnabled.value).toBe(false);

		first.enable();
		first.startTimed(1);
		first.toggle();

		expect(first.isEnabled.value).toBe(false);
		expect(first.isTimedRunning.value).toBe(false);
		expect(second.isEnabled.value).toBe(false);
		expect(first).not.toBe(second);
	});

	test('Nothing on the server arms a timer', async () => {
		const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
		const {useSnowFall} = await import('../src/index.js');
		const snow          = useSnowFall({autoStart: true});

		snow.startTimed(1);

		// Watcher-ы Vue срабатывают в микрозадаче — даём очереди доделаться до проверки
		await new Promise((resolve) => {
			setImmediate(resolve);
		});

		expect(setTimeoutSpy).not.toHaveBeenCalled();

		setTimeoutSpy.mockRestore();
	});
});
