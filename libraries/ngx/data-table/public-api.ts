export * from './data-table.types';
export * from './data-table.engine';
export * from './data-table.templates';
export * from './data-table';

import { GfkBulkActions, GfkCardDef, GfkCellDef, GfkEmptyDef, GfkHeaderCellDef, GfkRowActionsDef, GfkTableActions } from './data-table.templates';
import { GfkDataTable } from './data-table';

/** Everything needed in a template: `imports: [GFK_DATA_TABLE]`. */
export const GFK_DATA_TABLE = [GfkDataTable, GfkCellDef, GfkHeaderCellDef, GfkRowActionsDef, GfkCardDef, GfkEmptyDef, GfkTableActions, GfkBulkActions] as const;
