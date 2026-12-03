import * as Blockly from "blockly";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
  useTheme,
  IconButton,
  TextField,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";
import Dialog from "@/components/ui/Dialog";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteProject,
  updateProject,
  setDescription,
} from "@/actions/projectActions"; // ⬅️ setDescription importieren
import { useEffect, useState } from "react";
import { Edit } from "@mui/icons-material";
import { workspaceName } from "@/actions/workspaceActions";
import BlocklyPreviewGenerator from "@/components/Gallery/BlocklyPreviewGenerator";
import BoardTagSelect from "./BoardTagSelect";
import BoardRibbon from "./BoardRibbon";

const GalleryItem = ({ project }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  // delete dialog
  const [openDelete, setOpenDelete] = useState(false);

  // rename dialog
  const [openRename, setOpenRename] = useState(false);
  const [titleInput, setTitleInput] = useState(project.title ?? "");
  const [descriptionInput, setDescriptionInput] = useState(
    project.description ?? "",
  );

  const [boardsInput, setBoardsInput] = useState(project.boards ?? []);

  const [optimisticTitle, setOptimisticTitle] = useState(null);
  const [optimisticDesc, setOptimisticDesc] = useState(null);
  const [optimisticBoards, setOptimisticBoards] = useState(null);

  const displayTitle = optimisticTitle ?? project.title;
  const displayDesc = optimisticDesc ?? project.description;
  const displayBoards = optimisticBoards ?? project.boards ?? [];

  useEffect(() => {
    console.log(project);
  }, []);
  const handleDeleteProject = () => {
    dispatch(deleteProject("gallery", project._id));
  };

  const handleOpenRename = () => {
    setTitleInput(project.title ?? "");
    setDescriptionInput(project.description ?? ""); // ⬅️ neu
    setBoardsInput(displayBoards);
    setOpenRename(true);
  };

  const handleSubmitRename = () => {
    const t = titleInput.trim();
    const d = descriptionInput.trim();

    // sofort anzeigen
    setOptimisticTitle(t);
    setOptimisticDesc(d);
    setOptimisticBoards(boardsInput);

    // Redux-State befüllen, dann speichern
    dispatch(workspaceName(t));
    dispatch(setDescription(d));
    // send the project's own xml, otherwise the currently open workspace
    // would overwrite the gallery project's code
    dispatch(
      updateProject("gallery", project._id, {
        xml: project.xml,
        boards: boardsInput,
      }),
    );

    setOpenRename(false);
  };

  return (
    <Grid item xs={12} sm={6} md={4} xl={3}>
      <Card
        elevation={3}
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          position: "relative",
          transition: "transform 0.2s, box-shadow 0.2s",
          "&:hover": { boxShadow: 6 },
        }}
      >
        <BoardRibbon boards={displayBoards} />
        <CardActionArea
          component={Link}
          to={`/gallery/${project._id}`}
          sx={{ textAlign: "left" }}
        >
          <Box
            sx={{
              height: 160,
              backgroundColor: "#f5f5f5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <BlocklyPreviewGenerator
              xml={project.xml}
              title={project.title}
              maxWidth={400}
              maxHeight={160}
            />
          </Box>

          <CardContent sx={{ flexGrow: 1 }}>
            {/* Title + edit pencil */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 1,
                mb: 1.5,
              }}
            >
              <Typography
                variant="h6"
                component="h3"
                sx={{
                  fontWeight: 900,
                  textTransform: "capitalize",
                  color: theme.palette.primary.main,
                  textAlign: "center",
                  lineHeight: 1.2,
                }}
              >
                {displayTitle}
              </Typography>

              {user && user.email === project.creator && (
                <IconButton
                  onClick={(e) => {
                    e.preventDefault();
                    handleOpenRename();
                  }}
                  aria-label={Blockly.Msg.edit_project}
                  sx={{
                    backgroundColor: "#f0f0f0",
                    color: theme.palette.primary.main,
                    borderRadius: "50%",
                    width: 35,
                    height: 35,
                    "&:hover": { backgroundColor: "#e0e0e0" },
                  }}
                >
                  <Edit fontSize="small" />
                </IconButton>
              )}
            </Box>

            <hr style={{ color: "#eee", width: "80%", marginBottom: 10 }} />

            <Typography variant="body2" color="text.main">
              {displayDesc}{" "}
            </Typography>

            <Stack direction="row" spacing={1} flexWrap="wrap" mb={1}>
              {(project.tags || []).map((tag, idx) => (
                <Chip
                  key={idx}
                  label={tag}
                  size="small"
                  variant="outlined"
                  color="default"
                />
              ))}
              {project.category && (
                <Chip label={project.category} size="small" color="primary" />
              )}
            </Stack>
          </CardContent>
        </CardActionArea>

        <Box
          sx={{ p: 2, pt: 0, display: "flex", flexDirection: "column", gap: 1 }}
        >
          <Button
            component={Link}
            to={`/gallery/${project._id}`}
            fullWidth
            startIcon={<FontAwesomeIcon icon={faEye} />}
            sx={{
              background: theme.palette.background.white,
              color: theme.palette.primary.main,
              borderRadius: "50px",
              fontWeight: "bold",
              borderColor: theme.palette.primary.main,
              border: "1px solid",
              transition: "all 0.2s ease-in-out",
              "&:hover": {
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.background.white,
              },
            }}
          >
            {Blockly.Msg.show_in_blockly}
          </Button>

          {user && user.email === project.creator && (
            <Button
              onClick={(e) => {
                e.preventDefault();
                setOpenDelete(true);
              }}
              fullWidth
              color="error"
              startIcon={<FontAwesomeIcon icon={faTrash} />}
              sx={{
                background: theme.palette.background.white,
                color: theme.palette.primary.error,
                borderRadius: "50px",
                fontWeight: "bold",
                border: `1px solid ${theme.palette.primary.error}`,
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  backgroundColor: theme.palette.primary.error,
                  color: theme.palette.background.white,
                },
              }}
            >
              {Blockly.Msg.tooltip_delete_project}
            </Button>
          )}
        </Box>
      </Card>

      {/* Delete dialog */}
      <Dialog
        open={openDelete}
        onClose={() => setOpenDelete(false)}
        maxWidth="xs"
        fullWidth
        icon={<DeleteOutlineIcon sx={{ color: "error.main" }} />}
        title={Blockly.Msg.tooltip_delete_project}
        content={Blockly.Msg.delete_project}
        actions={
          <>
            <Button
              onClick={() => setOpenDelete(false)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              onClick={() => {
                handleDeleteProject();
                setOpenDelete(false);
              }}
              color="error"
              variant="contained"
              disableElevation
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.delete}
            </Button>
          </>
        }
      />

      {/* Rename dialog */}
      <Dialog
        open={openRename}
        onClose={() => setOpenRename(false)}
        maxWidth="sm"
        fullWidth
        icon={<DriveFileRenameOutlineIcon />}
        title={Blockly.Msg.edit_project}
        actions={
          <>
            <Button
              onClick={() => setOpenRename(false)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              onClick={handleSubmitRename}
              variant="contained"
              disableElevation
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.confirm}
            </Button>
          </>
        }
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
          <TextField
            autoFocus
            fullWidth
            label={Blockly.Msg.rename_label_title}
            value={titleInput}
            onChange={(e) => setTitleInput(e.target.value)}
          />
          <TextField
            fullWidth
            label={Blockly.Msg.rename_label_description}
            value={descriptionInput}
            onChange={(e) => setDescriptionInput(e.target.value)}
            multiline
            minRows={3}
          />
          <BoardTagSelect value={boardsInput} onChange={setBoardsInput} />
        </Box>
      </Dialog>
    </Grid>
  );
};

export default GalleryItem;
