const assert = require('node:assert/strict')
const asciidoctor = require('asciidoctor')
const register = require('./extension.js')

async function convert(source, context, safe = 'safe') {
  const registry = asciidoctor.Extensions.create()
  register(registry, context)
  return asciidoctor.convert(source, { safe, extension_registry: registry })
}

async function test() {
  const header = ':octet: 42\n:diagrams: test\n\n.Packet\n[#packet.wide]\n'
  const local = header + 'bytefield::{diagrams}/packet.edn[subs=attributes]'
  const html = await convert(local)
  assert.match(html, /<svg /)
  assert.match(html, /id="packet" class="wide imageblock bytefield"/)
  assert.match(html, /<div class="title">Packet<\/div>/)
  assert.equal(html, await convert(header +
    '[bytefield]\n----\n(draw-column-headers)\n(draw-box 42)\n(draw-bottom)\n----'))

  const file = { src: { component: 'manual', module: 'ROOT' } }
  const context = {
    file,
    contentCatalog: {
      resolveResource(target, src, family) {
        assert.equal(src, file.src)
        assert.equal(family, 'example')
        if (target === 'example$packet.edn') {
          return { contents: Buffer.from('(draw-column-headers)\n(draw-box 42)\n(draw-bottom)') }
        }
      }
    }
  }
  assert.equal(await convert(header + 'bytefield::example$packet.edn[]', context), html)
  await assert.rejects(convert(local, context), /test\/packet\.edn/)
  await assert.rejects(convert(local, undefined, 'secure'), /secure/i)

  const registry = asciidoctor.Extensions.create()
  register(registry)
  console.log(await asciidoctor.convertFile('sample.adoc', {
    to_file: false,
    extension_registry: registry
  }))
}

test().catch(err => {
  console.error(err)
  process.exitCode = 1
})