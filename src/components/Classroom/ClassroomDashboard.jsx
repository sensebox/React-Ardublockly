import React, { Fragment, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";
import * as Blockly from "blockly/core";

import {
  getClassroom,
  resetClassroom,
  updateClassroom,
  regenerateClassroomCode,
  addStudents,
  removeStudent,
  deleteClassroom,
} from "@/actions/classroomActions";
import {
  classroomErrorMessage,
  formatDateTime,
  formatRelativeTime,
  parseNicknames,
} from "./classroomUtils";

import PageHeader from "@/components/ui/PageHeader";
import SectionCard from "@/components/ui/SectionCard";
import EmptyState from "@/components/ui/EmptyState";
import Dialog from "@/components/ui/Dialog";
import Snackbar from "@/components/Snackbar";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import Switch from "@mui/material/Switch";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import RefreshIcon from "@mui/icons-material/Refresh";
import AutorenewIcon from "@mui/icons-material/Autorenew";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PersonAddAltOutlinedIcon from "@mui/icons-material/PersonAddAltOutlined";
import PersonRemoveOutlinedIcon from "@mui/icons-material/PersonRemoveOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

const buttonSx = { textTransform: "none", borderRadius: 2 };

export default function ClassroomDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { classroomId } = useParams();

  const classroom = useSelector((state) => state.classroom.classroom);
  const progress = useSelector((state) => state.classroom.progress);
  // re-render on language change so Blockly.Msg is up to date
  const language = useSelector((state) => state.general.language);

  // null | "code" | "delete" | "addStudents" | { removeStudent }
  const [dialog, setDialog] = useState(null);
  const [nicknames, setNicknames] = useState("");
  const [expanded, setExpanded] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  const load = (silent) =>
    dispatch(getClassroom(classroomId, silent)).catch(() => {
      showSnackbar(Blockly.Msg.classroom_not_found, "error");
      navigate("/classroom");
    });

  useEffect(() => {
    load(false);
    return () => dispatch(resetClassroom());
  }, [classroomId]);

  // runs a change and shows an error snackbar if it fails
  const run = (action, successText) =>
    dispatch(action)
      .then(() => successText && showSnackbar(successText))
      .catch((err) => showSnackbar(classroomErrorMessage(err), "error"));

  const closeDialog = () => {
    setDialog(null);
    setNicknames("");
  };

  const copyCode = () => {
    navigator.clipboard
      ?.writeText(classroom.code)
      .then(() => showSnackbar(Blockly.Msg.classroom_code_copied));
  };

  const confirmDelete = () => {
    closeDialog();
    dispatch(deleteClassroom(classroomId))
      .then(() => navigate("/classroom"))
      .catch((err) => showSnackbar(classroomErrorMessage(err), "error"));
  };

  if (!classroom || String(classroom._id) !== classroomId) {
    return progress ? (
      <Box sx={{ pb: 4 }}>
        <Skeleton variant="text" width={300} height={60} />
        <Skeleton variant="rounded" height={160} sx={{ borderRadius: 3 }} />
      </Box>
    ) : null;
  }

  const students = classroom.students || [];

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[
          { link: "/classroom", title: Blockly.Msg.navbar_classrooms },
          { link: `/classroom/${classroomId}`, title: classroom.name },
        ]}
        icon={<SchoolOutlinedIcon />}
        title={classroom.name}
        actions={
          <Button
            onClick={() => load(true)}
            variant="outlined"
            startIcon={<RefreshIcon />}
            data-testid="classroom-refresh"
            sx={buttonSx}
          >
            {Blockly.Msg.classroom_refresh}
          </Button>
        }
      />

      <Box sx={{ display: "grid", gap: 3 }}>
        <SectionCard
          icon={<KeyOutlinedIcon />}
          title={Blockly.Msg.classroom_code}
          subtitle={Blockly.Msg.classroom_code_text}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Typography
              data-testid="classroom-code"
              sx={{
                fontFamily: "monospace",
                fontSize: { xs: 36, sm: 48 },
                fontWeight: 700,
                letterSpacing: 8,
                color: classroom.closed ? "text.disabled" : "primary.main",
                bgcolor: "background.grey",
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                px: 3,
                py: 1,
              }}
            >
              {classroom.code}
            </Typography>
            <Tooltip title={Blockly.Msg.classroom_code_copy}>
              <IconButton
                onClick={copyCode}
                aria-label={Blockly.Msg.classroom_code_copy}
              >
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
            <Button
              variant="outlined"
              startIcon={<AutorenewIcon />}
              onClick={() => setDialog("code")}
              sx={buttonSx}
            >
              {Blockly.Msg.classroom_code_regenerate}
            </Button>
          </Box>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mt: 3,
            }}
          >
            <Box sx={{ flex: 1, minWidth: 240 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={!classroom.closed}
                    onChange={(e) =>
                      run(
                        updateClassroom(classroomId, {
                          closed: !e.target.checked,
                        }),
                      )
                    }
                    inputProps={{ "data-testid": "classroom-open-switch" }}
                  />
                }
                label={Blockly.Msg.classroom_open_switch}
              />
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", ml: 6 }}
              >
                {Blockly.Msg.classroom_open_switch_text}
              </Typography>
            </Box>
            <Button
              color="error"
              variant="outlined"
              startIcon={<DeleteOutlineIcon />}
              onClick={() => setDialog("delete")}
              sx={buttonSx}
            >
              {Blockly.Msg.classroom_delete}
            </Button>
          </Box>
        </SectionCard>

        <SectionCard
          icon={<GroupOutlinedIcon />}
          title={`${Blockly.Msg.classroom_students} (${students.length})`}
          action={
            <Button
              variant="contained"
              disableElevation
              startIcon={<PersonAddAltOutlinedIcon />}
              onClick={() => setDialog("addStudents")}
              data-testid="classroom-add-students"
              sx={{ ...buttonSx, fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_students_add}
            </Button>
          }
        >
          {students.length === 0 ? (
            <EmptyState
              icon={<GroupOutlinedIcon />}
              title={Blockly.Msg.classroom_students_empty}
              sx={{ py: 3 }}
            />
          ) : (
            <Box sx={{ overflowX: "auto" }}>
              <Table size="small" data-testid="classroom-students">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 48 }} />
                    <TableCell>{Blockly.Msg.classroom_nickname}</TableCell>
                    <TableCell align="right">
                      {Blockly.Msg.classroom_projects}
                    </TableCell>
                    <TableCell>{Blockly.Msg.classroom_last_activity}</TableCell>
                    <TableCell sx={{ width: 48 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student) => {
                    const projects = student.projects || [];
                    const isOpen = Boolean(expanded[student._id]);
                    return (
                      <Fragment key={student._id}>
                        <TableRow
                          hover
                          data-testid="classroom-student-row"
                          sx={{ "& > td": { borderBottom: isOpen ? 0 : 1 } }}
                        >
                          <TableCell>
                            <IconButton
                              size="small"
                              disabled={projects.length === 0}
                              onClick={() =>
                                setExpanded((e) => ({
                                  ...e,
                                  [student._id]: !isOpen,
                                }))
                              }
                              aria-label={Blockly.Msg.classroom_projects}
                            >
                              {isOpen ? (
                                <KeyboardArrowUpIcon />
                              ) : (
                                <KeyboardArrowDownIcon />
                              )}
                            </IconButton>
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>
                            {student.nickname}
                          </TableCell>
                          <TableCell align="right">{projects.length}</TableCell>
                          <TableCell>
                            <Tooltip
                              title={formatDateTime(
                                student.lastActivity,
                                language,
                              )}
                            >
                              <span data-testid="classroom-student-activity">
                                {formatRelativeTime(
                                  student.lastActivity,
                                  language,
                                )}
                              </span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>
                            <Tooltip
                              title={Blockly.Msg.classroom_student_remove}
                            >
                              <IconButton
                                size="small"
                                onClick={() =>
                                  setDialog({ removeStudent: student })
                                }
                                aria-label={
                                  Blockly.Msg.classroom_student_remove
                                }
                              >
                                <PersonRemoveOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell colSpan={5} sx={{ py: 0 }}>
                            <Collapse in={isOpen} unmountOnExit>
                              <Table size="small" sx={{ mb: 1 }}>
                                <TableBody>
                                  {projects.map((project) => (
                                    <TableRow key={project._id}>
                                      <TableCell sx={{ pl: 8 }}>
                                        {project.title}
                                      </TableCell>
                                      <TableCell>
                                        <Tooltip
                                          title={formatDateTime(
                                            project.updatedAt,
                                            language,
                                          )}
                                        >
                                          <span>
                                            {formatRelativeTime(
                                              project.updatedAt,
                                              language,
                                            )}
                                          </span>
                                        </Tooltip>
                                      </TableCell>
                                      <TableCell align="right">
                                        <Button
                                          size="small"
                                          component={RouterLink}
                                          to={`/classroom/${classroomId}/project/${project._id}`}
                                          startIcon={<VisibilityOutlinedIcon />}
                                          sx={buttonSx}
                                        >
                                          {Blockly.Msg.classroom_project_view}
                                        </Button>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </Collapse>
                          </TableCell>
                        </TableRow>
                      </Fragment>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          )}
        </SectionCard>
      </Box>

      <Dialog
        open={dialog === "addStudents"}
        maxWidth="sm"
        fullWidth
        icon={<PersonAddAltOutlinedIcon />}
        title={Blockly.Msg.classroom_students_add}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={parseNicknames(nicknames).length === 0}
              variant="contained"
              disableElevation
              data-testid="classroom-add-students-confirm"
              onClick={() => {
                const list = parseNicknames(nicknames);
                closeDialog();
                run(addStudents(classroomId, list));
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_button_add}
            </Button>
          </>
        }
      >
        <TextField
          autoFocus
          fullWidth
          multiline
          minRows={5}
          label={Blockly.Msg.classroom_label_nicknames}
          helperText={Blockly.Msg.classroom_nicknames_helper}
          value={nicknames}
          onChange={(e) => setNicknames(e.target.value)}
          sx={{ mt: 1 }}
        />
      </Dialog>

      <Dialog
        open={dialog === "code"}
        maxWidth="xs"
        fullWidth
        icon={<AutorenewIcon />}
        title={Blockly.Msg.classroom_code_regenerate}
        content={Blockly.Msg.classroom_code_regenerate_text}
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
                closeDialog();
                run(regenerateClassroomCode(classroomId));
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_code_regenerate}
            </Button>
          </>
        }
      />

      <Dialog
        open={Boolean(dialog?.removeStudent)}
        maxWidth="xs"
        fullWidth
        icon={<PersonRemoveOutlinedIcon sx={{ color: "error.main" }} />}
        title={`${Blockly.Msg.classroom_student_remove}: ${dialog?.removeStudent?.nickname || ""}`}
        content={Blockly.Msg.classroom_student_remove_text}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              disableElevation
              onClick={() => {
                const student = dialog.removeStudent;
                closeDialog();
                run(removeStudent(classroomId, student._id));
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_student_remove}
            </Button>
          </>
        }
      />

      <Dialog
        open={dialog === "delete"}
        maxWidth="xs"
        fullWidth
        icon={<DeleteOutlineIcon sx={{ color: "error.main" }} />}
        title={Blockly.Msg.classroom_delete}
        content={Blockly.Msg.classroom_delete_text}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              disableElevation
              data-testid="classroom-delete-confirm"
              onClick={confirmDelete}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_delete}
            </Button>
          </>
        }
      />

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type={snackbar.type}
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
      />
    </Box>
  );
}
