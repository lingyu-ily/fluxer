// SPDX-License-Identifier: AGPL-3.0-or-later

import type {BuildChannel} from '@electron/common/BuildChannel';
import gfsBrand from '../../gfs-brand.json';

declare const __FLUXER_DEFAULT_INSTANCE_URL__: string | undefined;
declare const __FLUXER_CUSTOM_PACKAGE_ORIGIN__: string | undefined;
declare const __FLUXER_CUSTOM_DOWNLOADS_URL__: string | undefined;

type ChannelMap = Readonly<Record<BuildChannel, string>>;

interface GfsBrandConfig {
	readonly displayName: ChannelMap;
	readonly artifactProductName: ChannelMap;
	readonly appId: ChannelMap;
	readonly linuxDesktopId: ChannelMap;
	readonly velopackId: ChannelMap;
	readonly windowsAumid: ChannelMap;
	readonly windowsToastClsid: ChannelMap;
	readonly author: string;
	readonly defaultInstanceUrl: string;
	readonly packageOrigin: string;
	readonly downloadsPageUrl: string;
}

export const GFS_BRAND: GfsBrandConfig = gfsBrand;

function readInjectedString(defined: string | undefined, envKey: string, fallback: string): string {
	const envValue = process.env[envKey]?.trim();
	if (envValue) {
		return envValue;
	}
	const definedValue = typeof defined === 'string' ? defined.trim() : '';
	if (definedValue) {
		return definedValue;
	}
	return fallback.trim();
}

export function getConfiguredDefaultInstanceUrl(): string {
	return readInjectedString(
		typeof __FLUXER_DEFAULT_INSTANCE_URL__ === 'string' ? __FLUXER_DEFAULT_INSTANCE_URL__ : undefined,
		'GFS_DEFAULT_INSTANCE_URL',
		GFS_BRAND.defaultInstanceUrl,
	);
}

export function getConfiguredPackageOrigin(): string {
	return readInjectedString(
		typeof __FLUXER_CUSTOM_PACKAGE_ORIGIN__ === 'string' ? __FLUXER_CUSTOM_PACKAGE_ORIGIN__ : undefined,
		'GFS_PACKAGE_ORIGIN',
		GFS_BRAND.packageOrigin,
	).replace(/\/+$/u, '');
}

export function getConfiguredCustomDownloadsPageUrl(): string {
	return readInjectedString(
		typeof __FLUXER_CUSTOM_DOWNLOADS_URL__ === 'string' ? __FLUXER_CUSTOM_DOWNLOADS_URL__ : undefined,
		'GFS_DOWNLOADS_PAGE_URL',
		GFS_BRAND.downloadsPageUrl,
	);
}
