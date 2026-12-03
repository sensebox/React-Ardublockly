import React, { useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import {
  clearStats,
  onChangeCode,
  workspaceName,
} from "../../../actions/workspaceActions.js";

import * as Blockly from "blockly/core";

import { createNameId } from "mnemonic-id";
import { initialXml } from "../../Blockly/initialXml.js";
import { withoutUndo } from "../../Blockly/helpers/withoutUndo.js";

import Snackbar from "../../Snackbar.jsx";
import Dialog from "../../ui/Dialog.jsx";
import ToolbarIconButton from "./ToolbarIconButton.jsx";

import Button from "@mui/material/Button";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import { faBroom } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function ResetWorkspace({ style, assessment }) {
  const dispatch = useDispatch();
  const isEmbedded = useSelector((state) => state.general.embeddedMode);

  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });

  const resetWorkspace = () => {
    const workspace = Blockly.getMainWorkspace();
    const xmlDom = Blockly.utils.xml.textToDom(initialXml);
    // clear the undo history, otherwise undo would restore the old workspace
    withoutUndo(workspace, () => {
      Blockly.Events.disable(); // https://groups.google.com/forum/#!topic/blockly/m7e3g0TC75Y
      // if events are disabled, then the workspace will be cleared AND the blocks are not in the trashcan
      try {
        Blockly.Xml.clearWorkspaceAndLoadFromXml(xmlDom, workspace);
      } finally {
        Blockly.Events.enable();
      }
    });
    workspace.options.maxBlocks = Infinity;
    dispatch(onChangeCode());
    dispatch(clearStats());
    if (!assessment) {
      dispatch(workspaceName(createNameId()));
    }
    setOpen(false);
    setSnackbar({
      open: true,
      key: Date.now(),
      message: Blockly.Msg.messages_reset_workspace_success,
    });
  };

  return (
    <div style={style}>
      {isEmbedded ? (
        <Button
          className="embedded-button embedded-button-primary"
          onClick={() => setOpen(true)}
          variant="contained"
          startIcon={<FontAwesomeIcon icon={faBroom} size="sm" />}
        >
          <span className="embedded-button-label">
            {Blockly.Msg.reset_text}
          </span>
        </Button>
      ) : (
        <ToolbarIconButton
          className="resetWorkspace"
          title={Blockly.Msg.tooltip_reset_workspace}
          onClick={() => setOpen(true)}
        >
          <FontAwesomeIcon icon={faBroom} size="xs" />
        </ToolbarIconButton>
      )}

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type="success"
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
      <Dialog
        open={open}
        maxWidth="xs"
        fullWidth
        icon={<WarningAmberRoundedIcon sx={{ color: "warning.main" }} />}
        title={Blockly.Msg.resetDialog_headline}
        content={Blockly.Msg.resetDialog_text}
        onClose={() => setOpen(false)}
        actions={
          <>
            <Button
              onClick={() => setOpen(false)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              disableElevation
              onClick={resetWorkspace}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.reset_text}
            </Button>
          </>
        }
      />
    </div>
  );
}

ResetWorkspace.propTypes = {
  style: PropTypes.object,
  assessment: PropTypes.bool,
};
