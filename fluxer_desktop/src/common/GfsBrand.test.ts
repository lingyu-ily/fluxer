// SPDX-License-Identifier: AGPL-3.0-or-later

import {
	GFS_BRAND,
	getConfiguredCustomDownloadsPageUrl,
	getConfiguredDefaultInstanceUrl,
	getConfiguredPackageOrigin,
} from '@electron/common/GfsBrand';
import {afterEach, describe, expect, it} from 'vitest';

const ORIGINAL_ENV = {
	GFS_DEFAULT_INSTANCE_URL: process.env.GFS_DEFAULT_INSTANCE_URL,
	GFS_PACKAGE_ORIGIN: process.env.GFS_PACKAGE_ORIGIN,
	GFS_DOWNLOADS_PAGE_URL: process.env.GFS_DOWNLOADS_PAGE_URL,
};

afterEach(() => {
	for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
		if (value === undefined) {
			delete process.env[key];
		} else {
			process.env[key] = value;
		}
	}
});

describe('GfsBrand', () => {
	it('exposes GFS identity and fc.gfscs.com default instance', () => {
		expect(GFS_BRAND.displayName.stable).toBe('GFS');
		expect(GFS_BRAND.appId.stable).toBe('app.gfs');
		expect(GFS_BRAND.velopackId.stable).toBe('gfs_desktop');
		expect(getConfiguredDefaultInstanceUrl()).toBe('https://fc.gfscs.com');
		expect(getConfiguredCustomDownloadsPageUrl()).toBe('https://github.com/lingyu-ily/fluxer/releases/latest');
	});

	it('allows overriding URLs including RustFS bucket path via environment variables', () => {
		process.env.GFS_DEFAULT_INSTANCE_URL = ' https://custom.example.com ';
		process.env.GFS_PACKAGE_ORIGIN = 'https://s3.example.com/gfs-desktop///';
		process.env.GFS_DOWNLOADS_PAGE_URL = 'https://updates.example.com/downloads';
		expect(getConfiguredDefaultInstanceUrl()).toBe('https://custom.example.com');
		expect(getConfiguredPackageOrigin()).toBe('https://s3.example.com/gfs-desktop');
		expect(getConfiguredCustomDownloadsPageUrl()).toBe('https://updates.example.com/downloads');
	});
});
