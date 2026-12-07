import { NbJSThemeOptions } from '@nebular/theme';
import { GAUZY_LIGHT } from './theme.gauzy-light';

export const DATAX08_LIGHT: NbJSThemeOptions = {
	...GAUZY_LIGHT,
	name: 'datax08-light',
	base: 'gauzy-light',
	variables: {
		...GAUZY_LIGHT.variables,
		primary: '#0d0d0d',
		fgHighlight: '#0d0d0d',
		layoutBg: '#fafafa'
	}
};
