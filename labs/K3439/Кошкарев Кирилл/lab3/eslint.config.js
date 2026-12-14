import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import js from '@eslint/js'
import vue from 'eslint-plugin-vue'

export default defineConfig([
  globalIgnores(['**/dist/**']),
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  { files: ['client/src/**/*.{js,vue}'], languageOptions: { globals: globals.browser } },
  { files: ['api/*.cjs', '*.js'], languageOptions: { globals: globals.node } },
])
