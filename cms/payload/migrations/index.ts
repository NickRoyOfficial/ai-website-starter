import * as migration_20261128_182327_initial from './20261128_182327_initial';
import * as migration_20261128_194356_page_sections from './20261128_194356_page_sections';

export const migrations = [
  {
    up: migration_20261128_182327_initial.up,
    down: migration_20261128_182327_initial.down,
    name: '20261128_182327_initial',
  },
  {
    up: migration_20261128_194356_page_sections.up,
    down: migration_20261128_194356_page_sections.down,
    name: '20261128_194356_page_sections'
  },
];
