import type { Chart } from 'chart.js';
import { createDatax08ChartDefaults, createDatax08ChartPlugin, DATAX08_CHART_PRESET } from './datax08-chart-preset';

function fixture() {
	const callback = () => 'original amount';
	const options = {
		color: 'legacy-text',
		font: { family: 'legacy-font', size: 11 },
		plugins: {
			legend: { labels: { color: 'legacy-legend', font: { size: 10 } } },
			tooltip: {
				backgroundColor: 'legacy-tooltip',
				cornerRadius: 3,
				callbacks: { label: callback }
			}
		}
	};
	const scale = (axis: string) => ({
		axis,
		options: {
			ticks: { color: 'legacy-ticks', font: { size: 11 } },
			title: { color: 'legacy-title', font: {} },
			grid: { color: 'legacy-grid', drawOnChartArea: true },
			border: { dash: [1, 1] }
		}
	});
	const scales = { x: scale('x'), y: scale('y'), radial: scale('r') };
	const datasets = [
		{ type: 'bar', data: [12, 30], backgroundColor: 'semantic-profit', borderRadius: 2 },
		{ type: 'line', data: [8, 10], borderColor: 'semantic-income' }
	];
	Object.assign(options, { scales: { x: scales.x.options, y: scales.y.options, radial: scales.radial.options } });
	const chart = { options, scales, config: { type: 'bar', options }, data: { datasets } } as unknown as Chart;
	return { chart, options, scales, datasets, callback };
}

describe('Datax08 Chart.js visual preset', () => {
	it('applies global defaults from the same preset and restores every modified leaf', () => {
		const legacy = {
			font: { family: 'legacy-font', size: 12 },
			color: 'legacy-text',
			plugins: {
				tooltip: {
					backgroundColor: 'legacy-background', cornerRadius: 4,
					titleColor: 'legacy-title', bodyColor: 'legacy-body', footerColor: 'legacy-footer',
					titleFont: { weight: 'bold' }, bodyFont: {}, footerFont: { weight: 'bold' }
				}
			},
			elements: { bar: { borderRadius: 0 } }
		};
		const before = JSON.stringify(legacy);
		const defaults = createDatax08ChartDefaults(legacy as unknown as typeof Chart.defaults);
		defaults.apply();
		defaults.apply();
		expect(legacy.font.family).toBe(DATAX08_CHART_PRESET.fontFamily);
		expect(legacy.color).toBe('#52525B');
		expect(legacy.plugins.tooltip.bodyColor).toBe('#FFFFFF');
		expect(legacy.plugins.tooltip.cornerRadius).toBe(8);
		expect(legacy.elements.bar.borderRadius).toBe(6);
		defaults.restore();
		expect(JSON.stringify(legacy)).toBe(before);
	});

	it('does not freeze inherited Datax08 defaults into local options after theme exit', () => {
		const { chart, options } = fixture();
		const defaultsFont = { family: 'Inter, sans-serif' };
		options.font = Object.assign(Object.create(defaultsFont), { size: 11 });
		const plugin = createDatax08ChartPlugin(() => true);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		defaultsFont.family = 'legacy-font';
		plugin.restore(chart);
		expect(Object.prototype.hasOwnProperty.call(options.font, 'family')).toBe(false);
		expect(options.font.family).toBe('legacy-font');
	});

	it('keeps legacy charts untouched while inactive', () => {
		const { chart, options, datasets } = fixture();
		const before = JSON.stringify({ options, datasets });
		const plugin = createDatax08ChartPlugin(() => false);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		expect(JSON.stringify({ options, datasets })).toBe(before);
	});

	it('styles chrome and bar geometry without altering semantic colors, data or callbacks', () => {
		const { chart, options, scales, datasets, callback } = fixture();
		const plugin = createDatax08ChartPlugin(() => true);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		expect(options.font).toEqual({ family: DATAX08_CHART_PRESET.fontFamily, size: 11 });
		expect(options.plugins.tooltip.backgroundColor).toBe('#0D0D0D');
		expect(options.plugins.tooltip.cornerRadius).toBe(8);
		expect(options.plugins.tooltip.callbacks.label).toBe(callback);
		expect(scales.x.options.grid.drawOnChartArea).toBe(false);
		expect(scales.y.options.grid.color).toBe('#E4E4E7');
		expect(scales.y.options.border.dash).toEqual([4, 4]);
		expect(scales.radial.options.grid.color).toBe('legacy-grid');
		expect(datasets[0].borderRadius).toBe(6);
		expect(datasets[0].backgroundColor).toBe('semantic-profit');
		expect(datasets[0].data).toEqual([12, 30]);
		expect(datasets[1].borderColor).toBe('semantic-income');
	});

	it('restores original legacy options after repeated updates and theme exit', () => {
		let active = true;
		const { chart, options, scales, datasets } = fixture();
		const before = JSON.stringify({ options, scales, datasets });
		const plugin = createDatax08ChartPlugin(() => active);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		active = false;
		plugin.restore(chart);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		expect(JSON.stringify({ options, scales, datasets })).toBe(before);
	});

	it('preserves edits made by a consumer while the preset is active', () => {
		const { chart, options } = fixture();
		const plugin = createDatax08ChartPlugin(() => true);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		options.color = 'new-legacy-color';
		plugin.restore(chart);
		expect(options.color).toBe('new-legacy-color');
	});

	it('restores current raw scale options after Chart.js normalizes them into new objects', () => {
		const { chart } = fixture();
		const mutable = chart as unknown as {
			config: { options: { scales: Record<string, unknown> } };
			scales: Record<string, { options: unknown }>;
		};
		const before = JSON.stringify(mutable.config.options.scales);
		const plugin = createDatax08ChartPlugin(() => true);
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		mutable.config.options.scales = JSON.parse(JSON.stringify(mutable.config.options.scales));
		for (const id of Object.keys(mutable.scales)) mutable.scales[id].options = mutable.config.options.scales[id];
		plugin.beforeUpdate(chart, { mode: 'none' }, {});
		mutable.config.options.scales = JSON.parse(JSON.stringify(mutable.config.options.scales));
		plugin.restore(chart);
		expect(JSON.stringify(mutable.config.options.scales)).toBe(before);
	});
});
