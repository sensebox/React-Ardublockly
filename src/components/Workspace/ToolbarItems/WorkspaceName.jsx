import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { workspaceName } from "../../../actions/workspaceActions";
import { setDescription, updateProject } from "../../../actions/projectActions";
import { updateStudentProject } from "../../../actions/classroomActions";

import Snackbar from "../../Snackbar";
import Dialog from "../../ui/Dialog";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";

import { faPen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import * as Blockly from "blockly/core";

export default function WorkspaceName({
  style,
  multiple,
  project,
  projectType,
}) {
  const dispatch = useDispatch();
  const name = useSelector((state) => state.workspace.name);
  const description = useSelector((state) => state.project.description);
  const isEmbedded = useSelector((state) => state.general.embeddedMode);
  const user = useSelector((state) => state.auth.user);

  const [open, setOpen] = useState(false);
  const [tempName, setTempName] = useState(name);
  const [tempDescription, setTempDescription] = useState(description);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });

  useEffect(() => setTempName(name), [name]);
  useEffect(() => setTempDescription(description), [description]);

  const isGallery = projectType === "gallery";

  // Only the owner may rename gallery projects; own projects and new ones are always editable
  const canEdit =
    !project ||
    !projectType ||
    projectType === "project" ||
    projectType === "classroom" ||
    (isGallery && user && user.email === project?.creator);

  const title = isGallery
    ? Blockly.Msg.rename_title_gallery
    : projectType === "project" || projectType === "classroom"
      ? Blockly.Msg.rename_title_project
      : Blockly.Msg.rename_title_new;

  const openDialog = () => {
    if (!canEdit) return;
    if (multiple) {
      dispatch(workspaceName(project.title));
      if (isGallery) dispatch(setDescription(project.description));
    }
    setOpen(true);
  };

  const closeDialog = () => {
    setOpen(false);
    setTempName(name);
    setTempDescription(description);
  };

  const renameWorkspace = () => {
    dispatch(workspaceName(tempName));
    setOpen(false);
    if (projectType === "classroom") {
      dispatch(updateStudentProject(project._id, { title: tempName })).catch(
        () =>
          setSnackbar({
            open: true,
            key: Date.now(),
            message: Blockly.Msg.classroom_save_fail,
          }),
      );
    } else if (projectType === "project" || isGallery) {
      if (isGallery) dispatch(setDescription(tempDescription));
      dispatch(updateProject(projectType, project._id));
    } else {
      setSnackbar({
        open: true,
        key: Date.now(),
        message: `${Blockly.Msg.messages_rename_success_01} ${tempName} ${Blockly.Msg.messages_rename_success_02}`,
      });
    }
  };

  return (
    <div style={style}>
      <Tooltip
        title={`${Blockly.Msg.tooltip_project_title}${name ? `: ${name}` : ""}`}
        arrow
      >
        <Box
          className={isEmbedded ? "embedded-workspace-name" : undefined}
          onClick={openDialog}
          role={canEdit ? "button" : undefined}
          data-testid="workspace-name"
          sx={
            isEmbedded
              ? { cursor: canEdit ? "pointer" : "default" }
              : {
                  minHeight: 40,
                  bgcolor: "secondary.main",
                  borderRadius: "25px",
                  display: "inline-flex",
                  alignItems: "center",
                  cursor: canEdit ? "pointer" : "default",
                  opacity: canEdit ? 1 : 0.6,
                  transition: "color 0.2s ease-in-out",
                  "&:hover": canEdit ? { color: "primary.main" } : {},
                }
          }
        >
          {name && (
            <Typography sx={{ ml: 1.5, mr: canEdit ? -0.5 : 1.5 }}>
              {name}
            </Typography>
          )}
          {canEdit && (
            <Box
              sx={{
                width: 40,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <FontAwesomeIcon icon={faPen} style={{ height: 18, width: 18 }} />
            </Box>
          )}
        </Box>
      </Tooltip>

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type="success"
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
      <Dialog
        open={open}
        maxWidth="sm"
        fullWidth
        icon={<DriveFileRenameOutlineIcon />}
        title={title}
        subtitle={
          isGallery ? Blockly.Msg.rename_text_gallery : Blockly.Msg.rename_text
        }
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={!tempName}
              variant="contained"
              disableElevation
              onClick={renameWorkspace}
              data-testid="workspace-name-save"
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.button_save}
            </Button>
          </>
        }
      >
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            if (tempName) renameWorkspace();
          }}
          sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}
        >
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.rename_label_title}
            value={tempName || ""}
            onChange={(e) => setTempName(e.target.value)}
          />
          {isGallery && (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label={Blockly.Msg.rename_label_description}
              value={tempDescription || ""}
              onChange={(e) => setTempDescription(e.target.value)}
            />
          )}
        </Box>
      </Dialog>
    </div>
  );
}

WorkspaceName.propTypes = {
  style: PropTypes.object,
  multiple: PropTypes.bool,
  project: PropTypes.object,
  projectType: PropTypes.string,
};
