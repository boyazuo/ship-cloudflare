import { authPlugin } from '@ship/auth';
import { i18nPlugin } from '@ship/i18n';
import type { ShipPlugin } from '@ship/plugin-sdk';

export const plugins = [authPlugin, i18nPlugin] satisfies readonly ShipPlugin[];
