import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useLocation, useNavigate } from "react-router-dom";
import * as Blockly from "blockly/core";

import { getClassrooms, createClassroom } from "@/actions/classroomActions";
import {
  classroomErrorMessage,
  formatRelativeTime,
  parseNicknames,
} from "./classroomUtils";

import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Dialog from "@/components/ui/Dialog";
import Snackbar from "@/components/Snackbar";
import { classroomList as classroomListTour } from "@/components/Tour";
import Tour from "reactour";

import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import SchoolOutlinedIcon from "@mui/icons-material/SchoolOutlined";
import KeyOutlinedIcon from "@mui/icons-material/KeyOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

// the tour starts by itself only on the first visit of this page
const TOUR_SEEN_KEY = "classroomListTourSeen";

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

export default function ClassroomList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();

  const classrooms = useSelector((state) => state.classroom.classrooms);
  const progress = useSelector((state) => state.classroom.progress);
  // re-render on language change so Blockly.Msg is up to date
  const language = useSelector((state) => state.general.language);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [nicknames, setNicknames] = useState("");
  const [saving, setSaving] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });

  const showSnackbar = (text, type = "success") =>
    setSnackbar({ open: true, key: Date.now(), message: text, type });

  useEffect(() => {
    dispatch(getClassrooms())
      .catch(() => showSnackbar(Blockly.Msg.classroom_error_generic, "error"))
      // start the tour once the list is there, so it points at the right elements
      .finally(() => {
        if (!localStorage.getItem(TOUR_SEEN_KEY)) setTourOpen(true);
      });
  }, [dispatch]);

  // message from a page that redirected here (e.g. classroom not found)
  useEffect(() => {
    const message = location.state?.snackbar;
    if (!message) return;
    showSnackbar(message, "error");
    // clear it so it doesn't show again on reload or back navigation
    navigate(location.pathname, { replace: true, state: null });
  }, [location.state]);

  const closeTour = () => {
    setTourOpen(false);
    localStorage.setItem(TOUR_SEEN_KEY, "true");
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setName("");
    setNicknames("");
  };

  const create = () => {
    setSaving(true);
    dispatch(createClassroom(name.trim(), parseNicknames(nicknames)))
      .then((classroom) => navigate(`/classroom/${classroom._id}`))
      .catch((err) => showSnackbar(classroomErrorMessage(err), "error"))
      .finally(() => setSaving(false));
  };

  const newButton = (
    <Button
      onClick={() => setDialogOpen(true)}
      variant="contained"
      disableElevation
      startIcon={<AddIcon />}
      data-testid="classroom-new"
      data-tour="classroom-new"
      sx={{ textTransform: "none", fontWeight: 600, borderRadius: 2 }}
    >
      {Blockly.Msg.classroom_new}
    </Button>
  );

  return (
    <Box sx={{ pb: 4 }} data-tour="classroom-list">
      <PageHeader
        breadcrumbs={[
          { link: "/classroom", title: Blockly.Msg.navbar_classrooms },
        ]}
        icon={<SchoolOutlinedIcon />}
        title={Blockly.Msg.navbar_classrooms}
        subtitle={Blockly.Msg.classroom_list_subtitle}
        actions={
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            <Button
              onClick={() => setTourOpen(true)}
              variant="outlined"
              startIcon={<HelpOutlineIcon />}
              data-testid="classroom-list-tour"
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {Blockly.Msg.classroom_tour}
            </Button>
            {newButton}
          </Box>
        }
      />

      <Box data-tour="classroom-list-content">
        {progress && classrooms.length === 0 ? (
          <Box sx={gridSx}>
            {[0, 1, 2].map((i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={150}
                sx={{ borderRadius: 3 }}
              />
            ))}
          </Box>
        ) : classrooms.length > 0 ? (
          <Box sx={gridSx}>
            {classrooms.map((classroom) => (
              <Card
                key={classroom._id}
                data-testid="classroom-card"
                sx={{
                  borderRadius: 3,
                  boxShadow: 3,
                  border: 1,
                  borderColor: "divider",
                  transition: "box-shadow 0.2s ease-in-out",
                  "&:hover": { boxShadow: 6 },
                }}
              >
                <CardActionArea
                  component={RouterLink}
                  to={`/classroom/${classroom._id}`}
                  sx={{ height: "100%" }}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 1.5,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        component="h3"
                        fontWeight={600}
                        noWrap
                        sx={{ flex: 1 }}
                      >
                        {classroom.name}
                      </Typography>
                      {classroom.closed && (
                        <Chip
                          size="small"
                          label={Blockly.Msg.classroom_closed}
                          color="default"
                        />
                      )}
                    </Box>
                    <Chip
                      icon={<KeyOutlinedIcon />}
                      label={classroom.code}
                      variant="outlined"
                      sx={{
                        fontFamily: "monospace",
                        fontWeight: 600,
                        letterSpacing: 2,
                        mb: 1.5,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {classroom.studentCount}{" "}
                      {Blockly.Msg.classroom_students_count} ·{" "}
                      {classroom.projectCount}{" "}
                      {Blockly.Msg.classroom_projects_count}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary" }}
                    >
                      {Blockly.Msg.classroom_last_activity}:{" "}
                      {formatRelativeTime(classroom.lastActivity, language)}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        ) : (
          <EmptyState
            icon={<SchoolOutlinedIcon />}
            title={Blockly.Msg.classroom_empty_title}
            text={Blockly.Msg.classroom_empty_text}
            action={newButton}
          />
        )}
      </Box>

      <Dialog
        open={dialogOpen}
        maxWidth="sm"
        fullWidth
        icon={<SchoolOutlinedIcon />}
        title={Blockly.Msg.classroom_new}
        subtitle={Blockly.Msg.classroom_create_text}
        onClose={closeDialog}
        actions={
          <>
            <Button onClick={closeDialog} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              disabled={!name.trim() || saving}
              variant="contained"
              disableElevation
              onClick={create}
              data-testid="classroom-create"
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.classroom_button_create}
            </Button>
          </>
        }
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.classroom_label_name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            inputProps={{ "data-testid": "classroom-name-input" }}
          />
          <TextField
            fullWidth
            multiline
            minRows={5}
            label={Blockly.Msg.classroom_label_nicknames}
            helperText={Blockly.Msg.classroom_nicknames_helper}
            value={nicknames}
            onChange={(e) => setNicknames(e.target.value)}
            inputProps={{ "data-testid": "classroom-nicknames-input" }}
          />
        </Box>
      </Dialog>

      <Tour
        steps={classroomListTour()}
        isOpen={tourOpen}
        onRequestClose={closeTour}
        accentColor={theme.palette.primary.main}
        rounded={12}
        className="classroom-list-tour"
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
