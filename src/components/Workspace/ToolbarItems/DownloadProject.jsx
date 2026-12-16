import React from "react";
import { useSelector } from "react-redux";

import { saveAs } from "file-saver";

import { detectWhitespacesAndReturnReadableResult } from "../../../helpers/whitespace";
import ToolbarIconButton from "./ToolbarIconButton";

import { faFileDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Blockly from "blockly/core";

export default function DownloadProject({ style }) {
  const xml = useSelector((state) => state.workspace.code.xml);
  const name = useSelector((state) => state.workspace.name);

  const downloadXmlFile = () => {
    const fileName = `${detectWhitespacesAndReturnReadableResult(
      name || "untitled",
    )}.xml`;
    const blob = new Blob([xml], { type: "text/xml" });
    saveAs(blob, fileName);
  };

  return (
    <div style={style}>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_download_project}
        className="saveBlocks"
        onClick={downloadXmlFile}
      >
        <FontAwesomeIcon icon={faFileDownload} size="xs" />
      </ToolbarIconButton>
    </div>
  );
}
