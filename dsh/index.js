/**
 * Host half of dsh-hive-vessel.
 *
 * Everything the vessel does happens in the browser (lib/client.js): the page
 * subscribes to the hive bridge directly, so the host only records where that
 * bridge is. Keeping the host half is what lets `dsh plugin add` install the
 * package as a bundle and gives users one config row to edit.
 *
 * dsh 0.3 forwards a host row's config to the browser only for the top-level
 * `.volatile()` fields of the host's Schemastery `Config`; `url` and `token`
 * are declared so. dsh 0.1 passes the row's config to the browser as is and
 * needs no schema, so `Config` is omitted when Schemastery cannot be found.
 *
 * SPDX-License-Identifier: MIT
 */
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

export const name = 'hive-vessel'

/** Default bridge the hive.deepseek addon listens on. */
export const DEFAULT_URL = 'http://127.0.0.1:7925'

/**
 * Schemastery, from this package's own dependencies, else from the running
 * dsh's (a `dsh plugin add <dir>` link does not install this package's deps).
 * Undefined when neither resolves.
 */
function schemastery() {
  const bases = [import.meta.url, process.argv[1] && pathToFileURL(process.argv[1]).href].filter(Boolean)
  for (const base of bases) {
    try {
      const mod = createRequire(base)('@deepseek-ai/schemastery')
      return mod.default ?? mod
    } catch (_) { /* try the next base */ }
  }
  return undefined
}

const Schema = schemastery()

/** Bridge location, synced to the browser half (dsh 0.3). */
export const Config = Schema && Schema.object({
  url: Schema.string().default(DEFAULT_URL).volatile(),
  token: Schema.string().volatile(),
})

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ url?: string, token?: string }} [config]
 */
export function apply(ctx, config = {}) {
  const url = config.url ?? DEFAULT_URL
  ctx.logger?.('hive-vessel')?.info?.(`hive bridge: ${url}`)
}
