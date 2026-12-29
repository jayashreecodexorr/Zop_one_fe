import nextVitals from 'eslint-config-next/core-web-vitals';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

const TYPE_DECLARATIONS = {
  selector: 'TSInterfaceDeclaration, TSTypeAliasDeclaration, TSTypeLiteral',
  message: 'Declare types in a .types.ts file of the module or in src/shared/types.',
};
const TYPE_CASTS = {
  selector: 'TSAsExpression:not([typeAnnotation.typeName.name="const"]), TSNonNullExpression',
  message: 'Do not cast. Narrow the type with a check instead.',
};
const MOCK_IMPORTS = {
  group: ['@/mocks/*', '**/mocks/*'],
  message: 'Data comes from the API. Only src/mocks and the mock provider use mock data.',
};
const MODULE_INTERNALS = {
  // The Admin Panel is a folder of modules: admin/tenants, admin/platform-users, ...
  group: ['@/modules/*/*', '!@/modules/admin/*', '@/modules/admin/*/*'],
  message: "Import another module only through its index.ts ('@/modules/leads').",
};

const TOAST_IMPORTS = {
  group: ['sonner'],
  importNames: ['toast'],
  message: "Show toast messages with notify from '@/shared/utils/notify'.",
};

const restrictImports = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

export default tseslint.config(
  { ignores: ['.next/', 'node_modules/', 'public/', 'next-env.d.ts', '**/*.mjs'] },
  ...nextVitals,
  tseslint.configs.recommendedTypeChecked,
  prettier,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      'max-lines': ['error', { max: 300 }],
      'no-restricted-syntax': ['error', TYPE_DECLARATIONS, TYPE_CASTS],
      ...restrictImports(MOCK_IMPORTS, MODULE_INTERNALS, TOAST_IMPORTS),
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'function', format: ['camelCase', 'PascalCase'] },
        { selector: 'parameter', format: ['camelCase', 'PascalCase'], leadingUnderscore: 'allow' },
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE', 'PascalCase'] },
      ],
    },
  },
  { files: ['**/*.types.ts'], rules: { 'no-restricted-syntax': ['error', TYPE_CASTS] } },
  // The store needs the slices alone; a module index would pull its pages into every route
  { files: ['src/store/**/*.ts'], rules: restrictImports(MOCK_IMPORTS) },
  {
    files: ['src/shared/utils/notify.ts'],
    rules: restrictImports(MOCK_IMPORTS, MODULE_INTERNALS),
  },
  {
    files: ['src/mocks/**/*.ts', 'src/providers/mock-provider.tsx'],
    rules: restrictImports(MODULE_INTERNALS),
  },
);
