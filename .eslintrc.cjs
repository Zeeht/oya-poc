/* eslint-env node */
module.exports = {
  root: true,
  extends: ['@nuxt/eslint-config'],
  rules: {
    // Préférences projet — alignées sur les règles 4.1 du README handoff.
    'vue/multi-word-component-names': 'off',
    'vue/no-multiple-template-root': 'off',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }],
  },
}
