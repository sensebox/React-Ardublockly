"use client";

import React, { useEffect, useState } from "react";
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
      {/* flow-root keeps the floated stats/toolbar inside this box */}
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
          <WorkspaceToolbar
            project={project}
            projectType={projectType}
            hideName={showTabs}
          />
        </Box>

        {showTabs && (
          <Box sx={{ clear: "both", mb: 1 }}>
            <WorkspaceTabs />
          </Box>
        )}
      </Box>

      {/* Blockly Workspace */}
      <Grid container spacing={2} sx={{ flex: 1, minHeight: 0 }}>
        <Grid item xs={12} md={codeOn ? 8 : 12} sx={{ position: "relative" }}>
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
          <Grid item xs={12} md={4}>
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
