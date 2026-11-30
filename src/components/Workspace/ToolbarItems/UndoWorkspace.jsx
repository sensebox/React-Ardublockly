import React from "react";
import PropTypes from "prop-types";

import * as Blockly from "blockly/core";

import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

import { faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function UndoWorkspace({ style }) {
  const undo = () => {
    const workspace = Blockly.getMainWorkspace();
    if (!workspace) return;
    // same behaviour as the Ctrl+Z shortcut in Blockly
    workspace.hideChaff?.();
    workspace.undo(false);
  };

  return (
    <div style={style}>
      <Tooltip title={Blockly.Msg.tooltip_undo} arrow>
        {/* plain icon in the style of the AutoSave icon (SaveIcon) */}
        <IconButton
          className="undoWorkspace"
          onClick={undo}
          aria-label={Blockly.Msg.tooltip_undo}
          size="small"
          sx={{ width: "2rem", height: "2rem", p: 0, color: "primary.main" }}
        >
          <FontAwesomeIcon icon={faRotateLeft} size="lg" />
        </IconButton>
      </Tooltip>
    </div>
  );
}

UndoWorkspace.propTypes = {
  style: PropTypes.object,
};
