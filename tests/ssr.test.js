// @vitest-environment node
import {describe, expect, test} from 'vitest';

describe('In an environment without a document (server, SSR)', () => {
	test('The package root exports the components and hooks', async () => {
		const api = await import('../src/index.js');

		expect(typeof api.SnowFall).toBe('object');
		expect(typeof api.LeavesFall).toBe('object');
		expect(typeof api.FluffFall).toBe('object');
		expect(typeof api.LeavesFallToggleButton).toBe('object');
		expect(typeof api.LeavesFallTimedButton).toBe('object');
		expect(typeof api.LeavesFallToggleButton).toBe('object');
		expect(typeof api.FluffFallToggleButton).toBe('object');
		expect(typeof api.FluffFallTimedButton).toBe('object');
		expect(typeof api.useFall).toBe('function');
		expect(typeof api.useSnowFall).toBe('function');
		expect(typeof api.useLeavesFall).toBe('function');
		expect(typeof api.useFluffFall).toBe('function');
	});

	test('useSnowFall, useLeavesFall and useFluffFall can be imported and used outside a component', async () => {
		const {useFluffFall, useLeavesFall, useSnowFall} = await import('../src/index.js');

		const snow   = useSnowFall({autoStart: true, count: 10});
		const leaves = useLeavesFall({autoStart: true, count: 10});
		const fluff  = useFluffFall({autoStart: true, count: 10});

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
	});
});
