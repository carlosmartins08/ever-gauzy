import type { Chart, Plugin } from 'chart.js';

/** Canvas tokens: kept together because Chart.js cannot consume CSS var() values. */
export const DATAX08_CHART_PRESET = Object.freeze({
	fontFamily: 'Inter, sans-serif',
	textColor: '#52525B',
	gridColor: '#E4E4E7',
	tooltipBackground: '#0D0D0D',
	tooltipColor: '#FFFFFF',
	tooltipRadius: 8,
	barRadius: 6
});

type OptionsObject = Record<string, unknown>;
interface Override {
	target: OptionsObject;
	key: string;
	previous: unknown;
	applied: unknown;
	owned: boolean;
	path?: string[];
}

function object(value: unknown): OptionsObject | undefined {
	return value !== null && typeof value === 'object' ? (value as OptionsObject) : undefined;
}

/** Snapshot only modified leaves, including defaults registered after app startup. */
export function createDatax08ChartDefaults(defaults: typeof Chart.defaults) {
	const changes: Override[] = [];
	const set = (target: OptionsObject | undefined, key: string, applied: unknown) => {
		if (!target) return;
		if (!changes.some((entry) => entry.target === target && entry.key === key)) {
			changes.push({ target, key, previous: target[key], applied, owned: Object.prototype.hasOwnProperty.call(target, key) });
		}
		target[key] = applied;
	};
	return {
		apply(): void {
			set(object(defaults.font), 'family', DATAX08_CHART_PRESET.fontFamily);
			set(object(defaults), 'color', DATAX08_CHART_PRESET.textColor);
			const tooltip = object(defaults.plugins?.tooltip);
			set(tooltip, 'backgroundColor', DATAX08_CHART_PRESET.tooltipBackground);
			set(tooltip, 'cornerRadius', DATAX08_CHART_PRESET.tooltipRadius);
			for (const section of ['title', 'body', 'footer']) {
				set(tooltip, `${section}Color`, DATAX08_CHART_PRESET.tooltipColor);
				set(object(tooltip?.[`${section}Font`]), 'family', DATAX08_CHART_PRESET.fontFamily);
			}
			set(object(defaults.elements?.bar), 'borderRadius', DATAX08_CHART_PRESET.barRadius);
		},
		restore(): void {
			for (const entry of changes.reverse()) {
				if (entry.target[entry.key] !== entry.applied) continue;
				if (entry.owned) entry.target[entry.key] = entry.previous;
				else delete entry.target[entry.key];
			}
			changes.length = 0;
		}
	};
}

/**
 * A single global plugin, enabled only by the active Nebular theme. Overrides are
 * confined to visual chrome; datasets, callbacks, ranges and calculations survive.
 * Restore on every update so consumer options replaced during theme changes win.
 */
export function createDatax08ChartPlugin(isActive: () => boolean): Plugin & {
	beforeUpdate: NonNullable<Plugin['beforeUpdate']>;
	restore(chart: Chart): void;
} {
	const overrides = new WeakMap<Chart, Override[]>();
	const restore = (chart: Chart) => {
		for (const entry of (overrides.get(chart) ?? []).reverse()) {
			// Chart.js normalizes/clones scales before beforeUpdate. Resolve the RAW
			// path again instead of restoring only the object from the previous frame.
			let current = object(chart.config.options);
			for (const key of entry.path?.slice(0, -1) ?? []) current = object(current?.[key]);
			const targets = new Set([entry.target, ...(entry.path && current ? [current] : [])]);
			for (const target of targets) {
				const value = target[entry.key];
				const appliedObject = object(entry.applied);
				const valueObject = object(value);
				const sameArray = Array.isArray(value) && Array.isArray(entry.applied) && value.length === entry.applied.length && value.every((item, index) => item === (entry.applied as unknown[])[index]);
				const emptyContainer = appliedObject && valueObject && !Array.isArray(value) && !Array.isArray(entry.applied) && Object.keys(valueObject).length === 0;
				// Preserve options edited by consumers while the preset was active.
				if (value !== entry.applied && !sameArray && !emptyContainer) continue;
				if (!entry.owned && valueObject && !Array.isArray(value) && Object.keys(valueObject).length) continue;
				if (entry.owned) target[entry.key] = entry.previous;
				else delete target[entry.key];
			}
		}
		overrides.delete(chart);
	};

	return {
		id: 'datax08-visual-preset',
		restore,
		beforeUpdate(chart) {
			restore(chart);
			if (!isActive()) return;
			const changes: Override[] = [];
			const rawTargets = new WeakMap<OptionsObject, OptionsObject>();
			const rawPaths = new WeakMap<OptionsObject, string[]>();
			const set = (target: OptionsObject | undefined, key: string, applied: unknown) => {
				if (!target) return;
				const raw = rawTargets.get(target) ?? target;
				const parentPath = rawPaths.get(target);
				changes.push({ target: raw, key, previous: raw[key], applied, owned: Object.prototype.hasOwnProperty.call(raw, key), path: parentPath ? [...parentPath, key] : undefined });
				target[key] = applied;
			};
			const child = (parent: OptionsObject | undefined, key: string) => {
				if (!parent || parent[key] === false) return undefined;
				const raw = rawTargets.get(parent) ?? parent;
				if (!object(raw[key])) set(parent, key, {});
				const resolved = object(parent[key]);
				const rawChild = object(raw[key]);
				if (resolved && rawChild) {
					rawTargets.set(resolved, rawChild);
					const parentPath = rawPaths.get(parent);
					if (parentPath) rawPaths.set(resolved, [...parentPath, key]);
				}
				return resolved;
			};
			const font = (target: OptionsObject | undefined, key: string) => {
				set(child(target, key), 'family', DATAX08_CHART_PRESET.fontFamily);
			};
			const options = object(chart.options);
			const rawOptions = object(chart.config.options);
			if (options && rawOptions) {
				rawTargets.set(options, rawOptions);
				rawPaths.set(options, []);
			}
			set(options, 'color', DATAX08_CHART_PRESET.textColor);
			font(options, 'font');
			const plugins = child(options, 'plugins');
			const legend = child(plugins, 'legend');
			const labels = child(legend, 'labels');
			set(labels, 'color', DATAX08_CHART_PRESET.textColor);
			font(labels, 'font');
			for (const heading of [child(legend, 'title'), child(plugins, 'title'), child(plugins, 'subtitle')]) {
				set(heading, 'color', DATAX08_CHART_PRESET.textColor);
				font(heading, 'font');
			}
			const tooltip = child(plugins, 'tooltip');
			set(tooltip, 'backgroundColor', DATAX08_CHART_PRESET.tooltipBackground);
			set(tooltip, 'cornerRadius', DATAX08_CHART_PRESET.tooltipRadius);
			for (const section of ['title', 'body', 'footer']) {
				set(tooltip, `${section}Color`, DATAX08_CHART_PRESET.tooltipColor);
				font(tooltip, `${section}Font`);
			}
			const rawScales = object(object(chart.config.options)?.['scales']);
			for (const [id, scale] of Object.entries(chart.scales)) {
				if (scale.axis !== 'x' && scale.axis !== 'y') continue;
				const scaleOptions = object(scale.options);
				const rawScale = object(rawScales?.[id]);
				if (scaleOptions && rawScale) {
					rawTargets.set(scaleOptions, rawScale);
					rawPaths.set(scaleOptions, ['scales', id]);
				}
				const ticks = child(scaleOptions, 'ticks');
				set(ticks, 'color', DATAX08_CHART_PRESET.textColor);
				font(ticks, 'font');
				const title = child(scaleOptions, 'title');
				set(title, 'color', DATAX08_CHART_PRESET.textColor);
				font(title, 'font');
				const grid = child(scaleOptions, 'grid');
				set(grid, 'display', scale.axis === 'y');
				set(grid, 'drawOnChartArea', scale.axis === 'y');
				set(grid, 'color', DATAX08_CHART_PRESET.gridColor);
				const border = child(scaleOptions, 'border');
				set(border, 'dash', [4, 4]);
			}
			// Dataset overrides take precedence over elements.bar defaults in Chart.js.
			const chartType = 'type' in chart.config ? chart.config.type : undefined;
			chart.data.datasets.forEach((dataset) => {
				if ((dataset.type ?? chartType) === 'bar') {
					set(object(dataset), 'borderRadius', DATAX08_CHART_PRESET.barRadius);
				}
			});
			overrides.set(chart, changes);
		},
		beforeDestroy: restore
	};
}
