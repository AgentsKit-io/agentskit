import { readFile } from 'node:fs/promises'
import { defineConfig, type Options } from 'tsup'
import { sharedTsupOptions } from '../../tsup.shared'

// esbuild prints JSON as an indented object literal, which adds about 20% to the gzipped
// catalog. Ship the same data as a compact JSON string instead.
const compactCatalog: NonNullable<Options['esbuildPlugins']>[number] = {
  name: 'compact-catalog',
  setup(build) {
    build.onLoad({ filter: /[\\/]catalog[\\/]snapshot\.json$/ }, async ({ path }) => {
      const json = JSON.stringify(JSON.parse(await readFile(path, 'utf8')))
      return { contents: `export default /* @__PURE__ */ JSON.parse(${JSON.stringify(json)})`, loader: 'js' }
    })
  },
}

export default defineConfig({
  ...sharedTsupOptions,
  entry: {
    index: 'src/index.ts',
    createAdapter: 'src/createAdapter.ts',
    'cli/index': 'src/cli/index.ts',
    'catalog/index': 'src/catalog/index.ts',
    'gateway/index': 'src/gateway/index.ts',
    'langchain-bridge': 'src/langchain-bridge.ts',
  },
  clean: true,
  esbuildPlugins: [compactCatalog],
  external: ['@agentskit/core', /^@langchain\/core/],
})
