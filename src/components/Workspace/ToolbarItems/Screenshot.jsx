import React from "react";
import { useSelector } from "react-redux";

import * as Blockly from "blockly/core";

import { saveAs } from "file-saver";

import { detectWhitespacesAndReturnReadableResult } from "../../../helpers/whitespace";
import ToolbarIconButton from "./ToolbarIconButton";

import { faCamera } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function Screenshot({ style }) {
  const name = useSelector((state) => state.workspace.name);

  const getSvg = () => {
    const workspace = Blockly.getMainWorkspace();

    // Check if there are any blocks to screenshot
    const blocks = workspace.getTopBlocks(false);
    if (blocks.length === 0) {
      console.warn("No blocks in workspace to screenshot");
      return;
    }

    // Clone the block canvas
    const canvas = workspace.svgBlockCanvas_.cloneNode(true);

    if (canvas.children[0] !== undefined) {
      canvas.removeAttribute("transform");

      // Collect CSS styles
      let cssContent = "";
      const styleTags = document.getElementsByTagName("style");
      for (let i = 0; i < styleTags.length; i++) {
        if (/^blockly.*$/.test(styleTags[i].id)) {
          cssContent += styleTags[i].firstChild.data.replace(/\..* \./g, ".");
        }
      }
      cssContent += `.blocklyPath {
        fill-opacity: 1;
      }
      .blocklyPathDark {
        display: flex;
      }
      .blocklyPathLight {
        display: flex;
      }`;

      const css =
        '<defs><style type="text/css" xmlns="http://www.w3.org/1999/xhtml"><![CDATA[' +
        cssContent +
        "]]></style></defs>";

      // Get the actual content bounds from the cloned canvas
      // We need to temporarily add it to the DOM to get accurate measurements
      const tempSvg = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      tempSvg.style.position = "absolute";
      tempSvg.style.left = "-9999px";
      tempSvg.appendChild(canvas.cloneNode(true));
      document.body.appendChild(tempSvg);
      const contentBBox = tempSvg.getBBox();
      document.body.removeChild(tempSvg);

      // Add padding to content bounds
      const padding = 10;
      const finalX = contentBBox.x - padding;
      const finalY = contentBBox.y - padding;
      const finalWidth = contentBBox.width + padding * 2;
      const finalHeight = contentBBox.height + padding * 2;

      const content = new XMLSerializer().serializeToString(canvas);
      const xml = `<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
                  width="${finalWidth}" height="${finalHeight}" viewBox="${finalX} ${finalY} ${finalWidth} ${finalHeight}">
                  ${css}>${content}</svg>`;
      const fileName = `${detectWhitespacesAndReturnReadableResult(name)}.svg`;
      const blob = new Blob([xml], { type: "image/svg+xml;base64" });
      saveAs(blob, fileName);
    }
  };

  return (
    <div style={style}>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_screenshot}
        onClick={getSvg}
      >
        <FontAwesomeIcon icon={faCamera} size="xs" />
      </ToolbarIconButton>
    </div>
  );
}
