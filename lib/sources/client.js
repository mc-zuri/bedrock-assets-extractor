const { existsSync, readdirSync } = require('fs')
const { join } = require('path')
const { compareVersions } = require('../pack/versions')

function clientSources (clientsDir) {
  if (!clientsDir || !existsSync(clientsDir)) return []
  return readdirSync(clientsDir)
    .map(name => /^Minecraft-(\d+\.\d+\.\d+)\.(\d+)$/.exec(name))
    .filter(Boolean)
    .map(m => ({ kind: 'client', version: m[1], build: `${m[1]}.${m[2]}`, dir: join(clientsDir, m[0], 'data') }))
    .map(s => ({
      ...s,
      hasBlocksJson: existsSync(join(s.dir, 'resource_packs', 'vanilla', 'blocks.json')) ||
        existsSync(join(s.dir, 'resourcepacks', 'vanilla', 'blocks.json'))
    }))
    .filter(s => s.hasBlocksJson || existsSync(join(s.dir, 'images', 'terrain.meta')))
    // (one of a build kept twice, as 1.26.70.3 and 1.26.70.03)
    .sort((a, b) => a.build.length - b.build.length)
    .filter((s, i, all) => all.findIndex(o => compareVersions(o.build, s.build) === 0) === i)
}

module.exports = { clientSources }
