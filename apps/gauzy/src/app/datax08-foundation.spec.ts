import { CurrencyPosition, IOrganization } from '@gauzy/contracts';
import { TranslateService } from '@ngx-translate/core';
import { createInitialPersistState } from '@gauzy/ui-core/core';
import { AccountingComponent } from './pages/dashboard/accounting/accounting.component';
import { PagesComponent } from './pages/pages.component';
import { TestBed } from '@angular/core/testing';
import { NbThemeService } from '@nebular/theme';
import { firstValueFrom } from 'rxjs';
import { Chart } from 'chart.js';
import { ThemeModule } from '../../../../packages/ui-core/theme/src/lib/theme.module';

describe('Datax08 visual foundation compatibility', () => {
	afterEach(() => localStorage.clear());
	it('registers Datax08 as the actual Nebular default without removing legacy themes', async () => {
		const legacyFont = Chart.defaults.font.family;
		TestBed.configureTestingModule({ imports: [ThemeModule.forRoot()] });
		const theme = TestBed.inject(NbThemeService);
		expect((await firstValueFrom(theme.getJsTheme())).name).toBe('datax08-light');
		expect(Chart.defaults.font.family).toBe('Inter, sans-serif');
		theme.changeTheme('gauzy-dark');
		expect((await firstValueFrom(theme.getJsTheme())).name).toBe('gauzy-dark');
		expect(Chart.defaults.font.family).toBe(legacyFont);
	});
	it.each([null, 'gauzy-light', 'gauzy-dark'])('boots Datax08 for historical preference %s', (saved) => {
		localStorage.clear();
		if (saved) localStorage.setItem('themeName', saved);
		expect(createInitialPersistState().themeName).toBe('datax08-light');
	});
	it.each(['material-dark', 'corporate', 'datax08-light'])('preserves other explicit themes: %s', (saved) => {
		localStorage.clear(); localStorage.setItem('themeName', saved);
		expect(createInitialPersistState().themeName).toBe(saved);
	});
	function accounting(locale: string, currency: string, position?: CurrencyPosition) {
		const page = Object.create(AccountingComponent.prototype) as AccountingComponent;
		Object.assign(page, { translateService: { getCurrentLang: () => locale } as TranslateService,
			organization: { currency, currencyPosition: position } as IOrganization });
		return page;
	}
	it.each(['pt-BR', 'en', 'es', 'fr'])('formats in %s without changing the currency', (locale) => {
		const page = accounting(locale, 'BRL');
		expect(page.formatCurrency(1234.56)).toBe(new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(1234.56));
		expect(page.formatCurrency(-42)).toContain('-');
		expect(page.formatCurrency(0)).toContain('0');
	});
	it('retains explicit organization currency position and negative values', () => {
		expect(accounting('pt-BR', 'BRL', CurrencyPosition.RIGHT).formatCurrency(-42)).toBe('-42,00 R$');
		expect(accounting('en', 'USD', CurrencyPosition.LEFT).formatCurrency(42)).toBe('$ 42.00');
	});
	it('handles invalid language and currency data without hiding the amount', () => {
		expect(accounting('invalid_locale', 'USD').formatCurrency(2)).toBe('$2.00');
		expect(accounting('pt-BR', 'INVALID').formatCurrency(2)).toBe('2 INVALID');
	});
	it('updates its formatter when the UI language changes', () => {
		const page = accounting('en', 'EUR');
		expect(page.formatCurrency(12.5)).toBe('€12.50');
		Object.assign(page, { translateService: { getCurrentLang: () => 'fr' } });
		expect(page.formatCurrency(12.5)).toBe(new Intl.NumberFormat('fr', { style: 'currency', currency: 'EUR' }).format(12.5));
	});
	it('translates seeded reports while preserving custom organization report labels', () => {
		const page = Object.create(PagesComponent.prototype) as PagesComponent;
		expect(page.reportTranslationKey('time-activity', 'Time & Activity')).toBe('REPORT_PAGE.TIME_AND_ACTIVITY_REPORT');
		expect(page.reportTranslationKey('time-activity', 'Operação TAG08')).toBe('Operação TAG08');
		expect(page.reportTranslationKey('custom', 'Custom report')).toBe('Custom report');
	});
});
