// One command for the whole release: pull main, install if needed, build, deploy, check the live site.
//
//   npm run release              does everything, without questions; stops at the first step that fails
//   npm run release -- --check   the same, but only shows what the deploy would change (nothing is uploaded)
//
// The upload itself is scripts/deploy.mjs, which also sends the changed pages to IndexNow.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const unknown = process.argv.slice(2).filter((arg) => arg !== '--check')
const started = Date.now()
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const at = (path) => resolve(root, path)

function stop(message) {
  console.error(`\n\u0007✗ ${message}`)
  process.exit(1)
}

const took = (from) => {
  const seconds = Math.round((Date.now() - from) / 1000)
  return seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
}

/** Runs one step with its output on screen; any failure ends the release. */
function step(name, command, args) {
  const from = Date.now()
  console.log(`\n▶ ${name}`)
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' })
  if (result.error) stop(`${name}: ${result.error.message}`)
  if (result.status !== 0) stop(`${name} failed. The steps after it did not run.`)
  console.log(`✓ ${name} (${took(from)})`)
}

function git(...args) {
  const result = spawnSync('git', args, { cwd: root, encoding: 'utf8' })
  if (result.status !== 0) stop(`git ${args.join(' ')}: ${(result.stderr || result.error?.message || '').trim()}`)
  return result.stdout.trim()
}

/** True when package-lock.json changed after the last install (npm keeps its own copy in node_modules). */
function needsInstall() {
  const installed = at('node_modules/.package-lock.json')
  return !existsSync(installed) || statSync(at('package-lock.json')).mtimeMs > statSync(installed).mtimeMs
}

/** Compares two live pages with the build. A warning only: the upload is already done. */
async function checkLive() {
  console.log('\n▶ Check the live site')
  for (const [url, file] of [['https://zyankov.eu/bg/', 'dist/bg/index.html'], ['https://zyankov.eu/letterwell/bg/', 'dist/letterwell/bg/index.html']]) {
    try {
      const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })
      const same = response.ok && (await response.text()) === readFileSync(at(file), 'utf8')
      console.log(same ? `✓ ${url} is the new version` : `! ${url} answered ${response.status} but differs from the build. Open it and look.`)
    } catch (error) {
      console.log(`! ${url}: ${error.message}`)
    }
  }
}

if (unknown.length) stop(`Unknown option ${unknown.join(' ')}. Use "npm run release" or "npm run release -- --check".`)
if (!existsSync(at('.env.deploy'))) stop('.env.deploy is missing. Copy .env.deploy.example and fill it in.')
const edited = git('status', '--porcelain', '--untracked-files=no')
if (edited) stop(`There are uncommitted changes; commit or discard them first:\n${edited}`)

const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
if (branch !== 'main') step(`Switch from ${branch} to main`, 'git', ['switch', 'main'])
step('Pull', 'git', ['pull', '--ff-only', 'origin', 'main'])
const ahead = git('log', '--oneline', 'origin/main..HEAD')
if (ahead) stop(`main has commits that are not on GitHub:\n${ahead}`)
console.log(`  Version: ${git('log', '-1', '--format=%h %s')}`)

// Rates, holidays and prices that need a new check. A reminder only; it never stops the release.
console.log('\n▶ Dated figures')
spawnSync(process.execPath, [at('scripts/check-data.mjs')], { cwd: root, stdio: 'inherit' })

if (needsInstall()) step('Install packages', npm, ['ci', '--no-audit', '--no-fund'])
step('Build', npm, ['run', 'build'])
// The deploy deletes from the server whatever the build does not have, so a build missing an app must not go up.
for (const file of ['index.html', 'bg/index.html', 'letterwell/index.html', 'letterwell/bg/index.html', 'calculators/index.html', 'sitemap.xml', '.htaccess']) {
  const path = at(`dist/${file}`)
  if (!existsSync(path) || statSync(path).mtimeMs < started - 1000) stop(`dist/${file} is missing or old after the build. Nothing was uploaded.`)
}

if (check) {
  step('Deploy preview', npm, ['run', 'deploy'])
  console.log(`\n\u0007Checked in ${took(started)}. Nothing was uploaded; run "npm run release" to upload.`)
} else {
  step('Deploy', npm, ['run', 'deploy', '--', '--yes'])
  await checkLive()
  console.log(`\n\u0007✓ Released in ${took(started)}.`)
}
