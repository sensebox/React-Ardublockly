/**
 * Links that open a program in Blockly: /open#xml=<compressed XML>
 * The XML is compressed (deflate) and base64url-encoded in the URL hash, so
 * it never reaches a server and the link works without the backend.
 * Used by the "Open in Blockly" button of the documentation embed.
 */
export const OPEN_LINK_PATH = "/open";

// Big enough for any real project, small enough to reject garbage
export const MAX_XML_LENGTH = 1024 * 1024;

const toBase64Url = (bytes) => {
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
};

const fromBase64Url = (value) => {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64 + "===".slice((base64.length + 3) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const transform = async (bytes, stream) =>
  new Uint8Array(
    await new Response(
      new Blob([bytes]).stream().pipeThrough(stream),
    ).arrayBuffer(),
  );

/**
 * @param {string} origin origin of the Blockly instance
 * @param {string} xml Blockly XML
 * @return {Promise<string>} link that opens the XML in a new workspace tab
 */
export const createOpenLink = async (origin, xml) => {
  const compressed = await transform(
    new TextEncoder().encode(xml),
    new CompressionStream("deflate-raw"),
  );
  return `${origin}${OPEN_LINK_PATH}#xml=${toBase64Url(compressed)}`;
};

/**
 * @param {string} hash location.hash of an open link
 * @return {Promise<?string>} the XML, or null if the link contains none
 */
export const readXmlFromLink = async (hash) => {
  const value = new URLSearchParams(hash.replace(/^#/, "")).get("xml");
  if (!value) return null;
  const xml = new TextDecoder().decode(
    await transform(
      fromBase64Url(value),
      new DecompressionStream("deflate-raw"),
    ),
  );
  return xml.length > 0 && xml.length <= MAX_XML_LENGTH ? xml : null;
};
