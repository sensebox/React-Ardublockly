import * as Blockly from "blockly/core";
import { BOARD_OPTIONS } from "@/components/Blockly/helpers/boardOptions";
import { MAX_XML_LENGTH } from "./xmlLink";

/**
 * Helpers for /embedded/docs, the Blockly view that is embedded as an iframe
 * into documentation pages (e.g. Docusaurus on docs.sensebox.de).
 *
 * Message protocol (window.postMessage):
 * - iframe → parent: { source: DOCS_EMBED_SOURCE, type: "ready" }
 *   sent once the iframe listens for messages (and again on reload)
 * - parent → iframe: { type: "load-xml", xml: "<xml …>…</xml>" }
 * - iframe → parent: { source: DOCS_EMBED_SOURCE, type: "xml-loaded" }
 *   or { source: DOCS_EMBED_SOURCE, type: "error", message }
 */
export const DOCS_EMBED_SOURCE = "sensebox-blockly";
export const DOCS_EMBED_LOAD_XML = "load-xml";
export const DOCS_EMBED_DEFAULT_BOARD = "MCU-S2";

const BOARDS = [...BOARD_OPTIONS.map((b) => b.value), "MCU:MINI"];

/**
 * Maps a language tag from the URL (de, en, de-DE, en_US, …) to the
 * app's language value. Unknown or missing tags fall back to German.
 * @param {?string} tag language tag
 * @return {string} "de_DE" or "en_US"
 */
export const parseDocsLanguage = (tag) =>
  tag && tag.toLowerCase().startsWith("en") ? "en_US" : "de_DE";

/**
 * @param {?string} board board value (case insensitive)
 * @return {?string} the board as stored in redux, or null if unknown
 */
export const parseDocsBoard = (board) => {
  const value = board?.trim().toUpperCase();
  return BOARDS.includes(value) ? value : null;
};

/**
 * Reads the board of a program.
 * @param {string} xml Blockly XML
 * @return {?string} the board of the XML's board attribute, or null
 * @throws if the XML can't be parsed
 */
export const getXmlBoard = (xml) =>
  parseDocsBoard(Blockly.utils.xml.textToDom(xml).getAttribute("board"));

/**
 * Validates a load-xml message.
 * @param {*} data message data
 * @return {?string} the XML string, or null if the message is not a load-xml message
 */
export const getXmlFromMessage = (data) => {
  if (!data || typeof data !== "object") return null;
  if (data.type !== DOCS_EMBED_LOAD_XML) return null;
  if (typeof data.xml !== "string") return null;
  if (data.xml.length === 0 || data.xml.length > MAX_XML_LENGTH) return null;
  return data.xml;
};

/**
 * Sends a message to the embedding page. The messages contain no user data,
 * so they can be sent to any origin. Outside an iframe window.parent is the
 * window itself, which ignores these messages.
 * @param {string} type message type
 * @param {object} payload additional fields
 */
export const postToParent = (type, payload = {}) => {
  window.parent.postMessage(
    { source: DOCS_EMBED_SOURCE, type, ...payload },
    "*",
  );
};
