import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	{
		ignores: ['build/', '.svelte-kit/', 'node_modules/', 'playwright-report/', 'test-results/'],
	},
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
		},
		rules: {
			// Handlers usam `_e`/`_` de propósito para argumentos ignorados.
			'@typescript-eslint/no-unused-vars': [
				'error',
				{ argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
			],
			// Listas estáticas de conteúdo (nav, cards, slides): key não agrega e
			// a regra dispara em 12 blocos sem risco real de diffing.
			'svelte/require-each-key': 'off',
			// Hrefs vêm de dados (WhatsApp externo, JSON de conteúdo) e o site é
			// prerenderizado com base vazia: resolve() não se aplica e a regra
			// gera falso positivo em 16 links externos/derivados.
			'svelte/no-navigation-without-resolve': ['error', { ignoreLinks: true }],
		},
	},
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: { parser: ts.parser },
		},
	},
	// Módulos rune (`.svelte.ts`): o eslint-plugin-svelte já aplica o
	// svelte-eslint-parser nesses arquivos; falta apenas o sub-parser de TS.
	{
		files: ['**/*.svelte.ts'],
		languageOptions: {
			parserOptions: { parser: ts.parser },
		},
	},
);
