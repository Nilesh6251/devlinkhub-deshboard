import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['dist', 'node_modules', 'tests'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['src/pages/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@radix-ui/react-dialog',
              message: 'Use Modal or Drawer from @/components/ui instead of raw Radix Dialog.',
            },
            {
              name: '@radix-ui/react-tabs',
              message: 'Use MotionTabs from @/components/motion instead of raw Radix Tabs.',
            },
            {
              name: '@radix-ui/react-popover',
              message: 'Use shared Popover wrappers with MotionPopover.',
            },
            {
              name: '@radix-ui/react-tooltip',
              message: 'Use TooltipText or MotionTooltip instead of raw Radix Tooltip.',
            },
          ],
        },
      ],
    },
  }
);
