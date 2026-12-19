import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['build', 'node_modules', '.react-router', 'playwright-report', 'test-results', 'drizzle', 'public'] },

  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: false }],
      // React Router's redirect() and data() are thrown as Responses by design.
      '@typescript-eslint/only-throw-error': ['error', { allow: [{ from: 'lib', name: 'Response' }] }],
    },
  },

  {
    files: ['app/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-restricted-syntax': [
        'error',
        {
          // Colours come from theme.css; the sky and the share card read the
          // same palette from app/theme/palette.ts.
          selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]',
          message: 'No hex colour literals. Use a theme.css token, or STAR_TINTS from app/theme/palette.ts.',
        },
        {
          selector: 'Literal[value=/(?:^|\\s)(?:bg|text|border|fill|stroke)-\\[#[0-9a-fA-F]{3,8}\\]/]',
          message: 'No arbitrary colour utilities. Add a token to app/theme/theme.css.',
        },
      ],
    },
  },

  {
    files: ['**/*.js'],
    ...tseslint.configs.disableTypeChecked,
  },
);
