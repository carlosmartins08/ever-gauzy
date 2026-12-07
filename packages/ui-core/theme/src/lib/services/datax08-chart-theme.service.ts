import { Injectable, OnDestroy } from '@angular/core';
import { NbThemeService } from '@nebular/theme';
import { Chart } from 'chart.js';
import { Subscription } from 'rxjs';
import { createDatax08ChartDefaults, createDatax08ChartPlugin } from './datax08-chart-preset';

/** Instantiate once in the root ThemeModule to cover existing and future charts. */
@Injectable({ providedIn: 'root' })
export class Datax08ChartThemeService implements OnDestroy {
	private active = false;
	private readonly defaults = createDatax08ChartDefaults(Chart.defaults);
	private readonly plugin = createDatax08ChartPlugin(() => {
		// ng2-charts may register Tooltip/BarElement after the root theme service.
		if (this.active) this.defaults.apply();
		return this.active;
	});
	private readonly subscription: Subscription;

	constructor(themeService: NbThemeService) {
		Chart.register(this.plugin);
		this.subscription = themeService.getJsTheme().subscribe((theme) => {
			this.active = theme.name === 'datax08-light';
			if (this.active) this.defaults.apply();
			else this.defaults.restore();
			this.refreshCharts();
		});
	}

	ngOnDestroy(): void {
		this.subscription.unsubscribe();
		this.active = false;
		this.defaults.restore();
		this.refreshCharts();
		Chart.unregister(this.plugin);
	}

	private refreshCharts(): void {
		Object.values(Chart.instances).forEach((chart) => {
			// Restore before Chart.js builds fresh option resolvers for the new theme.
			this.plugin.restore(chart);
			chart.update('none');
		});
	}
}
