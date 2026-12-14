import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { updateProject, setDescription } from "../../../actions/projectActions";

import axios from "axios";

import Snackbar from "../../Snackbar";
import Dialog from "../../ui/Dialog";
import ToolbarIconButton from "./ToolbarIconButton";
import BoardTagSelect from "../../Pages/Gallery/BoardTagSelect";
import { toGalleryBoard } from "../../Pages/Gallery/galleryBoards";

import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";

import { faSave } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import * as Blockly from "blockly/core";

const MESSAGE_SNACKBARS = {
  PROJECT_UPDATE_SUCCESS: ["messages_PROJECT_UPDATE_SUCCESS", "success"],
  GALLERY_UPDATE_SUCCESS: ["messages_GALLERY_UPDATE_SUCCESS", "success"],
  PROJECT_UPDATE_FAIL: ["messages_PROJECT_UPDATE_FAIL", "error"],
  GALLERY_UPDATE_FAIL: ["messages_GALLERY_UPDATE_FAIL", "error"],
};

export default function SaveProject({ style, project, projectType }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const name = useSelector((state) => state.workspace.name);
  const storedDescription = useSelector((state) => state.project.description);
  const xml = useSelector((state) => state.workspace.code.xml);
  const message = useSelector((state) => state.message);
  const user = useSelector((state) => state.auth.user);
  const selectedBoard = useSelector((state) => state.board.board);

  const [menuAnchor, setMenuAnchor] = useState(null);
  // null | "description" | "saveAsOwn"
  const [dialog, setDialog] = useState(null);
  const [description, setLocalDescription] = useState(storedDescription);
  const [boards, setBoards] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });
  const prevMessage = useRef(message);

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  useEffect(() => setLocalDescription(storedDescription), [storedDescription]);

  useEffect(() => {
    if (prevMessage.current === message) return;
    prevMessage.current = message;
    const entry = MESSAGE_SNACKBARS[message.id];
    if (entry) showSnackbar(Blockly.Msg[entry[0]], entry[1]);
  }, [message]);

  const isOwner = !project || user?.email === project.creator;

  const saveProject = (type, galleryDescription, galleryBoards) => {
    const body = { xml, title: project?.title || name };
    if (type === "gallery") {
      body.description = galleryDescription;
      body.boards = galleryBoards;
    }
    axios
      .post(`${import.meta.env.VITE_BLOCKLY_API}/${type}`, body)
      .then((res) => {
        const saved = res.data[type];
        showSnackbar(Blockly.Msg.messages_PROJECT_SAVE_SUCCESS);
        navigate(`/${type}/${saved._id}`);
      })
      .catch(() => {
        showSnackbar(
          `${Blockly.Msg.messages_gallery_save_fail_1} ${
            type === "gallery" ? Blockly.Msg.save_gallery_prefix : ""
          }${Blockly.Msg.messages_gallery_save_fail_2}`,
          "error",
        );
        window.scrollTo(0, 0);
      });
  };

  const update = () => dispatch(updateProject(projectType, project._id));

  const handleClick = (e) => {
    if (project && !isOwner) {
      setDialog("saveAsOwn");
    } else if (user.blocklyRole !== "user") {
      setMenuAnchor(e.currentTarget);
    } else if (project) {
      update();
    } else {
      saveProject("project");
    }
  };

  const closeDialog = () => {
    setDialog(null);
    setLocalDescription(storedDescription);
  };

  const confirmGallery = () => {
    dispatch(setDescription(description));
    setDialog(null);
    saveProject("gallery", description, boards);
  };

  return (
    <div style={style}>
      <ToolbarIconButton
        title={
          projectType === "project"
            ? Blockly.Msg.tooltip_update_project
            : Blockly.Msg.tooltip_save_project
        }
        color="senseboxColors.blue"
        onClick={handleClick}
      >
        <FontAwesomeIcon icon={faSave} size="xs" />
      </ToolbarIconButton>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 240 } }}
      >
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            if (projectType === "project") update();
            else saveProject("project");
          }}
        >
          <ListItemIcon>
            <FolderOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {projectType === "project"
              ? Blockly.Msg.tooltip_update_project
              : Blockly.Msg.tooltip_create_project}
          </ListItemText>
        </MenuItem>
        <MenuItem
          onClick={() => {
            setMenuAnchor(null);
            if (projectType === "gallery") update();
            else {
              const board = toGalleryBoard(selectedBoard);
              setBoards(board ? [board] : []);
              setDialog("description");
            }
          }}
        >
          <ListItemIcon>
            <CollectionsOutlinedIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>
            {projectType === "gallery"
              ? Blockly.Msg.save_gallery_update
              : Blockly.Msg.save_gallery_create}
          </ListItemText>
        </MenuItem>
      </Menu>

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />

      <Dialog
        open={dialog === "description"}
        maxWidth="sm"
        fullWidth
        icon={<CollectionsOutlinedIcon />}
        title={Blockly.Msg.save_gallery_title}
        subtitle={Blockly.Msg.save_gallery_text}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={!description}
              variant="contained"
              disableElevation
              onClick={confirmGallery}
              startIcon={<SaveOutlinedIcon />}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.button_save}
            </Button>
          </>
        }
      >
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={3}
          label={Blockly.Msg.rename_label_description}
          value={description || ""}
          onChange={(e) => setLocalDescription(e.target.value)}
          sx={{ mt: 1, mb: 2 }}
        />
        <BoardTagSelect value={boards} onChange={setBoards} />
      </Dialog>

      <Dialog
        open={dialog === "saveAsOwn"}
        maxWidth="xs"
        fullWidth
        icon={<PersonOutlineIcon />}
        title={Blockly.Msg.save_own_title}
        content={Blockly.Msg.save_own_text}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={() => {
                setDialog(null);
                saveProject("project");
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.save_own_button}
            </Button>
          </>
        }
      />
    </div>
  );
}

SaveProject.propTypes = {
  style: PropTypes.object,
  project: PropTypes.object,
  projectType: PropTypes.string,
};
