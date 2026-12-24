// SPDX-License-Identifier: AGPL-3.0-or-later

import {
	isMatchingDefaultInstanceHost,
	normalizeConfiguredDefaultInstanceUrl,
	resolveConfiguredDefaultInstanceEntry,
} from '@fluxer/instance_bootstrap/src/ConfiguredDefaultInstance';
import {describe, expect, it} from 'vitest';

describe('ConfiguredDefaultInstance', () => {
	it('returns null and false when no default instance is configured or when pointing to official Fluxer', () => {
		expect(normalizeConfiguredDefaultInstanceUrl(null)).toBeNull();
		expect(normalizeConfiguredDefaultInstanceUrl('   ')).toBeNull();
		expect(normalizeConfiguredDefaultInstanceUrl('https://fluxer.com')).toBeNull();
		expect(normalizeConfiguredDefaultInstanceUrl('https://web.fluxer.app')).toBeNull();
		expect(isMatchingDefaultInstanceHost('fc.gfscs.com', null)).toBe(false);
		expect(isMatchingDefaultInstanceHost('fluxer.com', 'https://fluxer.com')).toBe(false);
		expect(resolveConfiguredDefaultInstanceEntry('https://fluxer.com', [])).toBeNull();
	});

	it('matches host, URL, and API endpoint against the configured default instance', () => {
		const configured = 'https://fc.gfscs.com';
		expect(normalizeConfiguredDefaultInstanceUrl(configured)).toBe('https://fc.gfscs.com');
		expect(isMatchingDefaultInstanceHost('fc.gfscs.com', configured)).toBe(true);
		expect(isMatchingDefaultInstanceHost('https://fc.gfscs.com', configured)).toBe(true);
		expect(isMatchingDefaultInstanceHost('https://fc.gfscs.com/api', configured)).toBe(true);
		expect(isMatchingDefaultInstanceHost('https://FC.GFSCS.COM/api/v1', configured)).toBe(true);
		expect(isMatchingDefaultInstanceHost('fluxer.com', configured)).toBe(false);
		expect(isMatchingDefaultInstanceHost('other.gfscs.com', configured)).toBe(false);
	});

	it('creates a default instance entry with normalized endpoint instanceKey when not present in knownInstances', () => {
		const resolved = resolveConfiguredDefaultInstanceEntry('https://fc.gfscs.com', []);
		expect(resolved).toEqual({
			kind: 'created',
			instanceKey: 'https://fc.gfscs.com',
			domain: 'fc.gfscs.com',
		});
	});

	it('reuses a matching known instance entry to preserve display name and avoid duplicates', () => {
		const known = [
			{
				instanceKey: 'https://fc.gfscs.com/api',
				domain: 'fc.gfscs.com',
				name: 'GFcord',
				lastUsed: 123456,
			},
			{
				instanceKey: 'https://selfhost.example/api',
				domain: 'selfhost.example',
				name: 'Selfhost',
				lastUsed: 123450,
			},
		];
		const resolved = resolveConfiguredDefaultInstanceEntry('https://fc.gfscs.com', known);
		expect(resolved).toEqual({
			kind: 'existing',
			instance: known[0],
		});
		const remaining = known.filter(
			(item) =>
				!isMatchingDefaultInstanceHost(item.instanceKey, 'https://fc.gfscs.com') &&
				!isMatchingDefaultInstanceHost(item.domain, 'https://fc.gfscs.com'),
		);
		expect(remaining).toEqual([known[1]]);
	});
});
