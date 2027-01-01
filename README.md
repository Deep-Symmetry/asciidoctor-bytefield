# asciidoctor-bytefield

Asciidoctor.js extension to render byte field diagrams as SVG.

This allows you to invoke
[bytefield-svg](https://github.com/Deep-Symmetry/bytefield-svg) to
create a byte field diagram within an AsciiDoc document by simply
creating a `bytefield` block:

```
[bytefield]
----
(draw-column-headers)
(draw-box 0x0f)
...
----
```

The [Clojure](clojure.org)-based domain specific language in which
you write your diagrams has its own
[documentation site](https://bytefield-svg.deepsymmetry.org/).

## Use with Node.js

Install the dependencies:

    npm install asciidoctor @deepsymmetry/asciidoctor-bytefield

For Asciidoctor.js 4, save this script as `convert.mjs`.

```javascript
import * as asciidoctor from 'asciidoctor';
import register from '@deepsymmetry/asciidoctor-bytefield';

const registry = asciidoctor.Extensions.create();
register(registry);

const html = await asciidoctor.convertFile('sample.adoc', {
  safe: 'safe',
  to_file: false,
  extension_registry: registry
});
console.log(html);
```

Create a file `sample.adoc` with content similar to this:

```asciidoc
# Some Document

Here is a paragraph.

.A byte field
[bytefield]
----
(draw-column-headers)
(draw-box 42)
(draw-gap "Whee!")
(draw-bottom)
----

And some more text.
```

Run the script to render the document:

    node convert.mjs >sample.html

### Reusing a diagram from a file

Save the diagram commands in `packet.edn` next to `sample.adoc`.

```clojure
(draw-column-headers)
(draw-box 42)
(draw-bottom)
```

Reference that file on a line of its own in `sample.adoc`.

```asciidoc
.A packet
bytefield::packet.edn[]
```

Asciidoctor resolves local paths relative to the document's base directory.
The macro requires file access, which is disabled in `secure` mode.
To substitute AsciiDoc attributes inside the diagram source, use
`bytefield::packet.edn[subs=attributes]`.

## Use with Antora

Install the module:

    npm install @deepsymmetry/asciidoctor-bytefield

Register the extension in your Antora playbook:

```yaml
asciidoc:
  extensions:
    - '@deepsymmetry/asciidoctor-bytefield'
```

In Antora the macro looks up a [resource ID](https://docs.antora.org/antora/latest/page/resource-id/)
in the content catalog. A bare filename selects the current module's
`examples` directory. For a page in the ROOT module, these two forms
both read `modules/ROOT/examples/packet.edn`.

```asciidoc
bytefield::packet.edn[]

bytefield::example$packet.edn[]
```

Use `bytefield::network:example$packet.edn[]` to select the `network` module.

## Acknowledgements

Thanks to [David Jencks](https://gitlab.com/djencks) for the bulk of
the wrapper code, translated with permission from his
[`antora-generic-svg-extension-plugin`](https://gitlab.com/djencks/antora-generic-svg-extension-plugin).
