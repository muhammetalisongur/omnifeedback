import js from '@eslint/js';
import globals from 'globals';
import eslintReact from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist',
      'coverage',
      'demo',
      'playwright-report',
      'test-results',
      '*.config.{js,cjs,mjs,ts}',
      // Only TypeScript is linted (as with --ext .ts,.tsx before ESLint 9)
      '**/*.{js,cjs,mjs,cts,mts}',
      'scripts',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  // eslint-plugin-react has no release that runs on ESLint 10; @eslint-react
  // covers the same checks
  eslintReact.configs['recommended-type-checked'],
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      // Only the two classic hook rules: the React Compiler rules that
      // eslint-plugin-react-hooks 6+ adds to `recommended` are not adopted
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',

      // TypeScript strict rules - No any allowed
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
          allowDirectConstAssertionInArrowFunctions: true,
        },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
        },
      ],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/no-non-null-assertion': 'warn',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/strict-boolean-expressions': 'off',
      // Themes keep defaults for props the adapter contract marks required:
      // they only matter for JavaScript callers and custom containers, which
      // the types do not check, so they stay as a runtime safety net
      '@typescript-eslint/no-useless-default-assignment': 'off',
      '@typescript-eslint/no-confusing-void-expression': [
        'error',
        {
          ignoreArrowShorthand: true,
        },
      ],

      // React rules
      '@eslint-react/no-missing-component-display-name': 'error',
      '@eslint-react/dom-no-unsafe-target-blank': 'error',
      '@eslint-react/no-missing-key': 'error',
      '@eslint-react/jsx-no-comment-textnodes': 'warn',
      // The library supports React 18: keep forwardRef, <Context.Provider>
      // and useContext (their React 19 replacements do not exist in 18)
      '@eslint-react/no-forward-ref': 'off',
      '@eslint-react/no-context-provider': 'off',
      '@eslint-react/no-use-context': 'off',
      // Enter/exit animations follow the `status` prop by setting state in an
      // effect; the cost is one extra render per transition (see
      // IMPLEMENTATION.md, possible improvements)
      '@eslint-react/set-state-in-effect': 'off',
      // Index keys are used only for static lists (actions, skeleton rows)
      // that never reorder and have no identity of their own
      '@eslint-react/no-array-index-key': 'off',

      // General rules
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',
      eqeqeq: ['error', 'always'],
      curly: ['error', 'all'],
      'no-throw-literal': 'error',
      'prefer-promise-reject-errors': 'error',
      'no-return-await': 'error',
    },
  },
  {
    files: ['**/*.test.ts', '**/*.test.tsx', '**/*.spec.ts', '**/*.spec.tsx'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      // expect(obj.method) and mock objects pass methods around on purpose
      '@typescript-eslint/unbound-method': 'off',
    },
  }
);
