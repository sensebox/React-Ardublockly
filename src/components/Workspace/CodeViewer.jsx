import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Card,
  GlobalStyles,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CodeIcon from "@mui/icons-material/Code";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import DataObjectIcon from "@mui/icons-material/DataObject";
import MemoryIcon from "@mui/icons-material/Memory";
import MonacoEditor from "@monaco-editor/react";
import * as Blockly from "blockly";
import Simulator from "@/components/Simulator";
import { SIMULATOR_BOARD } from "@/components/Simulator/constants";
import { toLineRanges, updateSignal } from "./codeDiff";
import { getBlockLines } from "./blockCode";
import {
  ARDUINO_LANGUAGE,
  ARDUINO_THEME,
  registerArduino,
} from "@/components/Pages/CodeEditor/arduinoLanguage";

const MONO_FONT = "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace";

const editorOptions = {
  readOnly: true,
  domReadOnly: true,
  fontFamily: MONO_FONT,
  fontSize: 13,
  lineHeight: 20,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  renderLineHighlight: "none",
  padding: { top: 10, bottom: 10 },
  lineNumbersMinChars: 3,
  folding: false,
  guides: { indentation: true },
  automaticLayout: true,
  contextmenu: false,
  scrollbar: { verticalScrollbarSize: 8, horizontalScrollbarSize: 8 },
};

const signalStyles = (
  <GlobalStyles
    styles={(theme) => ({
      ".code-signal-line": {
        backgroundColor: alpha(theme.palette.senseboxColors.green, 0.16),
      },
      ".code-signal-gutter": {
        borderLeft: `3px solid ${theme.palette.senseboxColors.green}`,
        marginLeft: 3,
      },
      ".code-selected-line": {
        backgroundColor: alpha(theme.palette.senseboxColors.blue, 0.16),
      },
      ".code-selected-gutter": {
        borderLeft: `3px solid ${theme.palette.senseboxColors.blue}`,
        marginLeft: 3,
      },
    })}
  />
);

const CodeViewer = ({ onSimulatorOpenChange }) => {
  const theme = useTheme();
  const arduino = useSelector((s) => s.workspace.code.arduino);
  const xml = useSelector((s) => s.workspace.code.xml);
  const simulatorAvailable = useSelector(
    (s) => s.board.board === SIMULATOR_BOARD,
  );
  // "arduino" (default, main focus), "xml" or "simulator" (MCU-S2 only)
  const [view, setView] = useState("arduino");
  const [copied, setCopied] = useState(false);

  // Leave the simulator when a board without simulator is selected
  useEffect(() => {
    if (!simulatorAvailable) {
      setView((current) => (current === "simulator" ? "arduino" : current));
    }
  }, [simulatorAvailable]);

  const isSimulator = simulatorAvailable && view === "simulator";
  useEffect(() => {
    onSimulatorOpenChange?.(isSimulator);
  }, [isSimulator, onSimulatorOpenChange]);

  // Code signaling: highlight the lines added/changed by the last edit.
  // The highlight stays until the next edit that adds or changes code.
  const editorRef = useRef(null);
  const decorationsRef = useRef(null);
  const signalRef = useRef({ baseCode: arduino, baseHighlight: [] });
  const highlightRef = useRef([]);
  const revealRef = useRef(false);
  // Set when Blockly finished loading XML (page reload, opening a project,
  // board/language change): that code must not be highlighted
  const resetRef = useRef(false);

  // Highlight the code of the block the user clicked in the workspace
  const selectionDecorationsRef = useRef(null);
  const selectedLinesRef = useRef([]);
  const clickedBlockIdRef = useRef(null);
  // Only one highlight is shown, the one of the last action:
  // "signal" (code was added/changed), "selection" (block clicked) or null
  const activeRef = useRef("signal");

  useEffect(() => {
    const workspace = Blockly.getMainWorkspace();
    if (!workspace) return undefined;
    const onLoaded = (event) => {
      if (event.type === Blockly.Events.FINISHED_LOADING) {
        resetRef.current = true;
      }
    };
    workspace.addChangeListener(onLoaded);
    return () => workspace.removeChangeListener(onLoaded);
  }, []);

  const applyHighlight = () => {
    if (!decorationsRef.current) return;
    decorationsRef.current.set(
      toLineRanges(
        activeRef.current === "signal" ? highlightRef.current : [],
      ).map(({ start, end }) => ({
        range: {
          startLineNumber: start,
          startColumn: 1,
          endLineNumber: end,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: "code-signal-line",
          linesDecorationsClassName: "code-signal-gutter",
          overviewRuler: {
            color: theme.palette.senseboxColors.green,
            position: 4,
          },
        },
      })),
    );
  };

  const applySelection = () => {
    if (!selectionDecorationsRef.current) return;
    selectionDecorationsRef.current.set(
      toLineRanges(
        activeRef.current === "selection" ? selectedLinesRef.current : [],
      ).map(({ start, end }) => ({
        range: {
          startLineNumber: start,
          startColumn: 1,
          endLineNumber: end,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: "code-selected-line",
          linesDecorationsClassName: "code-selected-gutter",
          overviewRuler: {
            color: theme.palette.senseboxColors.blue,
            position: 4,
          },
        },
      })),
    );
  };

  // Recomputes the lines of the clicked block
  const updateSelection = (code, reveal) => {
    const block = clickedBlockIdRef.current
      ? Blockly.getMainWorkspace()?.getBlockById(clickedBlockIdRef.current)
      : null;
    selectedLinesRef.current = block ? getBlockLines(block, code) : [];
    applySelection();
    const lines = selectedLinesRef.current;
    if (reveal && editorRef.current && lines.length > 0) {
      editorRef.current.revealLinesInCenterIfOutsideViewport(
        lines[0],
        lines[lines.length - 1],
      );
    }
  };

  const arduinoRef = useRef(arduino);
  arduinoRef.current = arduino;

  useEffect(() => {
    const workspace = Blockly.getMainWorkspace();
    if (!workspace) return undefined;
    const onSelection = (event) => {
      // CLICK is only fired for a real click on a block, not when a block is
      // dropped or created from the flyout (those only fire SELECTED)
      if (
        event.type === Blockly.Events.CLICK &&
        event.targetType === "block" &&
        event.blockId
      ) {
        clickedBlockIdRef.current = event.blockId;
        activeRef.current = "selection";
        applyHighlight();
        updateSelection(arduinoRef.current, true);
      } else if (
        event.type === Blockly.Events.SELECTED &&
        event.newElementId !== clickedBlockIdRef.current
      ) {
        // Deselected or another block got selected without a click
        clickedBlockIdRef.current = null;
        selectedLinesRef.current = [];
        if (activeRef.current === "selection") activeRef.current = null;
        applySelection();
      }
    };
    workspace.addChangeListener(onSelection);
    return () => workspace.removeChangeListener(onSelection);
  }, []);

  const handleEditorMount = (editor) => {
    editorRef.current = editor;
    decorationsRef.current = editor.createDecorationsCollection();
    selectionDecorationsRef.current = editor.createDecorationsCollection();
    applyHighlight();
    applySelection();
  };

  useEffect(() => {
    const workspace = Blockly.getMainWorkspace();
    const { state, highlight, reveal } = updateSignal(
      signalRef.current,
      arduino,
      {
        dragging: Boolean(workspace?.isDragging?.()),
        reset: resetRef.current,
      },
    );
    // A reload (board/language change) keeps the highlight of a clicked block
    // as long as that block still exists; its lines are recomputed below
    const keepSelection =
      !reveal &&
      activeRef.current === "selection" &&
      Boolean(
        clickedBlockIdRef.current &&
        workspace?.getBlockById(clickedBlockIdRef.current),
      );
    // New or changed code replaces the highlight of a clicked block
    if (reveal || (resetRef.current && !keepSelection)) {
      activeRef.current = "signal";
      clickedBlockIdRef.current = null;
      selectedLinesRef.current = [];
    }
    resetRef.current = false;
    signalRef.current = state;
    highlightRef.current = highlight;
    if (reveal) revealRef.current = true;

    // Monaco replaces its model content in its own effect, which drops the
    // decorations, so (re)apply them afterwards
    const frame = requestAnimationFrame(() => {
      applyHighlight();
      // Lines of the clicked block may have moved; skip while dragging, the
      // drop triggers a new update anyway
      if (activeRef.current === "selection" && !workspace?.isDragging?.()) {
        updateSelection(arduino, false);
      } else {
        applySelection();
      }
      const lines = highlightRef.current;
      if (
        activeRef.current === "signal" &&
        revealRef.current &&
        editorRef.current &&
        lines.length > 0
      ) {
        revealRef.current = false;
        editorRef.current.revealLinesInCenterIfOutsideViewport(
          lines[0],
          lines[lines.length - 1],
        );
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [arduino]);

  const copyCode = () => {
    navigator.clipboard?.writeText(view === "arduino" ? arduino : xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const isArduino = view === "arduino";
  const isXml = view === "xml";

  return (
    <Card
      sx={{
        flex: "1 1 0",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        boxShadow: 3,
        border: 1,
        borderColor: "divider",
      }}
    >
      {signalStyles}

      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: 1.5,
          py: 1,
          bgcolor: "background.grey",
          borderBottom: 1,
          borderColor: "divider",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: isXml ? "grey.600" : "primary.main",
            color: "common.white",
            flexShrink: 0,
            transition: "background-color 0.2s ease-in-out",
          }}
        >
          {isArduino && <CodeIcon fontSize="small" />}
          {isXml && <DataObjectIcon fontSize="small" />}
          {isSimulator && <MemoryIcon fontSize="small" />}
        </Box>
        <Typography
          id="codeviewer-headline"
          variant="subtitle1"
          fontWeight={600}
          noWrap
          sx={{ flex: 1, minWidth: 0 }}
        >
          {isArduino && Blockly.Msg.codeviewer_arduino}
          {isXml && Blockly.Msg.codeviewer_xml}
          {isSimulator && Blockly.Msg.codeviewer_simulator}
        </Typography>

        <ToggleButtonGroup
          size="small"
          exclusive
          value={view}
          onChange={(_, value) => value && setView(value)}
          aria-label={Blockly.Msg.codeviewer_switch}
          sx={{
            bgcolor: "background.paper",
            "& .MuiToggleButton-root": {
              textTransform: "none",
              px: 1.25,
              py: 0.25,
              fontSize: 13,
              fontWeight: 600,
              lineHeight: 1.6,
            },
            "& .Mui-selected": {
              bgcolor: "primary.main !important",
              color: "primary.contrastText !important",
            },
          }}
        >
          <ToggleButton value="arduino" data-testid="codeviewer-arduino">
            Arduino
          </ToggleButton>
          <ToggleButton value="xml" data-testid="codeviewer-xml">
            XML
          </ToggleButton>
          {simulatorAvailable && (
            <ToggleButton value="simulator" data-testid="codeviewer-simulator">
              {Blockly.Msg.codeviewer_simulator}
            </ToggleButton>
          )}
        </ToggleButtonGroup>

        {!isSimulator && (
          <Tooltip
            title={
              copied
                ? Blockly.Msg.codeviewer_copied
                : Blockly.Msg.codeviewer_copy
            }
            arrow
          >
            <IconButton
              size="small"
              onClick={copyCode}
              aria-label={Blockly.Msg.codeviewer_copy}
              sx={{ color: copied ? "primary.main" : "text.secondary" }}
            >
              {copied ? (
                <CheckIcon fontSize="small" />
              ) : (
                <ContentCopyIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Arduino code stays mounted so the code signaling keeps its state */}
      <Box
        sx={{
          flex: "1 1 0",
          minHeight: 0,
          display: isArduino ? "block" : "none",
        }}
      >
        <MonacoEditor
          height="100%"
          language={ARDUINO_LANGUAGE}
          theme={ARDUINO_THEME}
          beforeMount={registerArduino}
          value={arduino}
          onMount={handleEditorMount}
          options={editorOptions}
        />
      </Box>

      {isXml && (
        <Box sx={{ flex: "1 1 0", minHeight: 0 }}>
          <MonacoEditor
            height="100%"
            defaultLanguage="xml"
            theme={ARDUINO_THEME}
            beforeMount={registerArduino}
            value={xml}
            options={{ ...editorOptions, wordWrap: "on" }}
          />
        </Box>
      )}

      {simulatorAvailable && (
        // Stays mounted while hidden: the simulator reads the sensor sliders
        // from the DOM and keeps running.
        <Box
          id="codeviewer-simulator"
          sx={{
            flex: "1 1 0",
            minHeight: 0,
            display: isSimulator ? "block" : "none",
          }}
        >
          <Simulator />
        </Box>
      )}
    </Card>
  );
};

export default CodeViewer;
