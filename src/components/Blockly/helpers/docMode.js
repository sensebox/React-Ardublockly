import * as Blockly from "blockly/core";

/**
 * Doc mode (?docMode=true): for creating examples for the documentation.
 * Single blocks that are not connected to the setup/loop block stay
 * enabled, the setup/loop block can be deleted, and the block context menu
 * can copy a block as XML for documentation pages (see docs/embedding) or
 * download it as SVG/PNG image.
 */

// Reason Blockly uses for disabling blocks that are not connected to the
// start block (Events.disableOrphans; the constant isn't exported)
const ORPHANED_BLOCK = "ORPHANED_BLOCK";

export const DOC_XML_MENU_ID = "copyDocXml";
export const DOC_SVG_MENU_ID = "saveDocSvg";
export const DOC_PNG_MENU_ID = "saveDocPng";

/**
 * Reads doc mode from the URL (?docMode=true / false) and keeps it for the
 * session, so it stays on while navigating in the app.
 * @return {boolean} true if doc mode is on
 */
export const initialDocMode = () => {
  const param = new URLSearchParams(window.location.search).get("docMode");
  if (param !== null) {
    window.sessionStorage.setItem("docMode", String(param === "true"));
  }
  return isDocMode();
};

/**
 * For code outside React (e.g. helpers). Doc mode doesn't change after the
 * page is loaded, so this matches state.general.docMode.
 * @return {boolean} true if doc mode is on
 */
export const isDocMode = () =>
  window.sessionStorage.getItem("docMode") === "true";

/**
 * Enables all blocks that were disabled because they aren't connected to
 * the start block, and makes the start block deletable (it has no context
 * menu otherwise).
 * @param {Blockly.Workspace} workspace workspace
 */
export const applyDocMode = (workspace) => {
  workspace.getAllBlocks(false).forEach((block) => {
    if (block.hasDisabledReason(ORPHANED_BLOCK)) {
      block.setDisabledReason(false, ORPHANED_BLOCK);
    }
    if (block.type === "arduino_functions") {
      block.setDeletable(true);
      block.contextMenu = true;
    }
  });
};

/**
 * XML of a single block (with the blocks inside it, without the blocks
 * below it) for documentation pages: with board and variables, without ids
 * and disabled state.
 * @param {Blockly.Block} block block
 * @param {?string} board board the example is made for
 * @return {string} XML
 */
export const blockToDocXml = (block, board) => {
  const xml = Blockly.utils.xml.createElement("xml");
  if (board) xml.setAttribute("board", board);

  // the blocks below the block are not copied
  const below = new Set(block.getNextBlock()?.getDescendants(false));
  const variables = new Map();
  block
    .getDescendants(false)
    .filter((descendant) => !below.has(descendant))
    .forEach((descendant) =>
      descendant
        .getVarModels()
        .forEach((variable) => variables.set(variable.getId(), variable)),
    );
  if (variables.size > 0) {
    xml.appendChild(Blockly.Xml.variablesToDom([...variables.values()]));
  }

  const blockDom = Blockly.Xml.blockToDom(block, true);
  [...blockDom.children]
    .filter((child) => child.nodeName.toLowerCase() === "next")
    .forEach((next) => blockDom.removeChild(next));
  [blockDom, ...blockDom.querySelectorAll("*")].forEach((element) => {
    element.removeAttribute("disabled-reasons");
    element.removeAttribute("disabled");
  });
  xml.appendChild(blockDom);

  return Blockly.Xml.domToPrettyText(xml);
};
