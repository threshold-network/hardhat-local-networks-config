import { strict as assert } from 'assert'
import { mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'fs'
import { createServer, Server } from 'http'
import { createRequire } from 'module'
import { AddressInfo } from 'net'
import { tmpdir } from 'os'
import path from 'path'
import { HttpProvider } from 'hardhat/internal/core/providers/http'
import { download } from 'hardhat/internal/util/download'

// Resolve through each parent so these checks exercise the scoped resolutions,
// even if another version of the same package is installed elsewhere.
const hardhatRequire = createRequire(require.resolve('hardhat/package.json'))
const solcRequire = createRequire(hardhatRequire.resolve('solc/package.json'))

describe('development dependency compatibility', () => {
  let directory: string
  let server: Server
  let origin: string
  let pool: any

  beforeEach(async () => {
    directory = mkdtempSync(path.join(tmpdir(), 'hardhat-dependencies-'))
    server = createServer((request, response) => {
      if (request.url === '/redirect') {
        response.writeHead(302, { Location: '/compiler' })
        response.end()
      } else if (request.url === '/compiler') {
        response.end('compiler fixture')
      } else if (request.url === '/rpc') {
        let body = ''
        request.on('data', chunk => { body += chunk })
        request.on('end', () => {
          const { id, method } = JSON.parse(body)
          response.setHeader('Content-Type', 'application/json')
          response.end(JSON.stringify({
            jsonrpc: '2.0',
            id,
            ...(method === 'eth_chainId'
              ? { result: '0x7a69' }
              : { error: { code: -32601, message: 'Method not found' } })
          }))
        })
      } else {
        response.writeHead(404)
        response.end('missing compiler')
      }
    })
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
    origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    const { Pool } = hardhatRequire('undici')
    pool = new Pool(origin)
  })

  afterEach(async () => {
    await pool.close()
    await new Promise<void>((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
    })
    rmSync(directory, { recursive: true, force: true })
  })

  it('preserves JSON-RPC results and errors through the Hardhat provider', async () => {
    const provider = new HttpProvider(`${origin}/rpc`, 'fixture', {}, 2000, pool)
    assert.equal(await provider.request({ method: 'eth_chainId' }), '0x7a69')
    await assert.rejects(
      provider.request({ method: 'unknown_method' }),
      { code: -32601, message: 'Method not found' }
    )
  })

  it('follows compiler download redirects and rejects HTTP errors', async () => {
    const compilerPath = path.join(directory, 'compiler')
    await download(`${origin}/redirect`, compilerPath, 2000)
    assert.equal(readFileSync(compilerPath, 'utf8'), 'compiler fixture')
    await assert.rejects(
      download(`${origin}/missing`, compilerPath, 2000),
      /404 received/
    )
    assert.equal(readFileSync(compilerPath, 'utf8'), 'compiler fixture')
  })

  it('extracts compiler ZIPs with the API used by Hardhat on Windows', () => {
    const AdmZip = hardhatRequire('adm-zip')
    const archive = new AdmZip()
    archive.addFile('solc.exe', Buffer.from('compiler fixture'))
    const archivePath = path.join(directory, 'compiler.zip')
    archive.writeZip(archivePath)
    const destination = path.join(directory, 'extracted')
    new AdmZip(archivePath).extractAllTo(destination)
    assert.equal(readFileSync(path.join(destination, 'solc.exe'), 'utf8'), 'compiler fixture')
  })

  it('retains solc temporary-file creation and cleanup', () => {
    const tmp = solcRequire('tmp')
    const file = tmp.fileSync({ postfix: '.smt2', tmpdir: directory })
    try {
      writeFileSync(file.name, '(check-sat)')
      assert.equal(readFileSync(file.name, 'utf8'), '(check-sat)')
    } finally {
      file.removeCallback()
    }
    assert.equal(existsSync(file.name), false)
  })

  it('formats assertion differences through the Mocha reporter', () => {
    const reporter = require('mocha/lib/reporters/base')
    const diff = reporter.generateDiff('before\n', 'after\n')
    assert.match(diff, /-before/)
    assert.match(diff, /\+after/)
  })
})
