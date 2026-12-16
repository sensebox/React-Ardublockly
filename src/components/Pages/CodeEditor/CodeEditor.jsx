import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { default as MonacoEditor } from "@monaco-editor/react";
import * as Blockly from "blockly/core";
import { saveAs } from "file-saver";

import Box from "@mui/material/Box";
import { alpha } from "@mui/material/styles";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import CheckIcon from "@mui/icons-material/Check";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import UsbIcon from "@mui/icons-material/Usb";
import DeveloperBoardIcon from "@mui/icons-material/DeveloperBoard";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExtensionOutlinedIcon from "@mui/icons-material/ExtensionOutlined";
import FolderOpenOutlinedIcon from "@mui/icons-material/FolderOpenOutlined";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import LibraryBooksOutlinedIcon from "@mui/icons-material/LibraryBooksOutlined";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import RouterOutlinedIcon from "@mui/icons-material/RouterOutlined";
import SaveAltIcon from "@mui/icons-material/SaveAlt";
import TerminalIcon from "@mui/icons-material/Terminal";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClipboardCheck, faUpload } from "@fortawesome/free-solid-svg-icons";

import store from "@/store";
import { setBoard } from "@/actions/boardAction";
import Dialog from "@/components/ui/Dialog";
import Snackbar from "@/components/Snackbar";
import DeviceSelection from "@/components/DeviceSelection";
import CompilationDialog from "@/components/Workspace/ToolbarItems/CompilationDialog/CompilationDialog";
import UploadProgressDialog from "@/components/Workspace/ToolbarItems/CompileAndUploadDialog/UploadProgressDialog";
import ConnectDeviceDialog from "@/components/Workspace/ToolbarItems/CompileAndUploadDialog/ConnectDeviceDialog";
import { useFlash } from "@/components/Workspace/ToolbarItems/CompileAndUploadDialog/useFlash";
import {
  BOARD_OPTIONS,
  getBoardLabel,
} from "@/components/Blockly/helpers/boardOptions";

import ToolbarIconButton from "@/components/Workspace/ToolbarItems/ToolbarIconButton";

import BottomPanel from "./BottomPanel";
import {
  ARDUINO_LANGUAGE,
  ARDUINO_THEME,
  registerArduino,
} from "./arduinoLanguage";

const FILENAME = "sketch";
const MONO_FONT = "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace";

const getBaseCode = (board) =>
  `${board === "MCU" || board === "MCU:MINI" ? "#include <senseBoxIO.h>\n\n" : ""}void setup() {

}

void loop() {

}`;

// Simple brace based formatter (kept from the previous editor)
const formatSource = (code) => {
  let formattedCode = "";
  let indentLevel = 0;
  const indentSize = 2;
  let previousLineWasEmpty = false;

  code.split("\n").forEach((rawLine) => {
    const line = rawLine.trim();
    if (line === "" && previousLineWasEmpty) return;
    previousLineWasEmpty = line === "";
    if (line.startsWith("}")) indentLevel = Math.max(0, indentLevel - 1);
    formattedCode += " ".repeat(indentLevel * indentSize) + line + "\n";
    if (line.endsWith("{")) indentLevel++;
  });

  return formattedCode.replace(/\n\s*\n\s*\n/g, "\n\n").trim();
};

// Outlined "chip" buttons for board and device (like the Arduino IDE selector)
const chipButtonSx = {
  textTransform: "none",
  borderRadius: 2,
  border: 1,
  borderColor: "divider",
  bgcolor: "background.paper",
  color: "text.primary",
  fontWeight: 600,
  px: 1.5,
  whiteSpace: "nowrap",
  "&:hover": { bgcolor: "action.hover", borderColor: "primary.main" },
};

/** Small text button with icon used in the editor toolbar. */
function ToolbarAction({ icon, label, onClick, color = "inherit" }) {
  return (
    <Tooltip title={label} arrow>
      <Button
        size="small"
        color={color}
        startIcon={icon}
        onClick={onClick}
        sx={{
          textTransform: "none",
          borderRadius: 2,
          color: color === "inherit" ? "text.primary" : undefined,
          minWidth: 0,
          px: 1.25,
          "& .MuiButton-startIcon": { mr: { xs: 0, lg: 1 } },
        }}
      >
        <Box component="span" sx={{ display: { xs: "none", lg: "inline" } }}>
          {label}
        </Box>
      </Button>
    </Tooltip>
  );
}

/** Icon toggle on the right side of the toolbar (opens a bottom panel tab). */
function PanelToggle({ icon, label, active, onClick, testId }) {
  return (
    <Tooltip title={label} arrow>
      <IconButton
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        data-testid={testId}
        sx={{
          width: 36,
          height: 36,
          border: 1,
          borderColor: active ? "primary.main" : "divider",
          bgcolor: active ? "primary.main" : "background.paper",
          color: active ? "primary.contrastText" : "text.secondary",
          transition: "all 0.2s ease-in-out",
          "&:hover": {
            bgcolor: active ? "primary.dark" : "action.hover",
          },
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );
}

const CodeEditor = () => {
  const dispatch = useDispatch();
  const selectedBoard = useSelector((state) => state.board.board);
  const user = useSelector((state) => state.auth.user);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const saveTimer = useRef(null);
  const serialRef = useRef(null);
  // Serial monitor was connected before an upload → reconnect afterwards.
  const reopenSerialRef = useRef(false);

  const [saveState, setSaveState] = useState("saved"); // "saving" | "saved"
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [resetDialog, setResetDialog] = useState(false);
  const [compileCode, setCompileCode] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    key: 0,
    message: "",
  });
  const [panel, setPanel] = useState(null); // null | "serial" | "libraries" | "osem"
  const [boardAnchor, setBoardAnchor] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);

  // Device connection + direct upload, shared with the Blockly editor.
  const {
    supported: flashSupported,
    connected,
    deviceLabel,
    status: flashStatus,
    startFlash,
    resetFlashState,
    resetDevice,
    setSketchSource,
  } = useFlash();

  // Flash the code of this editor instead of the Blockly workspace.
  useEffect(() => {
    setSketchSource(() => editorRef.current?.getValue() ?? "");
    return () => setSketchSource(null);
  }, [setSketchSource]);

  const hasOsemBoxes = Array.isArray(user?.boxes) && user.boxes.length > 0;

  useEffect(() => () => clearTimeout(saveTimer.current), []);

  const setCode = (code) => editorRef.current?.setValue(code);

  const handleChange = (value) => {
    setSaveState("saving");
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      localStorage.setItem("ArduinoCode", value ?? "");
      setSaveState("saved");
    }, 400);
  };

  const handleMount = (editor) => {
    editorRef.current = editor;
    editor.onDidChangeCursorPosition((e) =>
      setCursor({ line: e.position.lineNumber, column: e.position.column }),
    );
    editor.focus();
  };

  const saveIno = () => {
    const blob = new Blob([editorRef.current.getValue()], {
      type: "text/plain;charset=utf-8",
    });
    saveAs(blob, `${FILENAME}.ino`);
  };

  const openIno = async (file) => {
    if (!file) return;
    setCode(await file.text());
  };

  const formatCode = () => setCode(formatSource(editorRef.current.getValue()));

  const resetCode = () => setCode(formatSource(getBaseCode(selectedBoard)));

  // Only replace the editor content if Blockly actually produced code.
  const getBlocklyCode = () => {
    const blocklyCode = store.getState().workspace.code.arduino;
    if (!blocklyCode || !blocklyCode.trim()) {
      setSnackbar({
        open: true,
        key: Date.now(),
        message: Blockly.Msg.codeeditor_no_blockly_code,
      });
      return;
    }
    setCode(blocklyCode);
  };

  // Same flow as in Blockly: connected → compile and upload directly,
  // otherwise compile and offer the binary for download.
  const handleCompile = async () => {
    if (connected) {
      // The serial monitor would block the port the upload needs.
      if (serialRef.current?.isConnected()) {
        reopenSerialRef.current = true;
        await serialRef.current.pauseForUpload();
      }
      setUploadOpen(true);
      startFlash().catch(() => {
        // Errors are shown inside the upload progress dialog.
      });
    } else {
      setCompileCode(editorRef.current?.getValue() || "");
    }
  };

  // Reopen the serial monitor after a successful upload.
  useEffect(() => {
    if (!reopenSerialRef.current) return;
    if (flashStatus === "done") {
      reopenSerialRef.current = false;
      setPanel("serial");
      serialRef.current?.reconnect();
    } else if (flashStatus === "error") {
      reopenSerialRef.current = false;
    }
  }, [flashStatus]);

  const closeUpload = () => {
    reopenSerialRef.current = false;
    setUploadOpen(false);
    resetFlashState();
  };

  const compileLabel = connected
    ? Blockly.Msg.codeeditor_upload_code
    : Blockly.Msg.codeeditor_compile_code;

  const togglePanel = (name) =>
    setPanel((current) => (current === name ? null : name));

  return (
    // Fills the space below the navbar with the same bottom gap as the
    // Blockly workspace (see Home.jsx)
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        pb: 1,
      }}
    >
      <DeviceSelection />

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flex: { md: 1 },
          minHeight: 560,
          borderRadius: 3,
          border: 1,
          borderColor: "divider",
          boxShadow: 3,
          overflow: "hidden",
          bgcolor: "background.paper",
        }}
      >
        {/* Toolbar */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            px: 1.5,
            py: 1,
            bgcolor: "background.grey",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          {/* same compile button as the Blockly toolbar */}
          <ToolbarIconButton
            id="compile"
            title={compileLabel}
            onClick={handleCompile}
            color="button.compile"
          >
            <FontAwesomeIcon
              icon={connected ? faUpload : faClipboardCheck}
              size="xs"
            />
          </ToolbarIconButton>

          <Button
            onClick={(e) => setBoardAnchor(e.currentTarget)}
            startIcon={<DeveloperBoardIcon />}
            endIcon={<ExpandMoreIcon />}
            data-testid="codeeditor-board"
            sx={{ ...chipButtonSx, ml: 0.5 }}
          >
            {selectedBoard
              ? getBoardLabel(selectedBoard)
              : Blockly.Msg.codeeditor_board_select}
          </Button>
          <Menu
            anchorEl={boardAnchor}
            open={Boolean(boardAnchor)}
            onClose={() => setBoardAnchor(null)}
            PaperProps={{ sx: { borderRadius: 2, mt: 1, minWidth: 260 } }}
          >
            {BOARD_OPTIONS.map((board) => (
              <MenuItem
                key={board.value}
                selected={selectedBoard === board.value}
                onClick={() => {
                  dispatch(setBoard(board.value));
                  setBoardAnchor(null);
                }}
              >
                <ListItemIcon>
                  <Box
                    component="img"
                    src={board.src}
                    alt=""
                    sx={{ width: 28, height: 28, objectFit: "contain" }}
                  />
                </ListItemIcon>
                <ListItemText
                  primary={board.label}
                  secondary={Blockly.Msg[board.descriptionKey]}
                />
                {selectedBoard === board.value && (
                  <CheckIcon fontSize="small" color="primary" sx={{ ml: 1 }} />
                )}
              </MenuItem>
            ))}
          </Menu>

          {flashSupported &&
            (connected ? (
              <Tooltip title={Blockly.Msg.navbar_disconnect_device} arrow>
                <Button
                  onClick={resetDevice}
                  startIcon={<CheckCircleIcon />}
                  data-testid="codeeditor-device"
                  sx={{
                    ...chipButtonSx,
                    borderColor: "primary.main",
                    color: "primary.main",
                  }}
                >
                  {deviceLabel || Blockly.Msg.navbar_device_connected}
                </Button>
              </Tooltip>
            ) : (
              <Button
                onClick={() => setConnectOpen(true)}
                startIcon={<UsbIcon />}
                data-testid="codeeditor-device"
                sx={chipButtonSx}
              >
                {Blockly.Msg.navbar_connect_device}
              </Button>
            ))}

          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

          <ToolbarAction
            icon={<FolderOpenOutlinedIcon />}
            label={Blockly.Msg.codeeditor_open_code}
            onClick={() => fileInputRef.current?.click()}
          />
          <ToolbarAction
            icon={<SaveAltIcon />}
            label={Blockly.Msg.codeeditor_save_code}
            onClick={saveIno}
          />
          <ToolbarAction
            icon={<ExtensionOutlinedIcon />}
            label={Blockly.Msg.codeeditor_blockly_code}
            onClick={getBlocklyCode}
          />
          <ToolbarAction
            icon={<FormatAlignLeftIcon />}
            label={Blockly.Msg.codeeditor_format_code}
            onClick={formatCode}
          />
          <ToolbarAction
            icon={<RestartAltIcon />}
            label={Blockly.Msg.codeeditor_reset_code}
            onClick={() => setResetDialog(true)}
            color="error"
          />

          <Box sx={{ flex: 1 }} />

          <Box sx={{ display: "flex", gap: 1 }}>
            {hasOsemBoxes && (
              <PanelToggle
                icon={<RouterOutlinedIcon fontSize="small" />}
                label={Blockly.Msg.codeeditor_osem_codes}
                active={panel === "osem"}
                onClick={() => togglePanel("osem")}
              />
            )}
            <PanelToggle
              icon={<LibraryBooksOutlinedIcon fontSize="small" />}
              label={Blockly.Msg.codeeditor_libraries_tab}
              active={panel === "libraries"}
              onClick={() => togglePanel("libraries")}
              testId="codeeditor-libraries-toggle"
            />
            <PanelToggle
              icon={<TerminalIcon fontSize="small" />}
              label={Blockly.Msg.codeeditor_serial_monitor}
              active={panel === "serial"}
              onClick={() => togglePanel("serial")}
              testId="codeeditor-serial-toggle"
            />
          </Box>
        </Box>

        {/* File tab */}
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-end",
            px: 1.5,
            pt: 0.75,
            bgcolor: "background.grey",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.75,
              mb: "-1px",
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
              borderBottomColor: "background.paper",
              borderRadius: "8px 8px 0 0",
              fontFamily: MONO_FONT,
              fontSize: 13,
              color: "text.primary",
            }}
          >
            <InsertDriveFileOutlinedIcon
              sx={{ fontSize: 16, color: "primary.main" }}
            />
            {FILENAME}.ino
            <Tooltip
              title={
                saveState === "saved"
                  ? Blockly.Msg.codeeditor_saved
                  : Blockly.Msg.codeeditor_saving
              }
              arrow
            >
              <Box
                data-testid="codeeditor-save-state"
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  ml: 0.5,
                  bgcolor:
                    saveState === "saved" ? "primary.main" : "warning.main",
                  transition: "background-color 0.2s ease-in-out",
                }}
              />
            </Tooltip>
          </Box>
        </Box>

        {/* Editor */}
        <Box sx={{ flex: 1, minHeight: 320, position: "relative" }}>
          {/* Absolute fill: a flex item has no definite height, so Monaco's
              height="100%" would otherwise collapse to a few pixels */}
          <Box sx={{ position: "absolute", inset: 0 }}>
            <MonacoEditor
              height="100%"
              language={ARDUINO_LANGUAGE}
              theme={ARDUINO_THEME}
              beforeMount={registerArduino}
              onMount={handleMount}
              onChange={handleChange}
              defaultValue={
                localStorage.getItem("ArduinoCode") ||
                formatSource(getBaseCode(selectedBoard))
              }
              loading={<CircularProgress size={28} />}
              options={{
                fontFamily: MONO_FONT,
                fontSize: 14,
                lineHeight: 22,
                tabSize: 2,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on",
                renderLineHighlight: "all",
                roundedSelection: true,
                bracketPairColorization: { enabled: false },
                guides: { indentation: true, bracketPairs: false },
                padding: { top: 12, bottom: 12 },
                automaticLayout: true,
                fixedOverflowWidgets: true,
              }}
            />
          </Box>
        </Box>

        {/* Bottom panel: serial monitor, libraries, openSenseMap */}
        <BottomPanel
          open={panel !== null}
          tab={panel || "serial"}
          onTabChange={setPanel}
          onClose={() => setPanel(null)}
          onLoadCode={setCode}
          serialRef={serialRef}
        />

        {/* Status bar */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            px: 1.5,
            height: 26,
            flexShrink: 0,
            bgcolor: "primary.dark",
            color: "primary.contrastText",
            fontSize: 12,
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 600 }}>
            {selectedBoard ? getBoardLabel(selectedBoard) : "–"}
          </Typography>
          {flashSupported && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  bgcolor: connected
                    ? "feedback.successLight"
                    : (theme) => alpha(theme.palette.common.white, 0.45),
                }}
              />
              <Typography variant="caption">
                {connected
                  ? `${Blockly.Msg.codeeditor_connected_to} ${deviceLabel}`
                  : Blockly.Msg.codeeditor_not_connected}
              </Typography>
            </Box>
          )}
          <Box sx={{ flex: 1 }} />
          <Typography variant="caption">
            {Blockly.Msg.codeeditor_line} {cursor.line},{" "}
            {Blockly.Msg.codeeditor_column} {cursor.column}
          </Typography>
          <Typography
            variant="caption"
            sx={{ display: { xs: "none", sm: "inline" } }}
          >
            UTF-8
          </Typography>
          <Typography
            variant="caption"
            sx={{ display: { xs: "none", sm: "inline" } }}
          >
            Arduino C++
          </Typography>
        </Box>
      </Box>

      <input
        ref={fileInputRef}
        type="file"
        accept=".ino,.cpp,.c,.h,.txt"
        hidden
        onChange={(e) => {
          openIno(e.target.files[0]);
          e.target.value = "";
        }}
      />

      <Snackbar
        open={snackbar.open}
        message={snackbar.message}
        type="error"
        snackbarKey={snackbar.key}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      />
      <UploadProgressDialog open={uploadOpen} onClose={closeUpload} />
      <ConnectDeviceDialog
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
      />

      <CompilationDialog
        open={compileCode !== null}
        onClose={() => setCompileCode(null)}
        selectedBoard={selectedBoard}
        code={compileCode || ""}
        filename={FILENAME}
      />

      <Dialog
        open={resetDialog}
        maxWidth="xs"
        fullWidth
        icon={<WarningAmberRoundedIcon sx={{ color: "warning.main" }} />}
        title={Blockly.Msg.resetDialog_headline}
        content={Blockly.Msg.resetDialog_text}
        onClose={() => setResetDialog(false)}
        actions={
          <>
            <Button
              onClick={() => setResetDialog(false)}
              sx={{ textTransform: "none" }}
            >
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              disableElevation
              onClick={() => {
                resetCode();
                setResetDialog(false);
              }}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.reset_text}
            </Button>
          </>
        }
      />
    </Box>
  );
};

export default CodeEditor;
