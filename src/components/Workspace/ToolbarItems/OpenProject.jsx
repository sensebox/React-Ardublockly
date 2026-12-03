import React, { useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { clearStats } from "../../../actions/workspaceActions";
import { setBoard } from "../../../actions/boardAction";

import * as Blockly from "blockly/core";
import { ensureStartBlock } from "../../Blockly/helpers/ensureStartBlock";

import Snackbar from "../../Snackbar";
import Dialog from "../../ui/Dialog";
import ToolbarIconButton from "./ToolbarIconButton";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import FileOpenOutlinedIcon from "@mui/icons-material/FileOpenOutlined";

import { faUpload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function OpenProject({ style }) {
  const dispatch = useDispatch();
  const currentBoard = useSelector((state) => state.board.board);

  // error dialog (invalid file)
  const [error, setError] = useState(null);
  // confirmation dialog
  const [pending, setPending] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });

  const processXMLFile = () => {
    const { xmlDom, board } = pending;
    dispatch(setBoard(board));

    // Delay so the new Blockly workspace & toolbox are fully initialised
    setTimeout(() => {
      const workspace = Blockly.getMainWorkspace();
      if (!workspace) return;

      // record clearing and loading as one undo step, so a single undo
      // restores the previous program
      const previousGroup = Blockly.Events.getGroup();
      Blockly.Events.setGroup(true);
      try {
        workspace.clear();
        try {
          Blockly.Xml.domToWorkspace(xmlDom, workspace);
        } catch (e) {
          console.error("XML could not be loaded:", e);
        }

        // Ensure start block exists after loading project
        ensureStartBlock(workspace);
      } finally {
        Blockly.Events.setGroup(previousGroup || false);
      }
      dispatch(clearStats());

      setPending(null);
      setSnackbar({
        open: true,
        key: Date.now(),
        message: Blockly.Msg.xml_loaded,
      });
    }, 300);
  };

  const uploadXmlFile = (xmlFile) => {
    if (!xmlFile) return;
    if (xmlFile.type !== "text/xml") {
      setError({
        title: Blockly.Msg.no_valid_data_type_title,
        content: Blockly.Msg.no_valid_data_type_text,
      });
      return;
    }
    const reader = new FileReader();
    reader.readAsText(xmlFile);
    reader.onloadend = () => {
      try {
        const xmlDom = Blockly.utils.xml.textToDom(reader.result);
        const boardAttribute = xmlDom.getAttribute("board");
        setPending({
          xmlDom,
          board: boardAttribute || "MCU",
          oldFile: !boardAttribute,
        });
      } catch {
        setError({
          title: Blockly.Msg.no_valid_xml_title,
          content: Blockly.Msg.no_valid_xml_text,
        });
      }
    };
  };

  const boardDiffers =
    pending &&
    !pending.oldFile &&
    currentBoard &&
    pending.board.toUpperCase() !== currentBoard.toUpperCase();

  return (
    <div style={{ marginRight: "5px", ...style }}>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_open_project}
        component="label"
      >
        <input
          hidden
          accept="text/xml"
          onChange={(e) => {
            uploadXmlFile(e.target.files[0]);
            // allow selecting the same file again
            e.target.value = "";
          }}
          id="open-blocks"
          type="file"
        />
        <FontAwesomeIcon icon={faUpload} size="xs" />
      </ToolbarIconButton>

      <Dialog
        open={Boolean(pending)}
        maxWidth="sm"
        fullWidth
        icon={<FileOpenOutlinedIcon />}
        title={Blockly.Msg.dialog_title}
        onClose={() => setPending(null)}
        actions={
          <>
            <Button
              onClick={() => setPending(null)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={processXMLFile}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.button_accept}
            </Button>
          </>
        }
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {boardDiffers && (
            <Alert severity="warning" sx={{ borderRadius: 2 }}>
              {Blockly.Msg.warning_file_board}
            </Alert>
          )}
          {pending?.oldFile && (
            <Alert severity="warning" sx={{ borderRadius: 2 }}>
              {Blockly.Msg.warning_old_xml_file}
            </Alert>
          )}
          <Box component="p" sx={{ m: 0, color: "text.secondary" }}>
            {Blockly.Msg.dialog_confirm}
          </Box>
        </Box>
      </Dialog>

      <Dialog
        open={Boolean(error)}
        maxWidth="xs"
        fullWidth
        icon={<ErrorOutlineIcon sx={{ color: "error.main" }} />}
        title={error?.title}
        content={error?.content}
        onClose={() => setError(null)}
        onClick={() => setError(null)}
        button={Blockly.Msg.button_close}
      />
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

OpenProject.propTypes = {
  style: PropTypes.object,
  assessment: PropTypes.bool,
};
