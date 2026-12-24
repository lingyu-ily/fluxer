// SPDX-License-Identifier: AGPL-3.0-or-later

import {InstanceEndpointKind, normalizeInstanceEndpoint} from '@fluxer/instance_bootstrap/src/EndpointNormalization';
import {isOfficialInstanceHost} from '@fluxer/instance_bootstrap/src/OfficialInstance';

const HTTPS_DISPLAY_PREFIX = 'https://';

export function instanceOriginOf(value: string): string | null {
	const trimmed = value.trim();
	if (trimmed.length === 0) {
		return null;
	}
	try {
		return new URL(trimmed.includes('://') ? trimmed : `${HTTPS_DISPLAY_PREFIX}${trimmed}`).origin.toLowerCase();
	} catch {
		return null;
	}
}

export function normalizeConfiguredDefaultInstanceUrl(raw: string | null | undefined): string | null {
	if (typeof raw !== 'string') {
		return null;
	}
	const trimmed = raw.trim();
	if (trimmed.length === 0 || isOfficialInstanceHost(trimmed)) {
		return null;
	}
	return instanceOriginOf(trimmed) == null ? null : trimmed;
}

export function isMatchingDefaultInstanceHost(value: string, configuredDefaultUrl: string | null | undefined): boolean {
	const normalizedDefault = normalizeConfiguredDefaultInstanceUrl(configuredDefaultUrl);
	if (normalizedDefault == null) {
		return false;
	}
	const defaultOrigin = instanceOriginOf(normalizedDefault);
	return defaultOrigin != null && instanceOriginOf(value) === defaultOrigin;
}

export interface DefaultInstanceMatchCandidate {
	readonly instanceKey: string;
	readonly domain: string;
}

export type ResolvedDefaultInstanceEntry<T extends DefaultInstanceMatchCandidate> =
	| {readonly kind: 'existing'; readonly instance: T}
	| {readonly kind: 'created'; readonly instanceKey: string; readonly domain: string};

export function resolveConfiguredDefaultInstanceEntry<T extends DefaultInstanceMatchCandidate>(
	configuredDefaultUrl: string | null | undefined,
	knownInstances: ReadonlyArray<T>,
): ResolvedDefaultInstanceEntry<T> | null {
	const url = normalizeConfiguredDefaultInstanceUrl(configuredDefaultUrl);
	if (url == null) {
		return null;
	}
	const serviceEndpoint = normalizeInstanceEndpoint(url, InstanceEndpointKind.SERVICE);
	if (serviceEndpoint == null) {
		return null;
	}
	const domain = serviceEndpoint.startsWith(HTTPS_DISPLAY_PREFIX)
		? serviceEndpoint.slice(HTTPS_DISPLAY_PREFIX.length)
		: serviceEndpoint;
	const origin = instanceOriginOf(url);
	if (origin == null) {
		return null;
	}
	const existing = knownInstances.find(
		(instance) => instanceOriginOf(instance.domain) === origin || instanceOriginOf(instance.instanceKey) === origin,
	);
	if (existing != null) {
		return {kind: 'existing', instance: existing};
	}
	const apiEndpoint = normalizeInstanceEndpoint(url, InstanceEndpointKind.API) ?? origin;
	return {kind: 'created', instanceKey: apiEndpoint, domain};
}
