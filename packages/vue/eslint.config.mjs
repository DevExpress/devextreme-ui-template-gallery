import path from 'node:path';
import tsParser from '@typescript-eslint/parser';
import { defineConfig, globalIgnores } from 'eslint/config';
import spellCheckConfig from 'eslint-config-devextreme/spell-check';
import typescriptConfig from 'eslint-config-devextreme/typescript';
import i18n from 'eslint-plugin-i18n';
import vue from 'eslint-plugin-vue';
import vueA11y from 'eslint-plugin-vuejs-accessibility';
import globals from 'globals';
import vueParser from 'vue-eslint-parser';

const rootDir = import.meta.dirname;
const files = ['**/*.ts', '**/*.vue'];

const [spellCheckSeverity, spellCheckOptions] = spellCheckConfig[0].rules['spellcheck/spell-checker'];
const skipWords = [
  'Cmp',
  'commonjs',
  'Crm',
  'micromark',
  'Millis',
  'Oauth',
  'rescale',
  'Textbox',
];

export default defineConfig([
  globalIgnores(['dist/', 'build/', 'eslint.config.mjs']),
  ...spellCheckConfig,
  ...typescriptConfig.map((config) => ({ ...config, files })),
  ...vue.configs['flat/essential'],
  ...vue.configs['flat/strongly-recommended'],
  ...vueA11y.configs['flat/recommended'],
  {
    files,
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.node.json'],
        tsconfigRootDir: rootDir,
      },
      globals: globals.browser,
    },
    plugins: {
      i18n,
    },
    settings: {
      'import/resolver': {
        typescript: {
          project: path.join(rootDir, 'tsconfig.app.json'),
        },
      },
    },
    rules: {
      'spellcheck/spell-checker': [spellCheckSeverity, {
        ...spellCheckOptions,
        skipWords: [...spellCheckOptions.skipWords, ...skipWords],
      }],
      'i18n/no-russian-character': ['error', { includeIdentifier: true }],
      'import/no-extraneous-dependencies': ['error', {
        packageDir: [rootDir, path.join(rootDir, '../..')],
      }],
      'no-restricted-globals': 'off',
      'no-void': ['error', { allowAsStatement: true }],
      'no-param-reassign': ['error', { props: false }],
      '@typescript-eslint/prefer-nullish-coalescing': ['error', { ignorePrimitives: true }],
      '@typescript-eslint/no-unsafe-return': 'warn',
      'vuejs-accessibility/click-events-have-key-events': 'warn',
      'vuejs-accessibility/no-static-element-interactions': 'warn',
    },
  },
  {
    files: ['src/auth.ts'],
    rules: {
      'require-await': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['**/*.vue'],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        extraFileExtensions: ['.vue'],
        ecmaFeatures: {
          globalReturn: false,
        },
      },
    },
    rules: {
      '@typescript-eslint/no-unnecessary-type-arguments': 'off',
    },
  },
]);
