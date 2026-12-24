import type { Linter } from 'eslint'
import prettierConfig from 'eslint-config-prettier'
import i18next from 'eslint-plugin-i18next'
import perfectionist from 'eslint-plugin-perfectionist'
import prettierPlugin from 'eslint-plugin-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tsEslint from 'typescript-eslint'

const commonRules: Linter.RulesRecord = {
  'no-console': 'warn', // enable console logs, but as warnings
  'no-unreachable': 'error', // disallow unreachable code after return, throw, continue, and break statements
  'no-self-assign': 'error', // disallow assignments where both sides are exactly the same, like foo=foo
  'no-extra-boolean-cast': 'error', // disallow unnecessary boolean checks
  'no-multiple-empty-lines': ['warn', { max: 2 }], // limit consecutive empty lines to 2
  'no-empty': ['error'], // disallow empty block statements, but allow empty catch blocks
  'no-unused-vars': 'off', // disallow unused variables (need to turn off for @typescript-eslint/no-unused-vars)
  'no-duplicate-imports': 'error', // disallow duplicate imports
  'no-var': 'error', // disallow usage of var, prefer let/const
  'prefer-const': 'error', // suggest using const if a variable is never reassigned after declared
  'arrow-body-style': ['error', 'always'], // require braces around arrow function bodies
  'arrow-parens': ['error', 'always'], // require parentheses around arrow function arguments
  eqeqeq: ['error', 'always'], // require the use of === and !==
  curly: ['error', 'all'], // require curly braces for all control statements
  'block-spacing': ['error', 'always'], // enforce consistent spacing inside single-line blocks
  'comma-dangle': ['error', 'never'], // require or disallow trailing commas
  'comma-spacing': ['error', { before: false, after: true }], // enforce consistent spacing before and after commas
  'key-spacing': ['error', { beforeColon: false, afterColon: true }], // enforce consistent spacing between keys and values in object literals
  'space-before-blocks': ['error', 'always'], // enforce consistent spacing before blocks
  'space-infix-ops': 'error', // require spacing around operators
  'padding-line-between-statements': [
    // sort blocks
    'error',
    { blankLine: 'always', prev: '*', next: 'return' },
    { blankLine: 'always', prev: '*', next: 'function' },
    { blankLine: 'any', prev: 'const', next: 'const' },
    { blankLine: 'always', prev: ['block', 'block-like'], next: '*' },
    { blankLine: 'always', prev: '*', next: ['block', 'block-like'] }
  ],
  'perfectionist/sort-imports': [
    // sort imports
    'error',
    {
      type: 'alphabetical',
      order: 'asc',
      ignoreCase: true,
      specialCharacters: 'keep',
      newlinesBetween: 1,
      groups: ['react', 'api', 'store', 'types', 'utils', 'assets', 'uikit', 'external'],
      customGroups: [
        // custom grouping of imports by path patterns
        {
          groupName: 'react',
          elementNamePattern: ['^react$', '^react-.+']
        },
        {
          groupName: 'api',
          elementNamePattern: ['.*/api$', '@/api']
        },
        {
          groupName: 'store',
          elementNamePattern: ['.*/store$']
        },
        {
          groupName: 'types',
          elementNamePattern: ['.*/types$', '@/types']
        },
        {
          groupName: 'assets',
          elementNamePattern: ['@/assets']
        },
        {
          groupName: 'uikit',
          elementNamePattern: ['@/shared/ui']
        },
        {
          groupName: 'utils',
          elementNamePattern: [
            '@/application',
            '@/composables',
            '@/entities',
            '@/features',
            '@/helpers',
            '@/utils',
            '@/widgets'
          ]
        }
      ]
    }
  ],
  'perfectionist/sort-named-imports': [
    // sort by name in multiple imports
    'error',
    {
      type: 'alphabetical',
      order: 'asc'
    }
  ],
  '@typescript-eslint/no-explicit-any': 'error', // disallow Any type
  '@typescript-eslint/no-unused-vars': 'error', // disallow unused variables
  '@typescript-eslint/ban-ts-comment': 'warn', // warn when using @ts-<directive> comments
  '@typescript-eslint/no-unused-expressions': 'warn', // disallow unused expressions
  '@typescript-eslint/no-non-null-asserted-optional-chain': 'error'
}

export default defineConfig([
  globalIgnores(['dist/**/*', 'dev-dist/**/*', 'coverage/**/*', 'playwright-report/**/*', 'stats/**/*', 'public/**/*']),
  ...tsEslint.configs.recommended,
  {
    files: ['**/*.{js,ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser
      },
      parserOptions: {
        parser: tsEslint.parser
      }
    },
    plugins: {
      '@typescript-eslint': tsEslint.plugin,
      perfectionist,
      prettier: prettierPlugin
    },
    rules: {
      ...prettierConfig.rules,
      ...commonRules
    }
  },
  {
    files: ['src/**/*.{ts,tsx}'], // not tests/e2e: Playwright's `use` is not a hook
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn'
    }
  },
  // i18n: no hard-coded UI text in JSX. Missing keys are caught by locales.spec.ts (same keys in every language) and by tests.
  {
    files: ['src/**/*.tsx'],
    ignores: ['**/*.spec.tsx'],
    plugins: { i18next },
    rules: {
      'i18next/no-literal-string': ['error', { mode: 'jsx-text-only' }]
    }
  }
] as Linter.Config[])
