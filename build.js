import fs from 'fs'
import path from 'path'
import * as esbuild from 'esbuild'
import { sassPlugin } from 'esbuild-sass-plugin'
import postcss from 'postcss'
import autoprefixer from 'autoprefixer'
import postcssModules from 'postcss-modules'
import { solidPlugin } from 'esbuild-plugin-solid'
const packageJson = (await import('./package.json', { with: { type: 'json' } })).default

/** @type {esbuild.BuildOptions} */
const config = {
  entryPoints: ['src/index.tsx', 'src/index.html'],
  bundle: true,
  jsx: 'automatic',
  define: {
    'VERSION': JSON.stringify(packageJson.version),
  },
  loader: {
    '.ttf': 'file',
    '.woff': 'file',
    '.woff2': 'file',
    '.webp': 'file',
    '.png': 'file',
    '.jpg': 'file',
    '.svg': 'dataurl',
    '.mp3': 'file',
    '.txt': 'file',
    '.csv': 'file',
    '.html': 'copy'
  },
  outdir: 'docs',
  minify: process.env.NODE_ENV !== 'watch' && process.env.NODE_ENV !== 'serve',
  treeShaking: process.env.NODE_ENV !== 'watch' && process.env.NODE_ENV !== 'serve',
  sourcemap: process.env.NODE_ENV === 'watch' && process.env.NODE_ENV !== 'serve' ? 'inline' : false,
  plugins: [
    solidPlugin(),
    sassPlugin({
      filter: /\.module\.scss$/,
      async transform(source, _, from) {
        let cssModule;
        const { css } = (await postcss(autoprefixer, postcssModules({
          getJSON: (_, json) => cssModule = JSON.stringify(json, null, 2)
        })).process(source, { from }))
        return {
          contents: css,
          pluginData: { exports: cssModule },
          loader: 'js'
        }
      },
    }),
    sassPlugin({
      filter: /\.scss$/,
      async transform(source, _, from) {
        return (await postcss(autoprefixer).process(source, { from })).css
      },
    }),
  ],
}

if (process.env.NODE_ENV === 'watch') {
  await (await esbuild.context(config)).watch({})
}
else if (process.env.NODE_ENV === 'serve') {
  let port = 8000;
  console.log(`Serving cunt on port: ${port}`)
  await (await esbuild.context(config)).serve({ port })
}
else {
  await esbuild.build(config)
}
