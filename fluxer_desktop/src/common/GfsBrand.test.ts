// SPDX-License-Identifier: AGPL-3.0-or-later

import {
	GFS_BRAND,
	getConfiguredCustomDownloadsPageUrl,
	getConfiguredDefaultInstanceUrl,
	getConfiguredPackageOrigin,
} from '@electron/common/GfsBrand';
import {afterEach, describe, expect, it, vi} from 'vitest';

const ORIGINAL_ENV = {
	GFS_DEFAULT_INSTANCE_URL: process.env.GFS_DEFAULT_INSTANCE_URL,
	GFS_PACKAGE_ORIGIN: process.env.GFS_PACKAGE_ORIGIN,
	GFS_DOWNLOADS_PAGE_URL: process.env.GFS_DOWNLOADS_PAGE_URL,
};

afterEach(() => {
	vi.unstubAllGlobals();
	for (const [key, value] of Object.entries(ORIGINAL_ENV)) {
		if (value === undefined) {
			delete process.env[key];
		} else {
			process.env[key] = value;
		}
	}
});

describe('GfsBrand', () => {
	it('exposes GFcord identity and fc.gfscs.com default instance', async () => {
		vi.stubGlobal('__FLUXER_BUILD_CHANNEL__', 'stable');
		const {
			DESKTOP_APP_NAME,
			LINUX_DESKTOP_ENTRY_ID,
			MACOS_BUNDLE_ID,
			WINDOWS_APP_USER_MODEL_ID,
			WINDOWS_SHORTCUT_AUTHOR,
			WINDOWS_VELOPACK_ID,
		} = await import('@electron/common/DesktopIdentity');

		expect(GFS_BRAND.displayName.stable).toBe('GFcord');
		expect(GFS_BRAND.displayName.canary).toBe('GFcord Canary');
		expect(GFS_BRAND.displayName.development).toBe('GFcord Development');
		expect(GFS_BRAND.artifactProductName.stable).toBe('GFcord');
		expect(GFS_BRAND.appId.stable).toBe('app.gfcord');
		expect(GFS_BRAND.linuxDesktopId.stable).toBe('app.gfcord.GFcordDesktop');
		expect(GFS_BRAND.velopackId.stable).toBe('gfcord_desktop');
		expect(GFS_BRAND.windowsAumid.stable).toBe('GFcord.GFcord');
		expect(GFS_BRAND.author).toBe('GFcord');
		expect(DESKTOP_APP_NAME).toBe('GFcord');
		expect(MACOS_BUNDLE_ID).toBe('app.gfcord');
		expect(LINUX_DESKTOP_ENTRY_ID).toBe('app.gfcord.GFcordDesktop');
		expect(WINDOWS_VELOPACK_ID).toBe('gfcord_desktop');
		expect(WINDOWS_APP_USER_MODEL_ID).toBe('GFcord.GFcord');
		expect(WINDOWS_SHORTCUT_AUTHOR).toBe('GFcord');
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
