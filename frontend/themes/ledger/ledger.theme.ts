// The ledger theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in ledger.settings.json and the generated ledger.settings.ts;
// change them with `astryx experimental theme editor set ledger ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {ledgerSettings} from './ledger.settings';

export const ledgerTheme = defineTheme({
  extends: ledgerSettings,
  name: 'ledger',
});
