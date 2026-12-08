import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  createStudentProject,
  updateStudentProject,
} from "../../../actions/classroomActions";

import Snackbar from "../../Snackbar";
import ToolbarIconButton from "./ToolbarIconButton";

import { faSave } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import * as Blockly from "blockly/core";

// an open classroom project is saved at most this often while it is changed
export const CLASSROOM_AUTOSAVE_DELAY = 30 * 1000;

/**
 * Save button for students who joined a classroom (no account).
 * Without a classroom project a new one is created, otherwise it is updated.
 * Changes of an open classroom project are also saved automatically, so the
 * classroom creator sees the last change in the dashboard.
 */
export default function SaveClassroomProject({ style, project, projectType }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const name = useSelector((state) => state.workspace.name);
  const xml = useSelector((state) => state.workspace.code.xml);

  const isClassroomProject = projectType === "classroom" && Boolean(project);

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

  xmlRef.current = xml;

  const save = (silent) => {
    clearTimeout(timerRef.current);
    timerRef.current = null;
    const current = xmlRef.current;
    // auto-save only real changes, so opening a project doesn't count as one
    if (silent && current === savedXmlRef.current) return Promise.resolve();
    return dispatch(updateStudentProject(project._id, { xml: current }))
      .then(() => {
        savedXmlRef.current = current;
        if (!silent) showSnackbar(Blockly.Msg.classroom_save_success);
      })
      .catch(() => showSnackbar(Blockly.Msg.classroom_save_fail, "error"));
  };

  // auto-save: at most every CLASSROOM_AUTOSAVE_DELAY while changes happen
  useEffect(() => {
    if (!isClassroomProject || !xml || xml === savedXmlRef.current) return;
    if (!timerRef.current) {
      timerRef.current = setTimeout(() => save(true), CLASSROOM_AUTOSAVE_DELAY);
    }
  }, [xml, isClassroomProject]);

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

  const create = () =>
    dispatch(
      createStudentProject(
        name || Blockly.Msg.classroom_project_default_title,
        xml,
      ),
    )
      .then((saved) => {
        showSnackbar(Blockly.Msg.classroom_save_success);
        navigate(`/classroom/my/${saved._id}`);
      })
      .catch(() => showSnackbar(Blockly.Msg.classroom_save_fail, "error"));

  return (
    <div style={style}>
      <ToolbarIconButton
        title={Blockly.Msg.classroom_save_tooltip}
        onClick={() => (isClassroomProject ? save(false) : create())}
        data-testid="classroom-save"
      >
        <FontAwesomeIcon icon={faSave} size="xs" />
      </ToolbarIconButton>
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
