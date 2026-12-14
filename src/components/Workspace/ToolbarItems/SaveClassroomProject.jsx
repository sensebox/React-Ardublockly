import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { workspaceName } from "../../../actions/workspaceActions";
import {
  createStudentProject,
  updateStudentProject,
  registerClassroomSave,
} from "../../../actions/classroomActions";
import { formatRelativeTime } from "../../Classroom/classroomUtils";

import Snackbar from "../../Snackbar";
import ToolbarIconButton from "./ToolbarIconButton";
import Dialog from "../../ui/Dialog";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";

import { faSave } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import * as Blockly from "blockly/core";

// an open classroom project is saved at most this often while it is changed
export const CLASSROOM_AUTOSAVE_DELAY = 30 * 1000;

/**
 * Save button for students who joined a classroom (no account).
 * A click opens a dialog with the project name: without a classroom project a
 * new one is created, otherwise name and blocks are saved. Changes of an open
 * classroom project are also saved automatically (without dialog), so the
 * classroom creator sees the last change in the dashboard.
 */
export default function SaveClassroomProject({ style, project, projectType }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const name = useSelector((state) => state.workspace.name);
  const xml = useSelector((state) => state.workspace.code.xml);
  const session = useSelector((state) => state.classroom.session);
  const language = useSelector((state) => state.general.language);

  const isClassroomProject = projectType === "classroom" && Boolean(project);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);
  // time of the last save, shown below the button
  const [savedAt, setSavedAt] = useState(project?.updatedAt || null);
  const [savedXml, setSavedXml] = useState(project?.xml);
  // re-render now and then so "saved 1 min ago" stays up to date
  const [, setTick] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });
  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  const xmlRef = useRef(xml);
  const savedXmlRef = useRef(project?.xml);
  const timerRef = useRef(null);
  // true once something was saved in this session: from then on an empty
  // undo stack no longer means "workspace equals the server state"
  const savedOnceRef = useRef(false);

  xmlRef.current = xml;

  const markSaved = (current, updatedAt) => {
    savedOnceRef.current = true;
    savedXmlRef.current = current;
    setSavedXml(current);
    setSavedAt(updatedAt || new Date().toISOString());
  };

  // saves the open classroom project; `newTitle` only from the dialog.
  // Resolves to true on success, false on failure (never rejects, it is also
  // called from the auto-save timer)
  const save = (silent, newTitle) => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
    const current = xmlRef.current;
    // auto-save only real changes, so opening a project doesn't count as one
    if (silent && current === savedXmlRef.current) return Promise.resolve(true);
    const data = { xml: current };
    if (newTitle) data.title = newTitle;
    return dispatch(updateStudentProject(project._id, data))
      .then((saved) => {
        markSaved(current, saved?.updatedAt);
        if (newTitle) dispatch(workspaceName(newTitle));
        if (!silent) showSnackbar(Blockly.Msg.classroom_save_success);
        return true;
      })
      .catch(() => {
        showSnackbar(Blockly.Msg.classroom_save_fail, "error");
        return false;
      });
  };

  // resolves to true on success, false on failure
  const create = (newTitle) =>
    dispatch(createStudentProject(newTitle, xmlRef.current))
      .then((saved) => {
        showSnackbar(Blockly.Msg.classroom_save_success);
        navigate(`/classroom/my/${saved._id}`);
        return true;
      })
      .catch(() => {
        showSnackbar(Blockly.Msg.classroom_save_fail, "error");
        return false;
      });

  // auto-save: at most every CLASSROOM_AUTOSAVE_DELAY while changes happen
  useEffect(() => {
    if (!isClassroomProject || !xml || xml === savedXmlRef.current) return;
    // Blockly stores the loaded project in its own format (pretty printed,
    // board attribute, start block), so it differs from project.xml. As long
    // as the student made no change (loading runs without undo), the
    // workspace xml is the saved state and nothing needs to be saved.
    // After a save, undoing back to the loaded state is a real change.
    const ws = Blockly.getMainWorkspace();
    if (!savedOnceRef.current && ws && ws.getUndoStack().length === 0) {
      savedXmlRef.current = xml;
      setSavedXml(xml);
      return;
    }
    if (!timerRef.current) {
      timerRef.current = setTimeout(() => save(true), CLASSROOM_AUTOSAVE_DELAY);
    }
  }, [xml, isClassroomProject]);

  useEffect(() => {
    if (!isClassroomProject) return undefined;
    const interval = setInterval(() => setTick((t) => t + 1), 30 * 1000);
    return () => clearInterval(interval);
  }, [isClassroomProject]);

  // leaving the classroom saves pending changes first (leaveClassroomAndSave),
  // the unmount cleanup below would run without a session/token
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    if (!isClassroomProject) return undefined;
    return registerClassroomSave(() => saveRef.current(true));
  }, [isClassroomProject]);

  // save pending changes when the project is left
  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        if (xmlRef.current !== savedXmlRef.current) {
          dispatch(
            updateStudentProject(project._id, { xml: xmlRef.current }),
          ).catch(() => {});
        }
      }
    },
    [],
  );

  const openDialog = () => {
    setTitle(
      (isClassroomProject ? project.title : name) ||
        Blockly.Msg.classroom_project_default_title,
    );
    setDialogOpen(true);
  };

  const confirm = () => {
    const newTitle = title.trim();
    setSaving(true);
    const request = isClassroomProject
      ? save(false, newTitle)
      : create(newTitle);
    // on failure the dialog stays open, so the entered title isn't lost
    request
      .then((ok) => {
        if (ok) setDialogOpen(false);
      })
      .finally(() => setSaving(false));
  };

  const hasChanges = isClassroomProject && xml && xml !== savedXml;
  const status = !isClassroomProject
    ? Blockly.Msg.classroom_save_status_new
    : hasChanges
      ? Blockly.Msg.classroom_save_status_unsaved
      : Date.now() - new Date(savedAt).getTime() < 60 * 1000
        ? Blockly.Msg.classroom_save_status_just
        : `${Blockly.Msg.classroom_save_status_saved} ${formatRelativeTime(
            savedAt,
            language,
          )}`;

  // "%1" = classroom name, "%2" = nickname
  const whereText = session
    ? Blockly.Msg.classroom_save_dialog_where
        .split(/(%1|%2)/)
        .map((part, i) =>
          part === "%1" ? (
            <strong key={i}>{session.classroom.name}</strong>
          ) : part === "%2" ? (
            <strong key={i}>{session.student.nickname}</strong>
          ) : (
            part
          ),
        )
    : null;

  return (
    <div style={style}>
      <ToolbarIconButton
        // the save status is part of the tooltip, the button has no text
        title={`${Blockly.Msg.classroom_save_tooltip} – ${status}`}
        color="senseboxColors.blue"
        onClick={openDialog}
        data-testid="classroom-save"
        // orange dot: there are changes that are not saved yet
        badge={hasChanges}
        badgeProps={{ "data-testid": "classroom-save-unsaved" }}
      >
        <FontAwesomeIcon icon={faSave} size="xs" />
      </ToolbarIconButton>

      <Dialog
        open={dialogOpen}
        maxWidth="sm"
        fullWidth
        icon={<SaveOutlinedIcon />}
        title={Blockly.Msg.classroom_save_dialog_title}
        onClose={() => setDialogOpen(false)}
        actions={
          <>
            <Button
              onClick={() => setDialogOpen(false)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={!title.trim() || saving}
              variant="contained"
              disableElevation
              onClick={confirm}
              startIcon={<SaveOutlinedIcon />}
              data-testid="classroom-save-confirm"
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
            if (title.trim() && !saving) confirm();
          }}
          sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}
        >
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.rename_label_title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            inputProps={{ "data-testid": "classroom-save-title" }}
          />
          {session && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                bgcolor: "background.grey",
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                p: 2,
              }}
            >
              <SchoolOutlinedIcon color="primary" />
              <Typography variant="body2">{whereText}</Typography>
            </Box>
          )}
        </Box>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}

SaveClassroomProject.propTypes = {
  style: PropTypes.object,
  project: PropTypes.object,
  projectType: PropTypes.string,
};
