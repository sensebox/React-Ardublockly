import React, { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import * as Blockly from "blockly/core";

import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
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

const formatTime = (date) =>
  date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }) + `.${String(date.getMilliseconds()).padStart(3, "0")}`;

/**
 * Serial monitor in the style of the Arduino IDE: toolbar on top,
 * monospaced, auto-scrolling output below.
 */
const SerialMonitor = () => {
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const supported = typeof navigator !== "undefined" && "serial" in navigator;

  const [lines, setLines] = useState([]);
  const [partial, setPartial] = useState("");
  const [connected, setConnected] = useState(false);
  const [showTimestamps, setShowTimestamps] = useState(false);
  const [baudRate, setBaudRate] = useState(9600);

  const portRef = useRef(null);
  const readerRef = useRef(null);
  const keepReading = useRef(false);
  const bufferRef = useRef("");
  const outputRef = useRef(null);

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

  const connect = async () => {
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate });
      portRef.current = port;
      keepReading.current = true;
      setConnected(true);

      const decoder = new TextDecoder();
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
      await port.close();
    } catch (error) {
      // user cancelled the port picker or the port could not be opened
      if (error?.name !== "NotFoundError") appendText(`\n${String(error)}\n`);
    } finally {
      portRef.current = null;
      readerRef.current = null;
      setConnected(false);
    }
  };

  const disconnect = async () => {
    keepReading.current = false;
    try {
      await readerRef.current?.cancel();
    } catch {
      // ignore
    }
  };

  const clear = () => {
    bufferRef.current = "";
    setPartial("");
    setLines([]);
  };

  // close the port when the component unmounts
  useEffect(() => () => disconnect(), []);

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
          color: "#434F54",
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
                  <Box component="span" sx={{ color: "#95A5A6", mr: 1.5 }}>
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
};

export default SerialMonitor;
