import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import * as Blockly from "blockly/core";

import {
  getStudentClassroom,
  updateStudentProject,
  deleteStudentProject,
} from "@/actions/classroomActions";
import { formatDateTime, formatRelativeTime } from "./classroomUtils";

import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Dialog from "@/components/ui/Dialog";
import LeaveClassroomDialog from "./LeaveClassroomDialog";
import Snackbar from "@/components/Snackbar";
import BlocklyPreviewGenerator from "@/components/Gallery/BlocklyPreviewGenerator";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import LogoutIcon from "@mui/icons-material/Logout";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";

const gridSx = {
  display: "grid",
  gridTemplateColumns: {
    xs: "1fr",
    sm: "repeat(2, 1fr)",
    md: "repeat(3, 1fr)",
    xl: "repeat(4, 1fr)",
  },
  gap: 3,
};

export default function StudentClassroom() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const session = useSelector((state) => state.classroom.session);
  const projects = useSelector((state) => state.classroom.studentProjects);
  const progress = useSelector((state) => state.classroom.progress);
  // re-render on language change so Blockly.Msg is up to date
  const language = useSelector((state) => state.general.language);

  // null | { rename: project } | { remove: project } | { leave: true }
  const [dialog, setDialog] = useState(null);
  const [title, setTitle] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  const load = () =>
    dispatch(getStudentClassroom()).catch(() => {
      // 401/403 end the session in the interceptor, StudentRoute redirects
    });

  useEffect(() => {
    load();
  }, [dispatch]);

  const rename = () => {
    const project = dialog.rename;
    setDialog(null);
    dispatch(updateStudentProject(project._id, { title: title.trim() }))
      .then(load)
      .catch(() => showSnackbar(Blockly.Msg.classroom_error_generic, "error"));
  };

  const remove = () => {
    const project = dialog.remove;
    setDialog(null);
    dispatch(deleteStudentProject(project._id))
      .then(load)
      .catch(() => showSnackbar(Blockly.Msg.classroom_error_generic, "error"));
  };

  if (!session) return null;

  const newButton = (
    <Button
      component={RouterLink}
      to="/"
      variant="contained"
      disableElevation
      startIcon={<AddIcon />}
      sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
    >
      {Blockly.Msg.projects_new}
    </Button>
  );

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[
          { link: "/classroom/my", title: Blockly.Msg.navbar_classroom_my },
        ]}
        icon={<SchoolOutlinedIcon />}
        title={session.classroom.name}
        subtitle={`${Blockly.Msg.classroom_my_subtitle} ${session.student.nickname}`}
        actions={
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {newButton}
            <Button
              onClick={() => setDialog({ leave: true })}
              variant="outlined"
              startIcon={<LogoutIcon />}
              data-testid="classroom-leave"
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {Blockly.Msg.navbar_classroom_leave}
            </Button>
          </Box>
        }
      />

      {progress && projects.length === 0 ? (
        <Box sx={gridSx}>
          {[0, 1, 2].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={260}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : projects.length > 0 ? (
        <Box sx={gridSx}>
          {projects.map((project) => (
            <Card
              key={project._id}
              data-testid="classroom-project-card"
              sx={{
                borderRadius: 3,
                boxShadow: 3,
                border: 1,
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
                transition: "box-shadow 0.2s ease-in-out",
                "&:hover": { boxShadow: 6 },
              }}
            >
              <CardActionArea
                component={RouterLink}
                to={`/classroom/my/${project._id}`}
                sx={{ flex: 1, display: "flex", flexDirection: "column" }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: 160,
                    bgcolor: "background.grey",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                    borderBottom: 1,
                    borderColor: "divider",
                  }}
                >
                  <BlocklyPreviewGenerator
                    xml={project.xml}
                    title={project.title}
                    maxWidth={400}
                    maxHeight={160}
                  />
                </Box>
                <CardContent sx={{ width: "100%", flex: 1 }}>
                  <Typography
                    variant="subtitle1"
                    component="h3"
                    fontWeight={600}
                    noWrap
                  >
                    {project.title}
                  </Typography>
                  <Tooltip title={formatDateTime(project.updatedAt, language)}>
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary", width: "fit-content" }}
                    >
                      {Blockly.Msg.classroom_last_activity}:{" "}
                      {formatRelativeTime(project.updatedAt, language)}
                    </Typography>
                  </Tooltip>
                </CardContent>
              </CardActionArea>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 0.5,
                  px: 2,
                  py: 1,
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                <Tooltip title={Blockly.Msg.classroom_project_rename}>
                  <IconButton
                    size="small"
                    aria-label={Blockly.Msg.classroom_project_rename}
                    onClick={() => {
                      setTitle(project.title);
                      setDialog({ rename: project });
                    }}
                  >
                    <DriveFileRenameOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title={Blockly.Msg.classroom_project_delete}>
                  <IconButton
                    size="small"
                    aria-label={Blockly.Msg.classroom_project_delete}
                    onClick={() => setDialog({ remove: project })}
                    sx={{ color: "error.dark" }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Card>
          ))}
        </Box>
      ) : (
        <EmptyState
          icon={<SchoolOutlinedIcon />}
          title={Blockly.Msg.classroom_my_empty_title}
          text={Blockly.Msg.classroom_my_empty_text}
          action={newButton}
        />
      )}

      <Dialog
        open={Boolean(dialog?.rename)}
        maxWidth="sm"
        fullWidth
        icon={<DriveFileRenameOutlineIcon />}
        title={Blockly.Msg.classroom_project_rename}
        onClose={() => setDialog(null)}
        actions={
          <>
            <Button
              onClick={() => setDialog(null)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={!title.trim()}
              variant="contained"
              disableElevation
              onClick={rename}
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
            if (title.trim()) rename();
          }}
          sx={{ pt: 1 }}
        >
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.rename_label_title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Box>
      </Dialog>

      <LeaveClassroomDialog
        open={Boolean(dialog?.leave)}
        onClose={() => setDialog(null)}
        onLeft={() => navigate("/")}
      />

      <Dialog
        open={Boolean(dialog?.remove)}
        maxWidth="xs"
        fullWidth
        icon={<DeleteOutlineIcon sx={{ color: "error.main" }} />}
        title={Blockly.Msg.classroom_project_delete}
        content={Blockly.Msg.classroom_project_delete_text}
        onClose={() => setDialog(null)}
        actions={
          <>
            <Button
              onClick={() => setDialog(null)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              disableElevation
              onClick={remove}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_project_delete}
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
