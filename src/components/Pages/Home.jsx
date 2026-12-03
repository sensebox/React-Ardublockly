"use client";

import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import * as Blockly from "blockly/core";

import { clearStats, workspaceName } from "@/actions/workspaceActions";
import { getActiveTab, setTabsEnabled } from "@/actions/tabActions";
import WorkspaceStats from "../Workspace/WorkspaceStats";
import WorkspaceToolbar from "../Workspace/WorkspaceToolbar";
import WorkspaceTabs from "../Workspace/WorkspaceTabs";
import BlocklyWindow from "../Blockly/BlocklyWindow";
import CodeViewer from "../Workspace/CodeViewer";
import DeviceSelection from "../DeviceSelection";
import TooltipViewer from "@/components/Workspace/TooltipViewer";
import Dialog from "@/components/ui/Dialog";

import {
  Grid,
  IconButton,
  Tooltip,
  Box,
  Link,
  Typography,
} from "@mui/material";
import TabletAndroidIcon from "@mui/icons-material/TabletAndroid";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCode } from "@fortawesome/free-solid-svg-icons";

// width of the code column (percent of the row) on md+ screens
const CODE_WIDTH_KEY = "codeViewerWidth";
const CODE_WIDTH_DEFAULT = 100 / 3;
const CODE_WIDTH_MIN = 20;
const CODE_WIDTH_MAX = 60;
const clampCodeWidth = (value) =>
  Math.min(CODE_WIDTH_MAX, Math.max(CODE_WIDTH_MIN, value));

const readCodeWidth = () => {
  try {
    const stored = parseFloat(localStorage.getItem(CODE_WIDTH_KEY));
    return Number.isFinite(stored)
      ? clampCodeWidth(stored)
      : CODE_WIDTH_DEFAULT;
  } catch {
    return CODE_WIDTH_DEFAULT;
  }
};

const saveCodeWidth = (value) => {
  try {
    localStorage.setItem(CODE_WIDTH_KEY, String(value));
  } catch {
    // storage unavailable (private mode) – the width just isn't remembered
  }
};

function Home({ project, projectType }) {
  const dispatch = useDispatch();
  const store = useStore();
  // Tabs are only available on the plain editor, not for loaded projects
  const showTabs = !project;

  const message = useSelector((state) => state.message);
  const statistics = useSelector((state) => state.general.statistics);
  const platform = useSelector((state) => state.general.platform);

  const [toolbox, setToolbox] = useState(null);
  const selectedBoard = useSelector((state) => state.board.board);

  const [codeOn, setCodeOn] = useState(true);
  const [open, setOpen] = useState(true);
  const [codeWidth, setCodeWidth] = useState(readCodeWidth);
  const [resizing, setResizing] = useState(false);
  const rowRef = useRef(null);
  const [initialXml] = useState(() => {
    if (showTabs) {
      // the active tab is the source of truth; autoSaveXML mirrors it
      const activeTab = getActiveTab(store.getState());
      if (activeTab?.xml) {
        localStorage.setItem("autoSaveXML", activeTab.xml);
        return activeTab.xml;
      }
    }
    return localStorage.getItem("autoSaveXML");
  });

  useEffect(() => {
    if (platform) setCodeOn(false);

    const stats = window.localStorage.getItem("stats");
    if (!project) {
      dispatch(workspaceName(getActiveTab(store.getState())?.name));
      dispatch(setTabsEnabled(true));
    }

    if (message && message.id === "GET_SHARE_FAIL") {
      console.error(
        "Das angefragte geteilte Projekt konnte nicht gefunden werden.",
      );
    }

    return () => {
      dispatch(setTabsEnabled(false));
      dispatch(clearStats());
      dispatch(workspaceName(null));
    };
  }, [platform, project, message]);

  useEffect(() => {
    // Resize Workspace on updates
    const workspace = Blockly.getMainWorkspace();
    Blockly.svgResize(workspace);
  });

  // Drag handle between workspace and code column. The width is kept in state
  // so the Grid layout stays the same and Blockly isn't remounted.
  const startResize = (event) => {
    const row = rowRef.current;
    if (!row) return;
    event.preventDefault();
    // keep receiving moves even over Blockly or the code editor
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // synthetic events (e.g. tests) have no active pointer to capture
    }
    setResizing(true);
    document.body.style.userSelect = "none";

    let width = codeWidth;
    let frame = null;
    const onMove = (ev) => {
      const rect = row.getBoundingClientRect();
      width = clampCodeWidth(((rect.right - ev.clientX) / rect.width) * 100);
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        setCodeWidth(width);
      });
    };
    const onUp = () => {
      if (frame) cancelAnimationFrame(frame);
      setCodeWidth(width);
      saveCodeWidth(width);
      setResizing(false);
      document.body.style.userSelect = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const resetCodeWidth = () => {
    setCodeWidth(CODE_WIDTH_DEFAULT);
    saveCodeWidth(CODE_WIDTH_DEFAULT);
  };

  // md+ column widths from the drag handle (xs stays stacked at 100%)
  const columnSx = (percent) => ({
    flexBasis: { md: `${percent}%` },
    maxWidth: { md: `${percent}%` },
  });

  const handleToggleDialog = () => {
    setOpen((prev) => !prev);
  };

  const handleToggleCode = () => {
    setCodeOn((prev) => !prev);

    const workspace = Blockly.getMainWorkspace();
    if (workspace.trashcan?.flyout) {
      workspace.trashcan.flyout.hide();
    }
  };

  return (
    // Fills the space between navbar and footer; the workspace takes the rest
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        pb: 1,
      }}
    >
      {showTabs ? (
        // Tabs, statistics and toolbar share one bar
        <Box sx={{ mt: 2, mb: 2 }}>
          <WorkspaceTabs
            actions={
              <>
                {statistics && <WorkspaceStats inline />}
                <Box className="workspaceFunc">
                  <WorkspaceToolbar
                    project={project}
                    projectType={projectType}
                    hideName
                  />
                </Box>
              </>
            }
          />
        </Box>
      ) : (
        // flow-root keeps the floated stats/toolbar inside this box
        <Box sx={{ display: "flow-root" }}>
          {/* Workspace Stats */}
          {statistics && (
            <Box sx={{ float: "left", height: "40px", position: "relative" }}>
              <WorkspaceStats />
            </Box>
          )}

          {/* Toolbar */}
          <Box
            className="workspaceFunc"
            sx={{ float: "right", height: "40px", mb: 2 }}
          >
            <WorkspaceToolbar project={project} projectType={projectType} />
          </Box>
        </Box>
      )}

      {/* Blockly Workspace */}
      <Grid ref={rowRef} container spacing={2} sx={{ flex: 1, minHeight: 0 }}>
        <Grid
          item
          xs={12}
          md={codeOn ? 8 : 12}
          sx={{
            position: "relative",
            ...(codeOn && columnSx(100 - codeWidth)),
          }}
        >
          <Tooltip
            title={
              codeOn
                ? Blockly.Msg.tooltip_hide_code
                : Blockly.Msg.tooltip_show_code
            }
          >
            <IconButton
              sx={{
                width: 40,
                height: 40,
                position: "absolute",
                top: -12,
                right: 8,
                zIndex: 21,
                bgcolor: codeOn ? "primary.main" : "background.paper",
                color: codeOn ? "primary.contrastText" : "primary.main",
                border: 1,
                borderColor: "secondary.main",
                "&:hover": {
                  bgcolor: codeOn ? "background.paper" : "primary.main",
                  color: codeOn ? "primary.main" : "primary.contrastText",
                },
              }}
              onClick={handleToggleCode}
              size="large"
            >
              <FontAwesomeIcon icon={faCode} size="xs" />
            </IconButton>
          </Tooltip>

          <Box
            className="blocklyWindow"
            sx={{ height: "100%", "& > div": { height: "100%" } }}
          >
            <BlocklyWindow
              blocklyCSS={{ height: "100%" }}
              initialXml={project ? project.xml : initialXml}
            />
          </Box>
        </Grid>

        {codeOn && (
          <Grid
            item
            xs={12}
            md={4}
            sx={{ position: "relative", ...columnSx(codeWidth) }}
          >
            {/* Drag handle in the gap left of the code column (md+ only) */}
            <Tooltip
              title={Blockly.Msg.tooltip_resize_code}
              placement="left"
              enterDelay={600}
            >
              <Box
                role="separator"
                aria-orientation="vertical"
                aria-label={Blockly.Msg.tooltip_resize_code}
                aria-valuenow={Math.round(codeWidth)}
                aria-valuemin={CODE_WIDTH_MIN}
                aria-valuemax={CODE_WIDTH_MAX}
                data-testid="code-resize-handle"
                onPointerDown={startResize}
                onDoubleClick={resetCodeWidth}
                sx={{
                  display: { xs: "none", md: "flex" },
                  justifyContent: "center",
                  position: "absolute",
                  // spans the Grid spacing gap (16px) left of the column
                  top: 16,
                  bottom: 0,
                  left: 0,
                  width: 16,
                  zIndex: 20,
                  cursor: "col-resize",
                  touchAction: "none",
                  "&::after": {
                    content: '""',
                    width: 4,
                    height: "100%",
                    borderRadius: 2,
                    bgcolor: resizing ? "primary.main" : "transparent",
                    transition: "background-color 120ms",
                  },
                  "&:hover::after": {
                    bgcolor: resizing ? "primary.main" : "divider",
                  },
                }}
              />
            </Tooltip>
            {/* Same height as the Blockly workspace so both columns line up */}
            <Box
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <CodeViewer />
              <TooltipViewer />
            </Box>
          </Grid>
        )}
      </Grid>

      <DeviceSelection />

      {/* Platform Dialog */}
      {platform && (
        <Dialog
          style={{ zIndex: 9999999 }}
          fullWidth
          maxWidth="sm"
          open={open}
          title={Blockly.Msg.tabletDialog_headline}
          icon={<TabletAndroidIcon />}
          onClose={handleToggleDialog}
          onClick={handleToggleDialog}
          button={Blockly.Msg.button_close}
        >
          <Typography sx={{ color: "text.secondary", mb: 2 }}>
            {Blockly.Msg.tabletDialog_text}
          </Typography>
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
            <TabletAndroidIcon color="primary" />
            <Typography variant="body2">
              {Blockly.Msg.tabletDialog_more}{" "}
              <Link
                href="https://sensebox.de/app"
                target="_blank"
                rel="noreferrer"
                underline="hover"
              >
                sensebox.de/app
              </Link>
            </Typography>
          </Box>
        </Dialog>
      )}
    </Box>
  );
}

export default Home;
