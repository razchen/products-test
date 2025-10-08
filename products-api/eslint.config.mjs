// @ts-check
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

export default tseslint.config(
  // Global ignores
  { ignores: ['node_modules/**', 'dist/**', 'eslint.config.mjs'] },

  // Base + TS recommended (type-checked)
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,

  // Global language options
  {
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true, // or: project: ['./tsconfig.json']
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // App/source: strict
  {
    files: ['**/*.{ts,tsx}'],
    ignores: ['**/*.spec.*', '**/*.test.*', 'test/**', '**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },

  // Tests: relaxed
  {
    files: [
      '**/*.spec.{ts,tsx}',
      '**/*.test.{ts,tsx}',
      'test/**/*.{ts,tsx}',
      '**/__tests__/**/*.{ts,tsx}',
    ],
    // Uncomment if tests aren't in your tsconfig to avoid type-aware rule noise:
    // ...tseslint.configs.disableTypeChecked,
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/unbound-method': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
    },
  },

  // Prettier LAST
  eslintPluginPrettierRecommended,
);
