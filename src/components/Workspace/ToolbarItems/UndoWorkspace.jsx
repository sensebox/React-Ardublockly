import React from "react";
import PropTypes from "prop-types";

import * as Blockly from "blockly/core";

import ToolbarIconButton from "./ToolbarIconButton";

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
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_undo}
        className="undoWorkspace"
        onClick={undo}
      >
        <FontAwesomeIcon icon={faRotateLeft} size="xs" />
      </ToolbarIconButton>
    </div>
  );
}

UndoWorkspace.propTypes = {
  style: PropTypes.object,
};
