import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";

const DEFAULT_SRC = "https://blockly.sensebox.de";
const SOURCE = "sensebox-blockly";

/**
 * Embeds senseBox Blockly with an example program into a Docusaurus page.
 *
 * <BlocklyFrame xml={exampleXml} lang="en" />
 *
 * Shows the blocks read-only. With `openInBlockly` a button below the
 * blocks opens the example in Blockly (new browser tab, new workspace tab).
 * The iframe tells the page when it is ready, then the page sends the XML.
 * Without `lang` the current Docusaurus locale is used.
 */
const BlocklyFrame = ({
  xml,
  lang,
  board,
  openInBlockly = false,
  src = DEFAULT_SRC,
  height = 600,
  width = "100%",
  title = "senseBox Blockly",
}) => {
  const iframeRef = useRef(null);
  // Counts the "ready" messages, so the XML is sent again after a reload
  const [readyCount, setReadyCount] = useState(0);
  const { i18n } = useDocusaurusContext();
  const language = lang || i18n?.currentLocale || "de";
  const origin = new URL(src).origin;

  const url = new URL("/embedded/docs", src);
  url.searchParams.set("lang", language);
  if (board) url.searchParams.set("board", board);
  if (openInBlockly) url.searchParams.set("openButton", "true");

  // The iframe sends "ready" when it can receive the example
  // (again after every reload of the iframe)
  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data?.source !== SOURCE) return;
      if (event.data.type === "ready") setReadyCount((count) => count + 1);
      if (event.data.type === "error") {
        console.error("senseBox Blockly:", event.data.message);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origin]);

  useEffect(() => {
    if (readyCount === 0 || !xml) return;
    iframeRef.current?.contentWindow?.postMessage(
      { type: "load-xml", xml },
      origin,
    );
  }, [readyCount, xml, origin]);

  return (
    <iframe
      ref={iframeRef}
      src={url.toString()}
      width={width}
      height={height}
      title={title}
      loading="lazy"
      allow="serial; usb"
      style={{ border: "none", display: "block" }}
    />
  );
};

BlocklyFrame.propTypes = {
  /** Blockly XML of the example (as exported from Blockly) */
  xml: PropTypes.string.isRequired,
  /** Language of the blocks: "de" or "en". Default: Docusaurus locale */
  lang: PropTypes.string,
  /** Board if the XML has no board attribute: MCU-S2, MCU-EYE, MCU, MCU:MINI */
  board: PropTypes.string,
  /** Show an "Open in Blockly" button below the read-only blocks */
  openInBlockly: PropTypes.bool,
  /** Blockly instance, e.g. a staging URL. Default: https://blockly.sensebox.de */
  src: PropTypes.string,
  height: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  title: PropTypes.string,
};

export default BlocklyFrame;
