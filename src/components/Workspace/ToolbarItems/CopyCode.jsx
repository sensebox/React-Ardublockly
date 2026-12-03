import React, { useState } from "react";
import { useSelector } from "react-redux";

import { faCopy } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Blockly from "blockly/core";

import Snackbar from "../../Snackbar";
import ToolbarIconButton from "./ToolbarIconButton";

export default function CopyCode() {
  const arduino = useSelector((state) => state.workspace.code.arduino);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });

  const copyCode = () => {
    navigator.clipboard.writeText(arduino);
    setSnackbar({
      open: true,
      key: Date.now(),
      message: Blockly.Msg.messages_copy_code,
    });
  };

  return (
    <div style={{ marginRight: "5px" }}>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_copy_code}
        className="copyCode"
        onClick={copyCode}
      >
        <FontAwesomeIcon icon={faCopy} size="xs" />
      </ToolbarIconButton>
      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type="success"
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
