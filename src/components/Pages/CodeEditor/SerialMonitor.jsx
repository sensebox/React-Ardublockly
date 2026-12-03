import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { useSelector } from "react-redux";
import * as Blockly from "blockly/core";
import { BOARD_PROFILES, portFilters } from "@sensebox/flash-tool";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import UsbIcon from "@mui/icons-material/Usb";
import UsbOffIcon from "@mui/icons-material/UsbOff";
import DeleteSweepOutlinedIcon from "@mui/icons-material/DeleteSweepOutlined";

const BAUD_RATES = [9600, 19200, 57600, 115200];
const MAX_LINES = 1000;

// Only offer senseBox boards (MCU, MCU-S2, MCU-Eye) in the browser's port
// picker instead of every connected serial device.
const SENSEBOX_PORT_FILTERS = Object.values(BOARD_PROFILES)
  .flatMap((profile) => portFilters(profile))
  .filter(
    (filter, index, all) =>
      all.findIndex(
        (other) =>
          other.usbVendorId === filter.usbVendorId &&
          other.usbProductId === filter.usbProductId,
      ) === index,
  );

const formatTime = (date) =>
  date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }) + `.${String(date.getMilliseconds()).padStart(3, "0")}`;

const matchesSensebox = (port) => {
  const info = port.getInfo?.() ?? {};
  return SENSEBOX_PORT_FILTERS.some(
    (filter) =>
      filter.usbVendorId === info.usbVendorId &&
      (filter.usbProductId === undefined ||
        filter.usbProductId === info.usbProductId),
  );
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Serial monitor in the style of the Arduino IDE: toolbar on top,
 * monospaced, auto-scrolling output below.
 *
 * Exposes an imperative API (via ref) so the editor can free the port for an
 * upload and reconnect afterwards: isConnected(), pauseForUpload(),
 * reconnect(), cancelReconnect().
 */
const SerialMonitor = forwardRef(function SerialMonitor(props, ref) {
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const supported = typeof navigator !== "undefined" && "serial" in navigator;

  const [lines, setLines] = useState([]);
  const [partial, setPartial] = useState("");
  const [connected, setConnected] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const [showTimestamps, setShowTimestamps] = useState(false);
  const [baudRate, setBaudRate] = useState(9600);

  const portRef = useRef(null);
  const lastPortRef = useRef(null);
  const readerRef = useRef(null);
  const loopRef = useRef(null);
  const keepReading = useRef(false);
  const cancelReconnectRef = useRef(false);
  const bufferRef = useRef("");
  const outputRef = useRef(null);
  const baudRef = useRef(baudRate);
  baudRef.current = baudRate;

  const appendText = (text) => {
    const combined = bufferRef.current + text;
    const parts = combined.split(/\r?\n/);
    bufferRef.current = parts.pop();
    setPartial(bufferRef.current);
    if (parts.length > 0) {
      const now = new Date();
      setLines((prev) =>
        [...prev, ...parts.map((line) => ({ time: now, text: line }))].slice(
          -MAX_LINES,
        ),
      );
    }
  };

  const appendNote = (text) => appendText(`\n— ${text} —\n`);

  const readLoop = async (port) => {
    const decoder = new TextDecoder();
    try {
      while (port.readable && keepReading.current) {
        const reader = port.readable.getReader();
        readerRef.current = reader;
        try {
          for (;;) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) appendText(decoder.decode(value, { stream: true }));
          }
        } catch (error) {
          appendText(`\n${String(error)}\n`);
        } finally {
          reader.releaseLock();
        }
      }
    } finally {
      try {
        await port.close();
      } catch {
        // already closed (e.g. the board was reset)
      }
      portRef.current = null;
      readerRef.current = null;
      setConnected(false);
    }
  };

  const openPort = async (port) => {
    await port.open({ baudRate: baudRef.current });
    portRef.current = port;
    lastPortRef.current = port;
    keepReading.current = true;
    setConnected(true);
    loopRef.current = readLoop(port);
  };

  const connect = async () => {
    cancelReconnectRef.current = true;
    try {
      const port = await navigator.serial.requestPort({
        filters: SENSEBOX_PORT_FILTERS,
      });
      await openPort(port);
    } catch (error) {
      // user cancelled the port picker or the port could not be opened
      if (error?.name !== "NotFoundError") appendText(`\n${String(error)}\n`);
    }
  };

  // Stops reading and resolves once the port is closed.
  const disconnect = async () => {
    keepReading.current = false;
    try {
      await readerRef.current?.cancel();
    } catch {
      // ignore
    }
    try {
      await loopRef.current;
    } catch {
      // ignore
    }
    loopRef.current = null;
  };

  // Reconnects to the last used (or any permitted senseBox) port without a
  // picker. Retries for a while because the board restarts after an upload.
  const reconnect = async ({ attempts = 15, interval = 1000 } = {}) => {
    cancelReconnectRef.current = false;
    setReconnecting(true);
    try {
      for (let i = 0; i < attempts; i++) {
        await wait(interval);
        if (cancelReconnectRef.current) return false;
        const ports = await navigator.serial.getPorts();
        const candidates = [
          ports.includes(lastPortRef.current) ? lastPortRef.current : null,
          ...ports.filter(matchesSensebox),
        ].filter(Boolean);
        for (const port of candidates) {
          try {
            await openPort(port);
            appendNote(Blockly.Msg.serial_reconnected);
            return true;
          } catch {
            // not ready yet, try the next port / attempt
          }
        }
      }
      appendNote(Blockly.Msg.serial_reconnect_failed);
      return false;
    } finally {
      setReconnecting(false);
    }
  };

  useImperativeHandle(ref, () => ({
    isConnected: () => portRef.current !== null,
    pauseForUpload: async () => {
      appendNote(Blockly.Msg.serial_upload_paused);
      await disconnect();
    },
    reconnect,
    cancelReconnect: () => {
      cancelReconnectRef.current = true;
    },
  }));

  const clear = () => {
    bufferRef.current = "";
    setPartial("");
    setLines([]);
  };

  // close the port when the component unmounts
  useEffect(
    () => () => {
      cancelReconnectRef.current = true;
      disconnect();
    },
    [],
  );

  // keep the newest output in view
  useEffect(() => {
    const el = outputRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, partial]);

  if (!supported) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          {Blockly.Msg.serial_unsupported}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1.5,
          px: 2,
          py: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        {connected ? (
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<UsbOffIcon />}
            onClick={disconnect}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            {Blockly.Msg.serial_disconnect}
          </Button>
        ) : reconnecting ? (
          <Button
            size="small"
            variant="outlined"
            startIcon={<CircularProgress size={14} />}
            onClick={() => {
              cancelReconnectRef.current = true;
            }}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            {Blockly.Msg.serial_reconnecting}
          </Button>
        ) : (
          <Button
            size="small"
            variant="contained"
            disableElevation
            startIcon={<UsbIcon />}
            onClick={connect}
            data-testid="codeeditor-serial-connect"
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            {Blockly.Msg.serial_connect}
          </Button>
        )}
        <Select
          size="small"
          value={baudRate}
          disabled={connected}
          onChange={(e) => setBaudRate(e.target.value)}
          inputProps={{ "aria-label": Blockly.Msg.serial_baudrate }}
          sx={{ fontSize: 13, "& .MuiSelect-select": { py: 0.5 } }}
        >
          {BAUD_RATES.map((rate) => (
            <MenuItem key={rate} value={rate}>
              {rate} baud
            </MenuItem>
          ))}
        </Select>
        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={showTimestamps}
              onChange={(e) => setShowTimestamps(e.target.checked)}
            />
          }
          label={
            <Typography variant="body2">
              {Blockly.Msg.serial_timestamps}
            </Typography>
          }
        />
        <Box sx={{ flex: 1 }} />
        <Button
          size="small"
          startIcon={<DeleteSweepOutlinedIcon />}
          onClick={clear}
          sx={{ textTransform: "none" }}
        >
          {Blockly.Msg.serial_clear}
        </Button>
      </Box>

      <Box
        ref={outputRef}
        sx={{
          flex: 1,
          overflow: "auto",
          px: 2,
          py: 1,
          fontFamily:
            "'JetBrains Mono', 'Fira Code', Menlo, Consolas, monospace",
          fontSize: 13,
          lineHeight: 1.6,
          color: "code.foreground",
          whiteSpace: "pre-wrap",
          wordBreak: "break-all",
        }}
      >
        {lines.length === 0 && !partial ? (
          <Typography variant="body2" sx={{ color: "text.secondary", py: 1 }}>
            {Blockly.Msg.serial_empty}
          </Typography>
        ) : (
          <>
            {lines.map((line, i) => (
              <div key={i}>
                {showTimestamps && (
                  <Box component="span" sx={{ color: "code.muted", mr: 1.5 }}>
                    {formatTime(line.time)} →
                  </Box>
                )}
                {line.text}
              </div>
            ))}
            {partial && <div>{partial}</div>}
          </>
        )}
      </Box>
    </Box>
  );
});

export default SerialMonitor;
