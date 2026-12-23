import React, { useState } from "react";
import { useSelector } from "react-redux";

import * as Blockly from "blockly/core";

import { saveAs } from "file-saver";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

import { detectWhitespacesAndReturnReadableResult } from "../../../helpers/whitespace";
import { workspaceToSvg, imageToBlob } from "../../Blockly/helpers/exportImage";
import ToolbarIconButton from "./ToolbarIconButton";

import { faCamera } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function Screenshot({ style }) {
  const name = useSelector((state) => state.workspace.name);
  const [anchorEl, setAnchorEl] = useState(null);

  const download = async (format) => {
    setAnchorEl(null);
    const image = await workspaceToSvg(Blockly.getMainWorkspace());
    if (!image) {
      console.warn("No blocks in workspace to screenshot");
      return;
    }
    const blob = await imageToBlob(image, format);
    const fileName = name
      ? detectWhitespacesAndReturnReadableResult(name)
      : "blockly";
    saveAs(blob, `${fileName}.${format}`);
  };

  return (
    <div style={style}>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_screenshot}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        aria-haspopup="true"
        aria-controls={anchorEl ? "screenshot-menu" : undefined}
      >
        <FontAwesomeIcon icon={faCamera} size="xs" />
      </ToolbarIconButton>
      <Menu
        id="screenshot-menu"
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
      >
        <MenuItem onClick={() => download("svg")}>
          {Blockly.Msg.screenshot_svg}
        </MenuItem>
        <MenuItem onClick={() => download("png")}>
          {Blockly.Msg.screenshot_png}
        </MenuItem>
      </Menu>
    </div>
  );
}
