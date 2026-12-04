# Embedding Blockly in documentation

`/embedded/docs` shows an example program as read-only blocks on documentation pages, in the language set in the URL. The documentation page sends the program to it.

- The user's own projects are neither loaded nor changed.
- There is no board selection dialog: the board comes from the `board` attribute of the XML, otherwise from the `board` URL parameter, otherwise `MCU-S2`.
- Only the blocks are shown (the same preview as in the gallery): no toolbox, toolbar, grid or background image. They are scaled down to fit the frame (never enlarged) and centered; the background is transparent.
- With `openInBlockly` (URL: `openButton=true`) an "Open in Blockly" button is shown below the blocks. It opens Blockly in a new browser tab and adds the example there as a new workspace tab, so the user's own programs stay untouched. The link is `https://blockly.sensebox.de/open#xml=…` with the XML compressed in the `#` part of the URL, so no server or share link is involved. If all 10 workspace tabs are in use, Blockly asks the user to close one first.

## Docusaurus

Copy [`BlocklyFrame.jsx`](./BlocklyFrame.jsx) into the documentation, e.g. `src/components/BlocklyFrame.jsx`, then use it in MDX:

```mdx
import BlocklyFrame from "@site/src/components/BlocklyFrame";
import exampleXml from "!!raw-loader!./examples/temperature.xml";

<BlocklyFrame xml={exampleXml} lang="en" height={500} openInBlockly />
```

| Prop            | Default                       | Description                                                     |
| --------------- | ----------------------------- | --------------------------------------------------------------- |
| `xml`           | –                             | Blockly XML of the example, as exported from Blockly            |
| `lang`          | current Docusaurus locale     | Language of the blocks: `de` or `en` (others fall back to `de`) |
| `board`         | board attribute of the XML    | Fallback board: `MCU-S2`, `MCU-EYE`, `MCU`, `MCU:MINI`          |
| `openInBlockly` | `false`                       | Show an "Open in Blockly" button below the read-only blocks     |
| `src`           | `https://blockly.sensebox.de` | Blockly instance, e.g. a staging URL                            |
| `height`        | `600`                         | Height of the iframe                                            |
| `width`         | `100%`                        | Width of the iframe                                             |

The XML can also be written inline as a template string: `xml={`<xml …>…</xml>`}`.

## Creating examples

- **Whole programs:** build the program in Blockly and save it as XML (toolbar), then use the file as `xml`.
- **Single blocks:** open Blockly with `?docMode=true`, e.g. `https://blockly.sensebox.de/?docMode=true`. Doc mode stays on for the browser tab (`?docMode=false` switches it off). In doc mode:
  - blocks that aren't connected to the setup/loop block stay enabled instead of being greyed out,
  - the setup/loop block can be deleted (right-click → delete) and isn't added back automatically,
  - right-clicking a block offers **"XML für die Doku kopieren" / "Copy XML for documentation"**. It copies only this block (with the blocks inside it, without the blocks below it) as XML with the board and used variables, ready for `xml`.

## Message protocol (for other sites)

| Direction     | Message                                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| iframe → page | `{ source: "sensebox-blockly", type: "ready" }` once it can receive an example, again after every reload         |
| page → iframe | `{ type: "load-xml", xml: "<xml …>…</xml>" }`                                                                    |
| iframe → page | `{ source: "sensebox-blockly", type: "xml-loaded" }` or `{ source: "sensebox-blockly", type: "error", message }` |

The iframe only accepts messages from the page that embeds it. Send the example after `ready` instead of waiting a fixed time after the iframe's `load` event.
