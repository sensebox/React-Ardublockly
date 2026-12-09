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
import { classroom as classroomTour } from "@/components/Tour";
import Tour from "reactour";

import { alpha, useTheme } from "@mui/material/styles";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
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
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

const buttonSx = { textTransform: "none", borderRadius: 2 };

// the tour starts by itself only the first time a classroom is opened
const TOUR_SEEN_KEY = "classroomTourSeen";

// a student counts as active if they changed something in the last 5 minutes
const ACTIVE_WINDOW = 5 * 60 * 1000;
const isRecentlyActive = (date) =>
  Boolean(date) && Date.now() - new Date(date).getTime() < ACTIVE_WINDOW;

// rounded, outlined table like the other cards and accordions in the app
const tableWrapperSx = {
  overflowX: "auto",
  border: 1,
  borderColor: "divider",
  borderRadius: 3,
};

const tableSx = {
  "& th": {
    bgcolor: "background.grey",
    color: "text.secondary",
    fontSize: "0.8125rem",
    fontWeight: 700,
    py: 1.25,
  },
  "& td": { py: 1.25 },
  // the outer border closes the table, so the last rows need no line
  "& tbody tr:last-of-type > td, & tbody tr:nth-last-of-type(2) > td": {
    borderBottom: 0,
  },
};

const avatarSx = {
  width: 32,
  height: 32,
  fontSize: "0.875rem",
  fontWeight: 700,
  color: "primary.main",
  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.15),
};

const projectListSx = {
  display: "flex",
  flexDirection: "column",
  gap: 1,
  bgcolor: "background.grey",
  borderRadius: 2,
  p: 1.5,
  mb: 1.5,
  ml: { sm: 7 },
};

const projectItemSx = {
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: 1.5,
  bgcolor: "background.paper",
  border: 1,
  borderColor: "divider",
  borderRadius: 2,
  px: 2,
  py: 1,
};

export default function ClassroomDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const theme = useTheme();
  const { classroomId } = useParams();

  const classroom = useSelector((state) => state.classroom.classroom);
  const progress = useSelector((state) => state.classroom.progress);
  // re-render on language change so Blockly.Msg is up to date
  const language = useSelector((state) => state.general.language);

  // null | "code" | "delete" | "addStudents" | { removeStudent }
  const [dialog, setDialog] = useState(null);
  const [nicknames, setNicknames] = useState("");
  const [expanded, setExpanded] = useState({});
  const [tourOpen, setTourOpen] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  // only a missing or foreign classroom leads back to the list; other errors
  // (e.g. network) keep the page and show a snackbar
  const load = (silent) => {
    setLoadFailed(false);
    return dispatch(getClassroom(classroomId, silent)).catch((err) => {
      const status = err?.response?.status;
      if (status === 404 || status === 403) {
        // this component unmounts, so the list shows the message
        navigate("/classroom", {
          state: { snackbar: Blockly.Msg.classroom_not_found },
        });
      } else {
        setLoadFailed(true);
        showSnackbar(classroomErrorMessage(err), "error");
      }
    });
  };

  useEffect(() => {
    load(false);
    return () => dispatch(resetClassroom());
  }, [classroomId]);

  const loaded = Boolean(classroom) && String(classroom._id) === classroomId;

  useEffect(() => {
    if (loaded && !localStorage.getItem(TOUR_SEEN_KEY)) setTourOpen(true);
  }, [loaded]);

  const closeTour = () => {
    setTourOpen(false);
    localStorage.setItem(TOUR_SEEN_KEY, "true");
  };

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

  const snackbarElement = (
    <Snackbar
      open={snackbar.open}
      message={snackbar.message}
      type={snackbar.type}
      snackbarKey={snackbar.key}
      onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
    />
  );

  if (!loaded) {
    if (!loadFailed) {
      return progress ? (
        <Box sx={{ pb: 4 }}>
          <Skeleton variant="text" width={300} height={60} />
          <Skeleton variant="rounded" height={160} sx={{ borderRadius: 3 }} />
        </Box>
      ) : null;
    }
    // the first load failed (e.g. network error)
    return (
      <Box sx={{ pb: 4 }}>
        <EmptyState
          icon={<SchoolOutlinedIcon />}
          title={Blockly.Msg.classroom_error_generic}
          action={
            <Button
              onClick={() => load(false)}
              variant="outlined"
              startIcon={<RefreshIcon />}
              data-testid="classroom-retry"
              sx={buttonSx}
            >
              {Blockly.Msg.classroom_retry}
            </Button>
          }
        />
        {snackbarElement}
      </Box>
    );
  }

  const students = classroom.students || [];

  return (
    <Box sx={{ pb: 4 }} data-tour="classroom-dashboard">
      <PageHeader
        breadcrumbs={[
          { link: "/classroom", title: Blockly.Msg.navbar_classrooms },
          { link: `/classroom/${classroomId}`, title: classroom.name },
        ]}
        icon={<SchoolOutlinedIcon />}
        title={classroom.name}
        actions={
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            <Button
              onClick={() => setTourOpen(true)}
              variant="outlined"
              startIcon={<HelpOutlineIcon />}
              data-testid="classroom-tour"
              sx={buttonSx}
            >
              {Blockly.Msg.classroom_tour}
            </Button>
            <Button
              onClick={() => load(true)}
              variant="outlined"
              startIcon={<RefreshIcon />}
              data-testid="classroom-refresh"
              data-tour="classroom-refresh"
              sx={buttonSx}
            >
              {Blockly.Msg.classroom_refresh}
            </Button>
          </Box>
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
              data-tour="classroom-code"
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
            <Box
              data-tour="classroom-code-actions"
              sx={{ display: "flex", alignItems: "center", gap: 2 }}
            >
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
            <Box data-tour="classroom-open" sx={{ flex: 1, minWidth: 240 }}>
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
              data-tour="classroom-delete"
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
              data-tour="classroom-add-students"
              sx={{ ...buttonSx, fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_students_add}
            </Button>
          }
        >
          {students.length === 0 ? (
            <Box data-tour="classroom-students">
              <EmptyState
                icon={<GroupOutlinedIcon />}
                title={Blockly.Msg.classroom_students_empty}
                sx={{ py: 3 }}
              />
            </Box>
          ) : (
            <Box sx={tableWrapperSx} data-tour="classroom-students">
              <Table data-testid="classroom-students" sx={tableSx}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: 56 }} />
                    <TableCell>{Blockly.Msg.classroom_nickname}</TableCell>
                    <TableCell align="center">
                      {Blockly.Msg.classroom_projects}
                    </TableCell>
                    <TableCell>{Blockly.Msg.classroom_last_activity}</TableCell>
                    <TableCell sx={{ width: 56 }} />
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student) => {
                    const projects = student.projects || [];
                    const hasProjects = projects.length > 0;
                    const isOpen = Boolean(expanded[student._id]);
                    const active = isRecentlyActive(student.lastActivity);
                    const toggle = () =>
                      setExpanded((e) => ({
                        ...e,
                        [student._id]: !isOpen,
                      }));
                    return (
                      <Fragment key={student._id}>
                        <TableRow
                          hover={hasProjects}
                          data-testid="classroom-student-row"
                          onClick={hasProjects ? toggle : undefined}
                          sx={{
                            cursor: hasProjects ? "pointer" : "default",
                            "& > td": { borderBottom: isOpen ? 0 : 1 },
                          }}
                        >
                          <TableCell>
                            <IconButton
                              size="small"
                              disabled={!hasProjects}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggle();
                              }}
                              aria-label={Blockly.Msg.classroom_projects}
                              aria-expanded={isOpen}
                            >
                              <KeyboardArrowDownIcon
                                sx={{
                                  transition: "transform 0.2s",
                                  transform: isOpen ? "rotate(180deg)" : "none",
                                }}
                              />
                            </IconButton>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1.5,
                              }}
                            >
                              <Avatar sx={avatarSx}>
                                {student.nickname.charAt(0).toUpperCase()}
                              </Avatar>
                              <Typography fontWeight={600}>
                                {student.nickname}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Chip
                              size="small"
                              label={projects.length}
                              color={hasProjects ? "primary" : "default"}
                              variant={hasProjects ? "filled" : "outlined"}
                              sx={{ minWidth: 36, fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              {student.lastActivity && (
                                <Tooltip
                                  title={
                                    active
                                      ? Blockly.Msg.classroom_student_active
                                      : ""
                                  }
                                >
                                  <Box
                                    data-testid="classroom-student-status"
                                    data-active={active}
                                    sx={{
                                      width: 10,
                                      height: 10,
                                      flexShrink: 0,
                                      borderRadius: "50%",
                                      bgcolor: active
                                        ? "primary.main"
                                        : "action.disabled",
                                    }}
                                  />
                                </Tooltip>
                              )}
                              <Tooltip
                                title={formatDateTime(
                                  student.lastActivity,
                                  language,
                                )}
                              >
                                <Typography
                                  component="span"
                                  variant="body2"
                                  data-testid="classroom-student-activity"
                                  sx={{
                                    color: student.lastActivity
                                      ? "text.primary"
                                      : "text.secondary",
                                    fontStyle: student.lastActivity
                                      ? "normal"
                                      : "italic",
                                  }}
                                >
                                  {formatRelativeTime(
                                    student.lastActivity,
                                    language,
                                  )}
                                </Typography>
                              </Tooltip>
                            </Box>
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip
                              title={Blockly.Msg.classroom_student_remove}
                            >
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDialog({ removeStudent: student });
                                }}
                                aria-label={
                                  Blockly.Msg.classroom_student_remove
                                }
                                sx={{
                                  color: "text.secondary",
                                  "&:hover": { color: "error.main" },
                                }}
                              >
                                <PersonRemoveOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            sx={{
                              py: 0,
                              borderBottom: isOpen ? 1 : 0,
                            }}
                          >
                            <Collapse in={isOpen} unmountOnExit>
                              <Box sx={projectListSx}>
                                {projects.map((project) => (
                                  <Box
                                    key={project._id}
                                    data-testid="classroom-student-project"
                                    sx={projectItemSx}
                                  >
                                    <ExtensionOutlinedIcon
                                      fontSize="small"
                                      sx={{ color: "primary.main" }}
                                    />
                                    <Typography
                                      fontWeight={600}
                                      sx={{ flex: 1, minWidth: 0 }}
                                      noWrap
                                    >
                                      {project.title}
                                    </Typography>
                                    <Tooltip
                                      title={formatDateTime(
                                        project.updatedAt,
                                        language,
                                      )}
                                    >
                                      <Typography
                                        component="span"
                                        variant="body2"
                                        sx={{
                                          color: "text.secondary",
                                          whiteSpace: "nowrap",
                                        }}
                                      >
                                        {formatRelativeTime(
                                          project.updatedAt,
                                          language,
                                        )}
                                      </Typography>
                                    </Tooltip>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      component={RouterLink}
                                      to={`/classroom/${classroomId}/project/${project._id}`}
                                      startIcon={<VisibilityOutlinedIcon />}
                                      sx={buttonSx}
                                    >
                                      {Blockly.Msg.classroom_project_view}
                                    </Button>
                                  </Box>
                                ))}
                              </Box>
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

      <Tour
        steps={classroomTour()}
        isOpen={tourOpen}
        onRequestClose={closeTour}
        accentColor={theme.palette.primary.main}
        rounded={12}
        className="classroom-tour"
      />

      {snackbarElement}
    </Box>
  );
}
