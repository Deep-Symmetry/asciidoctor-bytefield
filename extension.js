'use strict'

const processor = require('bytefield-svg');  // The byte field diagram generator.

// Asciidoctor.js 4 returns promises. Antora 3 uses the synchronous API.
function withSource(source, render) {
  return source && typeof source.then === 'function' ? source.then(render) : render(source)
}

function register(registry, context) {
  function toBlock(attrs, parent, source, line_info, self) {
    const doc = parent.getDocument()
    const subs = attrs.subs
    if (subs) {
      source = doc.applySubs
        ? doc.applySubs(source, doc.resolveSubs(subs))
        : doc.applySubstitutions(source, doc.resolveSubstitutions(subs))
    }
    return withSource(source, text => render(attrs, parent, text, line_info, self))
  }

  function render(attrs, parent, source, line_info, self) {
    var svgText
    try {
      svgText = processor(source)
    } catch (err) {
      console.log(`error after ${line_info}: ${err.toString()}`)
      svgText = `error after ${line_info}: ${err.toString()}`
    }
    const idAttr = attrs.id ? ` id="${attrs.id}"` : ''
    const classAttr = attrs.role ? `${attrs.role} imageblock bytefield` : `imageblock bytefield`
    const title_el = attrs.title ? `\n<div class="title">${attrs.title}</div>` : ''
    return self.createPassBlock(
      parent,
      `<div${idAttr} class="${classAttr}">\n<div class="content">${svgText}</div>${title_el}\n</div>`,
      {}
    )
  }

  registry.block(function () {
    const self = this
    self.named('bytefield')
    self.onContext(['listing', 'literal'])
    self.process(function (parent, reader, attrs) {
      const line_info = reader.getCursor()
      var source = reader.getLines().join('\n')
      return toBlock(attrs, parent, source, line_info, self)
    })
  })

  registry.blockMacro(function () {
    const self = this
    self.named('bytefield')
    self.process(function (parent, target, attrs) {
      const doc = parent.getDocument()
      if (doc.getSafe() >= 20) { // Asciidoctor SafeMode.SECURE
        throw new Error('Cannot read bytefield files in secure mode')
      }
      let source
      if (context && context.file) {
        const resource = context.contentCatalog?.resolveResource(target, context.file.src, 'example')
        source = resource?.contents?.toString()
      } else {
        source = doc.readContents(target, { label: 'bytefield', normalize: true })
      }
      return withSource(source, text => {
        if (typeof text !== 'string') throw new Error(`Cannot read bytefield: ${target}`)
        return toBlock(attrs, parent, text, target, self)
      })
    })
  })
}

module.exports = register
// Antora calls register with the current page and its content catalog.
module.exports.register = register
