import { defineConfig } from "tsup"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(import.meta.url)

function resolvePackageDir(pkg: string): string {
  let dir = path.dirname(require.resolve(pkg))

  for (let i = 0; i < 5; i += 1) {
    if (existsSync(path.join(dir, "package.json"))) {
      return dir
    }
    dir = path.dirname(dir)
  }

  throw new Error(`Build ApnaCrud: cannot resolve package directory for ${pkg}`)
}

function readDependencyCss(pkg: string): string {
  const pkgDir = resolvePackageDir(pkg)
  const distCssPath = path.join(pkgDir, "dist", "styles.css")

  if (existsSync(distCssPath)) {
    return readFileSync(distCssPath, "utf8")
  }

  throw new Error(
    `Build ApnaCrud: missing ${pkg}/dist/styles.css — run npm run build:deps first`
  )
}

function bundleStylesCss() {
  mkdirSync("dist", { recursive: true })

  const bundled = [
    "/* @alsocoder/apna-table */",
    readDependencyCss("@alsocoder/apna-table"),
    "/* @alsocoder/apna-form */",
    readDependencyCss("@alsocoder/apna-form"),
    "/* @alsocoder/apna-modal */",
    readDependencyCss("@alsocoder/apna-modal"),
    "/* @alsocoder/apna-toast */",
    readDependencyCss("@alsocoder/apna-toast"),
    "/* @alsocoder/apna-crud */",
    readFileSync("src/styles/apna-crud.css", "utf8"),
  ].join("\n\n")

  writeFileSync("dist/styles.css", bundled)
}

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  external: [
    "react",
    "react-dom",
    "@alsocoder/apna-table",
    "@alsocoder/apna-form",
    "@alsocoder/apna-modal",
    "@alsocoder/apna-toast",
    "@alsocoder/apna-panel",
    "react-router-dom",
  ],
  esbuildOptions(options) {
    options.banner = { js: '"use client";' }
  },
  onSuccess() {
    bundleStylesCss()
  },
})
