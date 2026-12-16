import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { deleteProject } from "../../../actions/projectActions";

import Snackbar from "../../Snackbar";
import Dialog from "../../ui/Dialog";
import ToolbarIconButton from "./ToolbarIconButton";

import Button from "@mui/material/Button";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";

import { faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Blockly from "blockly/core";

export default function DeleteProject({ project, projectType }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const message = useSelector((state) => state.message);
  const prevMessage = useRef(message);

  const [open, setOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });

  useEffect(() => {
    if (prevMessage.current === message) return;
    prevMessage.current = message;
    if (message.id === "PROJECT_DELETE_SUCCESS") {
      navigate(`/${projectType}`);
    } else if (message.id === "PROJECT_DELETE_FAIL") {
      setSnackbar({
        open: true,
        key: Date.now(),
        message: Blockly.Msg.messages_delete_project_failed,
      });
    }
  }, [message, navigate, projectType]);

  const confirmDelete = () => {
    setOpen(false);
    dispatch(deleteProject(projectType, project._id));
  };

  return (
    <div>
      <ToolbarIconButton
        title={Blockly.Msg.tooltip_delete_project}
        color="error.dark"
        onClick={() => setOpen(true)}
        data-testid="delete-project"
      >
        <FontAwesomeIcon icon={faTrashAlt} size="xs" />
      </ToolbarIconButton>

      <Dialog
        open={open}
        maxWidth="xs"
        fullWidth
        icon={<DeleteOutlineIcon sx={{ color: "error.main" }} />}
        title={Blockly.Msg.deleteProjectDialog_headline}
        content={Blockly.Msg.deleteProjectDialog_text}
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
              onClick={confirmDelete}
              data-testid="delete-project-confirm"
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.tooltip_delete_project}
            </Button>
          </>
        }
      />

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type="error"
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}

DeleteProject.propTypes = {
  project: PropTypes.object.isRequired,
  projectType: PropTypes.string.isRequired,
};
