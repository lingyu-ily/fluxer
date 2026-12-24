// SPDX-License-Identifier: AGPL-3.0-or-later

import InstanceSnapshotStore, {type RuntimeConfigSnapshot} from '@app/features/app/state/InstanceSnapshotStore';
import {InstanceBrandMark} from '@app/features/auth/components/InstanceBrandMark';
import styles from '@app/features/auth/flow/InstanceSelector.module.css';
import {
	type InstanceInfo,
	instanceDomainHost,
	resolveInstanceLabel,
} from '@app/features/auth/flow/instance_selector/InstanceDirectoryStorage';
import {originOf, resolveInstanceBrandIconUrl, resolveInstanceProductName} from '@app/features/auth/InstanceBranding';
import {findInstanceSnapshot} from '@app/features/auth/InstanceSnapshotLookup';
import {OFFICIAL_INSTANCE_DESCRIPTOR} from '@app/features/i18n/utils/CommonMessageDescriptors';
import {remFromPx} from '@app/features/theme/layout/RemFromPx';
import {VerifiedConnectionIcon} from '@app/features/ui/components/icons/VerifiedConnectionIcon';
import FocusRing from '@app/features/ui/focus_ring/FocusRing';
import {ArrowRightIcon} from '@app/features/ui/icons/DirectionalIcons';
import {getElectronAPI} from '@app/features/ui/utils/NativeUtils';
import {
	isMatchingDefaultInstanceHost,
	normalizeConfiguredDefaultInstanceUrl,
	resolveConfiguredDefaultInstanceEntry,
} from '@fluxer/instance_bootstrap/src/ConfiguredDefaultInstance';
import {useLingui} from '@lingui/react/macro';
import {observer} from 'mobx-react-lite';
import {useCallback, useEffect, useMemo, useState} from 'react';

let cachedDefaultInstanceUrl: string | null | undefined;
let pendingDefaultInstanceUrl: Promise<string | null> | null = null;

async function loadConfiguredDefaultInstanceUrl(): Promise<string | null> {
	if (cachedDefaultInstanceUrl !== undefined) {
		return cachedDefaultInstanceUrl;
	}
	const api = getElectronAPI()?.desktopRuntimeConfig;
	if (api == null) {
		cachedDefaultInstanceUrl = null;
		return null;
	}
	if (pendingDefaultInstanceUrl == null) {
		pendingDefaultInstanceUrl = api
			.initialInput()
			.then((value) => {
				const normalized = normalizeConfiguredDefaultInstanceUrl(value);
				cachedDefaultInstanceUrl = normalized;
				return normalized;
			})
			.catch(() => null)
			.finally(() => {
				pendingDefaultInstanceUrl = null;
			});
	}
	return pendingDefaultInstanceUrl;
}

function findDefaultInstanceSnapshot(instanceKey: string, domain: string): RuntimeConfigSnapshot | null {
	const byKey = findInstanceSnapshot(instanceKey);
	if (byKey != null) {
		return byKey;
	}
	const byDomain = InstanceSnapshotStore.getForInstanceDomain(instanceDomainHost(domain));
	if (byDomain != null) {
		return byDomain;
	}
	const expectedOrigin = originOf(domain.includes('://') ? domain : `https://${domain}`)?.toLowerCase();
	if (expectedOrigin == null) {
		return null;
	}
	for (const entry of InstanceSnapshotStore.entries.values()) {
		const webOrigin = originOf(entry.snapshot.webAppEndpoint)?.toLowerCase();
		const marketingOrigin = originOf(entry.snapshot.marketingEndpoint)?.toLowerCase();
		if (webOrigin === expectedOrigin || marketingOrigin === expectedOrigin) {
			return entry.snapshot;
		}
	}
	return null;
}

export interface GfsDefaultInstanceState {
	readonly defaultInstance: InstanceInfo | null;
	readonly isDefaultInstance: (instance: InstanceInfo) => boolean;
}

export function useGfsDefaultInstance(instances: ReadonlyArray<InstanceInfo>): GfsDefaultInstanceState {
	const [configuredUrl, setConfiguredUrl] = useState<string | null>(() => cachedDefaultInstanceUrl ?? null);
	useEffect(() => {
		if (cachedDefaultInstanceUrl !== undefined) {
			setConfiguredUrl(cachedDefaultInstanceUrl);
			return undefined;
		}
		let cancelled = false;
		void loadConfiguredDefaultInstanceUrl().then((url) => {
			if (!cancelled) {
				setConfiguredUrl(url);
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);
	const defaultInstance = useMemo<InstanceInfo | null>(() => {
		const resolved = resolveConfiguredDefaultInstanceEntry(configuredUrl, instances);
		if (resolved == null) {
			return null;
		}
		if (resolved.kind === 'existing') {
			return resolved.instance;
		}
		return {instanceKey: resolved.instanceKey, domain: resolved.domain, name: null, lastUsed: 0};
	}, [configuredUrl, instances]);
	const isDefaultInstance = useCallback(
		(instance: InstanceInfo): boolean =>
			isMatchingDefaultInstanceHost(instance.instanceKey, configuredUrl) ||
			isMatchingDefaultInstanceHost(instance.domain, configuredUrl),
		[configuredUrl],
	);
	return {defaultInstance, isDefaultInstance};
}

interface GfsDefaultInstanceRowProps {
	readonly instance: InstanceInfo | null;
	readonly disabled: boolean;
	readonly onSelectInstance: (instance: InstanceInfo) => void;
}

export const GfsDefaultInstanceRow = observer(function GfsDefaultInstanceRow({
	instance,
	disabled,
	onSelectInstance,
}: GfsDefaultInstanceRowProps) {
	const {i18n} = useLingui();
	if (instance == null) {
		return null;
	}
	const snapshot = findDefaultInstanceSnapshot(instance.instanceKey, instance.domain);
	const storedName = instance.name !== instance.domain ? instance.name : null;
	const name = resolveInstanceLabel(storedName ?? resolveInstanceProductName(snapshot), instance.domain);
	const iconUrl = resolveInstanceBrandIconUrl(snapshot);
	const instanceHost = instanceDomainHost(instance.domain);
	const showDomain = name !== instanceHost;
	return (
		<div
			key={instance.instanceKey}
			className={styles.instanceRow}
			role="listitem"
			data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-row"
		>
			<FocusRing
				offset={-2}
				data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.focus-ring"
			>
				<button
					type="button"
					className={styles.instanceOption}
					onClick={() => onSelectInstance(instance)}
					disabled={disabled}
					aria-label={showDomain ? `${name} (${instanceHost})` : name}
					data-flx="auth.flow.instance-selector.gfs-default-instance.button.select-default"
				>
					<span
						className={styles.instanceLogo}
						data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-logo"
					>
						<InstanceBrandMark
							isOfficial={false}
							iconUrl={iconUrl}
							size={20}
							data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-brand-mark"
						/>
					</span>
					<span
						className={styles.instanceMeta}
						data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-meta"
					>
						<span
							className={styles.instanceNameRow}
							data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-name-row"
						>
							<span
								className={styles.instanceName}
								data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-name"
							>
								{name}
							</span>
							<span
								className={styles.instanceOfficialBadge}
								role="img"
								aria-label={i18n._(OFFICIAL_INSTANCE_DESCRIPTOR)}
								data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-official-badge"
							>
								<VerifiedConnectionIcon
									size={16}
									data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.verified-connection-icon"
								/>
							</span>
						</span>
						{showDomain ? (
							<span
								className={styles.instanceDomain}
								data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-domain"
							>
								{instanceHost}
							</span>
						) : null}
					</span>
					<ArrowRightIcon
						size={remFromPx(17)}
						weight="bold"
						className={styles.instanceArrow}
						data-flx="auth.flow.instance-selector.gfs-default-instance.gfs-default-instance-row.instance-arrow"
					/>
				</button>
			</FocusRing>
		</div>
	);
});
