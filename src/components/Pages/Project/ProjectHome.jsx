import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useLocation } from "react-router-dom";
import * as Blockly from "blockly/core";

import { getProjects, resetProject } from "@/actions/projectActions";
import { clearMessages } from "@/actions/messageActions";

import PageHeader from "@/components/ui/PageHeader";
import EmptyState from "@/components/ui/EmptyState";
import Snackbar from "@/components/Snackbar";
import WorkspaceToolbar from "@/components/Workspace/WorkspaceToolbar";
import DeviceSelection from "@/components/DeviceSelection";
import BlocklyPreviewGenerator from "@/components/Gallery/BlocklyPreviewGenerator";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import AddIcon from "@mui/icons-material/Add";
import CollectionsOutlinedIcon from "@mui/icons-material/CollectionsOutlined";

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

export default function ProjectHome() {
  const dispatch = useDispatch();
  const location = useLocation();
  const type = location.pathname.replace("/", "");

  const projects = useSelector((state) => state.project.projects);
  const progress = useSelector((state) => state.project.progress);
  const user = useSelector((state) => state.auth.user);
  const message = useSelector((state) => state.message);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
    type: "success",
  });
  const isFirstMessage = useRef(true);

  const showSnackbar = (text, snackType) =>
    setSnackbar({
      open: true,
      key: Date.now(),
      message: text,
      type: snackType,
    });

  useEffect(() => {
    setSnackbar((s) => ({ ...s, open: false }));
    dispatch(getProjects(type));
  }, [type, dispatch]);

  useEffect(() => {
    if (!message) return;
    if (message.id === "PROJECT_DELETE_SUCCESS") {
      showSnackbar(Blockly.Msg.projects_delete_success, "success");
    } else if (message.id === "GALLERY_DELETE_SUCCESS") {
      showSnackbar(Blockly.Msg.projects_gallery_delete_success, "success");
    } else if (message.id === "GET_PROJECT_FAIL" && isFirstMessage.current) {
      // only reported when redirected here from a missing project
      showSnackbar(Blockly.Msg.projects_not_found, "error");
    }
    isFirstMessage.current = false;
  }, [message]);

  useEffect(
    () => () => {
      dispatch(resetProject());
      dispatch(clearMessages());
    },
    [dispatch],
  );

  const title =
    type === "project" ? Blockly.Msg.projects_head : Blockly.Msg.gallery_head;

  return (
    <Box sx={{ pb: 4 }}>
      <PageHeader
        breadcrumbs={[{ link: location.pathname, title }]}
        icon={<FolderOutlinedIcon />}
        title={title}
        subtitle={type === "project" ? Blockly.Msg.projects_subtitle : null}
        actions={
          type === "project" && (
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
          )
        }
      />
      <DeviceSelection />

      {progress ? (
        <Box sx={gridSx}>
          {[0, 1, 2].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={280}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : projects.length > 0 ? (
        <Box sx={gridSx}>
          {projects.map((project) => (
            <Card
              key={project._id}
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
                to={`/${type}/${project._id}`}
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
                  {project.description && (
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {project.description}
                    </Typography>
                  )}
                </CardContent>
              </CardActionArea>
              {user && user.email === project.creator && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    px: 2,
                    py: 1.5,
                    borderTop: 1,
                    borderColor: "divider",
                  }}
                >
                  <WorkspaceToolbar
                    multiple
                    project={project}
                    projectType={type}
                  />
                </Box>
              )}
            </Card>
          ))}
        </Box>
      ) : (
        <EmptyState
          icon={<FolderOutlinedIcon />}
          title={Blockly.Msg.projects_empty_title}
          text={type === "project" ? Blockly.Msg.projects_empty_text : null}
          action={
            type === "project" && (
              <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                <Button
                  component={RouterLink}
                  to="/"
                  variant="contained"
                  disableElevation
                  startIcon={<AddIcon />}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  {Blockly.Msg.projects_new}
                </Button>
                <Button
                  component={RouterLink}
                  to="/gallery"
                  variant="outlined"
                  startIcon={<CollectionsOutlinedIcon />}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  {Blockly.Msg.gallery_head}
                </Button>
              </Box>
            )
          }
        />
      )}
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
