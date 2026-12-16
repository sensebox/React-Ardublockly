import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import * as Blockly from "blockly/core";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import LibraryBooksOutlinedIcon from "@mui/icons-material/LibraryBooksOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import RouterOutlinedIcon from "@mui/icons-material/RouterOutlined";
import SearchIcon from "@mui/icons-material/Search";
import TerminalIcon from "@mui/icons-material/Terminal";

import SerialMonitor from "./SerialMonitor";

export const PANEL_HEIGHT = 260;

function LibrariesList({ libraries }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return libraries;
    return libraries.filter(
      (lib) =>
        lib.name?.toLowerCase().includes(q) ||
        lib.sentence?.toLowerCase().includes(q),
    );
  }, [libraries, query]);

  return (
    <Box sx={{ p: 2 }}>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="body2" sx={{ color: "text.secondary", flex: 1 }}>
          {Blockly.Msg.codeeditor_libraries_text}
        </Typography>
        <TextField
          size="small"
          placeholder={Blockly.Msg.codeeditor_libraries_search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          sx={{ width: { sm: 260 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>
      {filtered.length === 0 ? (
        <Typography variant="body2" sx={{ color: "text.secondary" }}>
          {Blockly.Msg.codeeditor_libraries_empty}
        </Typography>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },
            gap: 1.5,
          }}
        >
          {filtered.map((library, index) => (
            <Box
              key={`${library.name}-${index}`}
              sx={{
                border: 1,
                borderColor: "divider",
                borderRadius: 2,
                px: 2,
                py: 1.25,
                transition: "all 0.2s ease-in-out",
                "&:hover": { borderColor: "primary.main", boxShadow: 2 },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
                <Link
                  href={library.website}
                  target="_blank"
                  rel="noreferrer"
                  underline="hover"
                  sx={{ fontWeight: 600, fontSize: 14 }}
                >
                  {library.name}
                  <OpenInNewIcon
                    sx={{ fontSize: 13, ml: 0.5, verticalAlign: "middle" }}
                  />
                </Link>
                <Typography
                  variant="caption"
                  sx={{ color: "text.secondary", ml: "auto" }}
                >
                  v{library.version}
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                {Blockly.Msg.codeeditor_libraries_author}: {library.author}
              </Typography>
              {library.sentence && (
                <Typography variant="body2" sx={{ mt: 0.5, fontSize: 13 }}>
                  {library.sentence}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function OsemCodes({ boxes, onLoadCode }) {
  const loadScript = (id) => {
    axios
      .get(`https://api.opensensemap.org/boxes/${id}/script/`)
      .then((res) => onLoadCode(res.data));
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
        {Blockly.Msg.codeeditor_osem_text}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {boxes.map((box) => (
          <Button
            key={box._id}
            variant="outlined"
            startIcon={<RouterOutlinedIcon />}
            onClick={() => loadScript(box._id)}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            {box.name}
          </Button>
        ))}
      </Box>
    </Box>
  );
}

/**
 * Collapsible bottom panel (like the Arduino IDE output / serial monitor
 * area). All tabs stay mounted so the serial connection survives tab changes.
 */
export default function BottomPanel({
  open,
  tab,
  onTabChange,
  onClose,
  onLoadCode,
  serialRef,
}) {
  const user = useSelector((state) => state.auth.user);
  const compilerUrl = useSelector((state) => state.general.compiler);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((state) => state.general.language);

  const boxes = Array.isArray(user?.boxes) ? user.boxes : [];
  const [libraries, setLibraries] = useState([]);

  useEffect(() => {
    if (!compilerUrl) return;
    // fetch instead of axios: the global axios interceptor adds the user's
    // Authorization header, which the compiler's CORS policy rejects.
    fetch(`${compilerUrl}/libraries?format=json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        const userLibs = data.installed_libraries
          .map(({ library }) => library)
          .filter((lib) => lib.location === "user")
          .sort((a, b) => a.name.localeCompare(b.name));
        setLibraries(userLibs);
      })
      .catch((err) => console.error("Could not load libraries", err));
  }, [compilerUrl]);

  const tabSx = { minHeight: 40, textTransform: "none", py: 0 };
  const activeTab = tab === "osem" && boxes.length === 0 ? "serial" : tab;

  return (
    <Collapse in={open}>
      <Box sx={{ borderTop: 1, borderColor: "divider" }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            pl: 1,
            pr: 0.5,
            bgcolor: "background.grey",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={(e, value) => onTabChange(value)}
            variant="scrollable"
            sx={{ minHeight: 40, flex: 1 }}
          >
            <Tab
              value="serial"
              icon={<TerminalIcon fontSize="small" />}
              iconPosition="start"
              label={Blockly.Msg.codeeditor_serial_monitor}
              sx={tabSx}
            />
            <Tab
              value="libraries"
              icon={<LibraryBooksOutlinedIcon fontSize="small" />}
              iconPosition="start"
              label={Blockly.Msg.codeeditor_libraries_tab}
              sx={tabSx}
            />
            {boxes.length > 0 && (
              <Tab
                value="osem"
                icon={<RouterOutlinedIcon fontSize="small" />}
                iconPosition="start"
                label={Blockly.Msg.codeeditor_osem_codes}
                sx={tabSx}
              />
            )}
          </Tabs>
          <Tooltip title={Blockly.Msg.codeeditor_close_panel} arrow>
            <IconButton
              size="small"
              onClick={onClose}
              aria-label={Blockly.Msg.codeeditor_close_panel}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
        <Box sx={{ height: PANEL_HEIGHT, overflow: "auto" }}>
          <Box
            sx={{
              display: activeTab === "serial" ? "block" : "none",
              height: "100%",
            }}
          >
            <SerialMonitor ref={serialRef} />
          </Box>
          <Box sx={{ display: activeTab === "libraries" ? "block" : "none" }}>
            <LibrariesList libraries={libraries} />
          </Box>
          {boxes.length > 0 && (
            <Box sx={{ display: activeTab === "osem" ? "block" : "none" }}>
              <OsemCodes boxes={boxes} onLoadCode={onLoadCode} />
            </Box>
          )}
        </Box>
      </Box>
    </Collapse>
  );
}
