import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';

const noHardcodedStyles = [
  { selector: "JSXAttribute[name.name='style']", message: 'Use Tailwind classes, not inline styles.' },
  { selector: 'Literal[value=/-\\[[^\\]]+\\]/]', message: 'Use a theme token, not an arbitrary value.' },
  { selector: 'TemplateElement[value.raw=/-\\[[^\\]]+\\]/]', message: 'Use a theme token.' },
  { selector: 'Literal[value=/^#[0-9a-fA-F]{3,8}$/]', message: 'Use a theme colour, not a hex value.' },
  { selector: "ImportDeclaration[source.value=/\\.css$/]", message: 'Only main.jsx may import CSS.' },
];

const noUnsafeHtml = [
  { selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']", message: 'Show text, not HTML.' },
  { selector: 'AssignmentExpression[left.property.name=/^(inner|outer)HTML$/]', message: 'Do not set HTML.' },
  { selector: "CallExpression[callee.property.name='insertAdjacentHTML']", message: 'Do not insert HTML.' },
];

export default [
  { ignores: ['dist', '.wrangler'] },
  js.configs.recommended,
  reactHooks.configs.flat.recommended,
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: {
      'no-restricted-syntax': ['error', ...noHardcodedStyles, ...noUnsafeHtml],
      'no-unused-vars': ['error', { varsIgnorePattern: '^_' }],
      'no-eval': 'error',
      'no-implied-eval': 'error',
      'no-new-func': 'error',
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
    },
  },
  { files: ['src/main.jsx'], rules: { 'no-restricted-syntax': ['error', ...noUnsafeHtml] } },
];
