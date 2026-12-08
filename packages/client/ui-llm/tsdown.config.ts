/**
 * tsdown configuration for the ui-llm package.
 * Auto-generates the library entry point from src/client/*.
 */
export default {
  entry: {
    client: './src/client/index.ts',
  },
  tsconfig: './tsconfig.client.json',
  outDir: './lib',
}
