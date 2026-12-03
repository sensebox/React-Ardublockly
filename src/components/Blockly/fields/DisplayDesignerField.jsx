import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import * as Blockly from "blockly/core";
import {
  Box,
  Button,
  Chip,
  Divider,
  IconButton,
  InputBase,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  Popper,
  Stack,
  TextField,
  ToggleButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import HorizontalRuleIcon from "@mui/icons-material/HorizontalRule";
import CropSquareIcon from "@mui/icons-material/CropSquare";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import TextFieldsIcon from "@mui/icons-material/TextFields";
import NumbersIcon from "@mui/icons-material/Numbers";
import BarChartIcon from "@mui/icons-material/BarChart";
import BatteryStdIcon from "@mui/icons-material/BatteryStd";
import DeleteIcon from "@mui/icons-material/Delete";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import FlipToFrontIcon from "@mui/icons-material/FlipToFront";
import FlipToBackIcon from "@mui/icons-material/FlipToBack";
import EditIcon from "@mui/icons-material/Edit";
import TextIncreaseIcon from "@mui/icons-material/TextIncrease";
import TextDecreaseIcon from "@mui/icons-material/TextDecrease";
import FormatColorFillIcon from "@mui/icons-material/FormatColorFill";
import TuneIcon from "@mui/icons-material/Tune";
import GridOnIcon from "@mui/icons-material/GridOn";
import InvertColorsIcon from "@mui/icons-material/InvertColors";
import {
  DEFAULT_SAMPLE,
  HEIGHT,
  WIDTH,
  PIXEL_AREA,
  PIXEL_OFF,
  PIXEL_ON,
  isPlaceholder,
  moveShape,
  sanitizeShape,
  shapeBounds,
  shapeElements,
} from "@/components/Blockly/fields/displayDesign";
import {
  OLED_HEIGHT,
  OLED_WIDTH,
  oledFrameImage,
} from "@/components/Blockly/helpers/oledFrame";
import Dialog from "@/components/ui/Dialog";
import theme from "@/theme";

const message = (key) => Blockly.Msg[`sensebox_display_designer_${key}`];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const SELECTION_COLOR = "#ffca3a";
// darker, so the selection stays visible on an inverted (white) display
const SELECTION_COLOR_INVERTED = "#e08e00";
const GRID_COLOR = theme.palette.primary.main;
const OLED_FRAME_IMAGE = oledFrameImage();
const percent = (value, total) => `${(value / total) * 100}%`;
const DOUBLE_CLICK_MS = 400;
const AXIS_X = [0, 32, 64, 96, 128];
const AXIS_Y = [0, 32, 64];
// Blinking text cursor while a text is edited on the display
const CARET_STYLE =
  ".dd-caret{animation:dd-blink 1s step-end infinite}" +
  "@keyframes dd-blink{50%{opacity:0}}";

// Material "Edit" icon (24 x 24), for the badge on a selected text
const PENCIL_PATH =
  "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z";

/** x (display pixels) of the gap before character `index` of a text. */
const caretX = (shape, index) =>
  shape.x + index * 6 * shape.size - (index > 0 ? shape.size / 2 : 0);
/** Character gap of a text closest to the display x position. */
const caretIndexAt = (shape, x) =>
  clamp(Math.round((x - shape.x) / (6 * shape.size)), 0, shape.text.length);

// Styles shared with the other dialogs (see ui/Dialog, ResetWorkspace, CodeViewer)
const textButtonSx = { textTransform: "none" };
const primaryButtonSx = { textTransform: "none", fontWeight: 600 };
const addButtonSx = {
  textTransform: "none",
  fontWeight: 600,
  borderRadius: 2,
  "& .MuiButton-startIcon": { mr: 0.5 },
};
const panelSx = {
  borderRadius: 3,
  border: 1,
  borderColor: "divider",
  p: 2,
};
const placeholderTint = "rgba(78, 175, 71, 0.12)";

/** What can be added with the + buttons; placeholders become block inputs. */
const ADD_ITEMS = [
  { kind: "text", icon: <TextFieldsIcon /> },
  { kind: "value", icon: <NumbersIcon /> },
  { kind: "bar", icon: <BarChartIcon /> },
  { kind: "battery", icon: <BatteryStdIcon /> },
  { kind: "line", icon: <HorizontalRuleIcon />, shape: true },
  { kind: "rect", icon: <CropSquareIcon />, shape: true },
  { kind: "circle", icon: <RadioButtonUncheckedIcon />, shape: true },
];
const ICONS = Object.fromEntries(
  ADD_ITEMS.map(({ kind, icon }) => [kind, icon]),
);
const kindOf = (shape) => (shape.type === "bar" ? shape.style : shape.type);

// shapeElements describes plain SVG; React wants camelCase attributes
const REACT_ATTRS = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "xml:space": "xmlSpace",
};
const toReactAttrs = (attrs) =>
  Object.fromEntries(
    Object.entries(attrs).map(([key, value]) => [
      REACT_ATTRS[key] || key,
      value,
    ]),
  );

function ShapeView({ shape, inverted }) {
  return shapeElements(shape, inverted).map(({ tag, attrs, text }, index) =>
    React.createElement(tag, { key: index, ...toReactAttrs(attrs) }, text),
  );
}

/** A new shape of the given kind with its default size, at the origin. */
function newShape(kind, id, name) {
  const base = { id, color: "WHITE", x: 0, y: 0 };
  switch (kind) {
    case "line":
      return { id, type: "line", color: "WHITE", x1: 0, y1: 0, x2: 39, y2: 0 };
    case "rect":
      return { ...base, type: "rect", w: 30, h: 16, fill: false };
    case "circle":
      return { ...base, type: "circle", x: 10, y: 10, r: 10, fill: false };
    case "text":
      return { ...base, type: "text", size: 1, text: message("text_default") };
    case "value":
      return { ...base, type: "value", size: 2, name, sample: DEFAULT_SAMPLE };
    case "bar":
      return {
        ...base,
        type: "bar",
        style: "bar",
        w: 40,
        h: 8,
        min: 0,
        max: 100,
        name,
      };
    case "battery":
      return {
        ...base,
        type: "bar",
        style: "battery",
        w: 20,
        h: 10,
        min: 0,
        max: 100,
        name,
      };
    default:
      return null;
  }
}

/** Handles to resize the selected shape: [name, x, y]. */
function shapeHandles(shape) {
  switch (shape.type) {
    case "line":
      return [
        ["start", shape.x1, shape.y1],
        ["end", shape.x2, shape.y2],
      ];
    case "rect":
    case "bar":
      return [["corner", shape.x + shape.w - 1, shape.y + shape.h - 1]];
    case "circle":
      return [["radius", shape.x + shape.r, shape.y]];
    default:
      return [];
  }
}

function resizeShape(shape, handle, point) {
  switch (handle) {
    case "start":
      return { ...shape, x1: point.x, y1: point.y };
    case "end":
      return { ...shape, x2: point.x, y2: point.y };
    case "corner":
      return {
        ...shape,
        w: Math.max(1, point.x - shape.x + 1),
        h: Math.max(1, point.y - shape.y + 1),
      };
    case "radius":
      return {
        ...shape,
        r: Math.max(
          1,
          Math.round(Math.hypot(point.x - shape.x, point.y - shape.y)),
        ),
      };
    default:
      return shape;
  }
}

/** Main and secondary line of a shape in the element list. */
function shapeTitle(shape) {
  const kind = message(`add_${kindOf(shape)}`);
  if (shape.type === "text") return [shape.text, kind];
  if (isPlaceholder(shape)) return [shape.name, kind];
  if (shape.type === "rect") return [kind, `${shape.w} × ${shape.h}`];
  if (shape.type === "circle") return [kind, `⌀ ${2 * shape.r + 1}`];
  const { w, h } = shapeBounds(shape);
  return [kind, `${Math.round(Math.hypot(w - 1, h - 1)) + 1} px`];
}

/** Position as used by the generated code (circle: centre, line: ends). */
const shapePosition = (shape) =>
  shape.type === "line"
    ? `${shape.x1},${shape.y1} → ${shape.x2},${shape.y2}`
    : `x ${shape.x} · y ${shape.y}`;

/** Number input that allows empty or partial text while typing. */
function NumberField({ label, value, onChange, step = 1 }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <TextField
      label={label}
      type="number"
      size="small"
      value={text}
      inputProps={{ step }}
      onChange={(event) => {
        setText(event.target.value);
        const number = Number(event.target.value);
        if (event.target.value !== "" && Number.isFinite(number)) {
          onChange(number);
        }
      }}
      onBlur={() => setText(String(value))}
      sx={{ flex: 1 }}
    />
  );
}

function ToolbarButton({ title, action, children, ...props }) {
  return (
    <Tooltip title={title}>
      <span>
        <IconButton
          size="small"
          aria-label={title}
          data-action={action}
          {...props}
        >
          {children}
        </IconButton>
      </span>
    </Tooltip>
  );
}

/** Floating toolbar next to the selected shape with its settings. */
function SelectionToolbar({
  shape,
  settingsOpen,
  onToggleSettings,
  onChange,
  onEditText,
  onDuplicate,
  onDelete,
  onReorder,
}) {
  const set = (key) => (value) => onChange({ ...shape, [key]: value });
  const hasSize = shape.type === "text" || shape.type === "value";
  const hasFill = shape.type === "rect" || shape.type === "circle";

  return (
    <Paper
      elevation={6}
      data-testid="display-designer-toolbar"
      sx={{ borderRadius: 3, overflow: "hidden" }}
    >
      <Stack direction="row" alignItems="center" sx={{ p: 0.5 }}>
        {shape.type === "text" && (
          <Button
            size="small"
            startIcon={<EditIcon fontSize="small" />}
            data-action="edit-text"
            onClick={onEditText}
            sx={{ ...primaryButtonSx, borderRadius: 2, px: 1, mr: 0.5 }}
          >
            {message("edit_text")}
          </Button>
        )}
        {hasSize && (
          <>
            <ToolbarButton
              title={message("size_smaller")}
              action="size-down"
              disabled={shape.size <= 1}
              onClick={() => set("size")(shape.size - 1)}
            >
              <TextDecreaseIcon fontSize="small" />
            </ToolbarButton>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, minWidth: 16, textAlign: "center" }}
            >
              {shape.size}
            </Typography>
            <ToolbarButton
              title={message("size_larger")}
              action="size-up"
              disabled={shape.size >= 4}
              onClick={() => set("size")(shape.size + 1)}
            >
              <TextIncreaseIcon fontSize="small" />
            </ToolbarButton>
          </>
        )}
        {hasFill && (
          <ToolbarButton
            title={message("prop_filled")}
            action="fill"
            aria-pressed={shape.fill}
            color={shape.fill ? "primary" : "default"}
            onClick={() => set("fill")(!shape.fill)}
          >
            <FormatColorFillIcon fontSize="small" />
          </ToolbarButton>
        )}
        <ToolbarButton
          title={message("settings")}
          action="settings"
          aria-expanded={settingsOpen}
          color={settingsOpen ? "primary" : "default"}
          onClick={onToggleSettings}
        >
          <TuneIcon fontSize="small" />
        </ToolbarButton>
        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
        <ToolbarButton
          title={message("duplicate")}
          action="duplicate"
          onClick={onDuplicate}
        >
          <ContentCopyIcon fontSize="small" />
        </ToolbarButton>
        <ToolbarButton
          title={message("delete")}
          action="delete"
          color="error"
          onClick={onDelete}
        >
          <DeleteIcon fontSize="small" />
        </ToolbarButton>
      </Stack>
      {settingsOpen && (
        <Stack
          spacing={1.5}
          sx={{
            p: 1.5,
            pt: 2,
            width: 280,
            maxHeight: "45vh",
            overflowY: "auto",
            borderTop: 1,
            borderColor: "divider",
          }}
        >
          {isPlaceholder(shape) && (
            <TextField
              label={message("prop_name")}
              size="small"
              value={shape.name}
              inputProps={{ maxLength: 40 }}
              helperText={message("prop_name_hint")}
              onChange={(event) => set("name")(event.target.value)}
            />
          )}
          {shape.type === "value" && (
            <TextField
              label={message("prop_sample")}
              size="small"
              value={shape.sample}
              inputProps={{ maxLength: 40 }}
              helperText={message("prop_sample_hint")}
              onChange={(event) => set("sample")(event.target.value)}
            />
          )}
          {shape.type === "bar" && (
            <Stack direction="row" spacing={1}>
              <NumberField
                label={message("prop_min")}
                value={shape.min}
                step="any"
                onChange={set("min")}
              />
              <NumberField
                label={message("prop_max")}
                value={shape.max}
                step="any"
                onChange={set("max")}
              />
            </Stack>
          )}
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              startIcon={<FlipToFrontIcon />}
              sx={textButtonSx}
              onClick={() => onReorder(true)}
            >
              {message("front")}
            </Button>
            <Button
              size="small"
              startIcon={<FlipToBackIcon />}
              sx={textButtonSx}
              onClick={() => onReorder(false)}
            >
              {message("back")}
            </Button>
          </Stack>
        </Stack>
      )}
    </Paper>
  );
}

/** Text or placeholder name, editable right in the element list. */
function TitleInput({ value, label, onChange, onFocus }) {
  const original = useRef(value);
  const justFocused = useRef(false);
  const [focused, setFocused] = useState(false);
  return (
    <Tooltip
      title={message("click_to_edit")}
      placement="top-start"
      disableHoverListener={focused}
      disableFocusListener
    >
      <InputBase
        fullWidth
        value={value}
        inputProps={{
          maxLength: 40,
          "aria-label": label,
          "data-testid": "element-title-input",
        }}
        endAdornment={
          <EditIcon
            sx={{
              fontSize: 16,
              ml: 0.5,
              color: focused ? "primary.main" : "text.disabled",
            }}
          />
        }
        onFocus={(event) => {
          original.current = value;
          justFocused.current = true;
          setFocused(true);
          // select everything, so typing replaces the old text
          event.target.select();
          onFocus();
        }}
        // keep the selection from the focus instead of placing the caret
        onMouseUp={(event) => {
          if (justFocused.current) event.preventDefault();
          justFocused.current = false;
        }}
        // keep the click and the ripple away from the list row
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          event.stopPropagation();
          if (event.key === "Enter") event.target.blur();
          if (event.key === "Escape") {
            onChange(original.current);
            event.target.blur();
          }
        }}
        onBlur={() => {
          setFocused(false);
          justFocused.current = false;
          if (value.trim() === "") onChange(original.current);
        }}
        onChange={(event) => onChange(event.target.value)}
        sx={{
          fontSize: 14,
          fontWeight: 600,
          borderRadius: 1,
          px: 0.5,
          mx: -0.5,
          cursor: "text",
          "&:hover": { bgcolor: "action.hover" },
          "&:hover .MuiSvgIcon-root": { color: "primary.main" },
          "&.Mui-focused": {
            bgcolor: "background.paper",
            boxShadow: (t) => `0 0 0 2px ${t.palette.primary.main}`,
          },
          "& input": {
            p: 0,
            height: 22,
            textDecoration: focused ? "none" : "underline dashed",
            textDecorationColor: "rgba(0, 0, 0, 0.35)",
            textUnderlineOffset: 4,
          },
        }}
      />
    </Tooltip>
  );
}

function ElementList({
  shapes,
  selectedId,
  onSelect,
  onRename,
  onDuplicate,
  onDelete,
}) {
  return (
    <Box sx={panelSx}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          {message("elements")}
        </Typography>
        <Chip size="small" label={shapes.length} />
      </Stack>
      {shapes.length === 0 ? (
        <Stack alignItems="center" spacing={1} sx={{ py: 3, px: 1 }}>
          <AddCircleOutlineIcon sx={{ color: "text.disabled", fontSize: 32 }} />
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", textAlign: "center" }}
          >
            {message("no_elements")}
          </Typography>
        </Stack>
      ) : (
        <List
          dense
          disablePadding
          sx={{ maxHeight: 360, overflow: "auto", mx: -1 }}
        >
          {[...shapes].reverse().map((shape) => {
            const [title, subtitle] = shapeTitle(shape);
            const placeholder = isPlaceholder(shape);
            const selected = shape.id === selectedId;
            return (
              <ListItem
                key={shape.id}
                disablePadding
                data-element={shape.id}
                secondaryAction={
                  <Stack direction="row" className="row-actions">
                    <ToolbarButton
                      title={message("duplicate")}
                      onClick={() => onDuplicate(shape)}
                    >
                      <ContentCopyIcon fontSize="small" />
                    </ToolbarButton>
                    <ToolbarButton
                      title={message("delete")}
                      onClick={() => onDelete(shape.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </ToolbarButton>
                  </Stack>
                }
                sx={{
                  "& .row-actions": {
                    opacity: selected ? 1 : 0,
                    transition: "opacity 120ms",
                  },
                  "&:hover .row-actions, &:focus-within .row-actions": {
                    opacity: 1,
                  },
                }}
              >
                <ListItemButton
                  selected={selected}
                  onClick={() => onSelect(shape.id)}
                  sx={{
                    borderRadius: 2,
                    pr: "80px !important",
                    "&.Mui-selected, &.Mui-selected:hover": {
                      bgcolor: placeholderTint,
                    },
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 44 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        bgcolor: placeholder ? placeholderTint : "grey.100",
                        color: placeholder ? "primary.main" : "text.secondary",
                        "& svg": { fontSize: 20 },
                      }}
                    >
                      {ICONS[kindOf(shape)]}
                    </Box>
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      shape.type === "text" || placeholder ? (
                        <TitleInput
                          value={title}
                          label={message(
                            shape.type === "text" ? "prop_text" : "prop_name",
                          )}
                          onChange={(value) => onRename(shape, value)}
                          onFocus={() => onSelect(shape.id, false)}
                        />
                      ) : (
                        title
                      )
                    }
                    primaryTypographyProps={{
                      variant: "body2",
                      fontWeight: 600,
                      noWrap: true,
                    }}
                    secondaryTypographyProps={{ component: "div" }}
                    secondary={
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        useFlexGap
                        flexWrap="wrap"
                        sx={{ minWidth: 0, rowGap: 0.25 }}
                      >
                        <Typography variant="caption" noWrap>
                          {subtitle}
                        </Typography>
                        <Typography
                          variant="caption"
                          noWrap
                          data-testid="element-position"
                          sx={{
                            fontFamily: "monospace",
                            px: 0.5,
                            borderRadius: 1,
                            bgcolor: "grey.100",
                            color: "text.secondary",
                          }}
                        >
                          {shapePosition(shape)}
                        </Typography>
                        {placeholder && (
                          <Chip
                            size="small"
                            color="primary"
                            variant="outlined"
                            label={message("placeholder_input")}
                            sx={{ height: 18, fontSize: 11 }}
                          />
                        )}
                      </Stack>
                    }
                  />
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      )}
    </Box>
  );
}

/** Dotted grid, centre guides; the axis labels are drawn outside the svg. */
function Grid() {
  const dots = [];
  for (let x = 8; x < WIDTH; x += 8) {
    for (let y = 8; y < HEIGHT; y += 8) {
      dots.push(
        <circle
          key={`${x},${y}`}
          cx={x}
          cy={y}
          r={x % 32 === 0 && y % 32 === 0 ? 0.6 : 0.35}
        />,
      );
    }
  }
  return (
    <g pointerEvents="none">
      <g fill={GRID_COLOR} opacity={0.7}>
        {dots}
      </g>
      <g
        stroke={GRID_COLOR}
        strokeWidth={0.2}
        strokeDasharray="1 1.5"
        opacity={0.6}
      >
        <line x1={WIDTH / 2} y1={0} x2={WIDTH / 2} y2={HEIGHT} />
        <line x1={0} y1={HEIGHT / 2} x2={WIDTH} y2={HEIGHT / 2} />
      </g>
    </g>
  );
}

const axisLabelSx = {
  position: "absolute",
  fontFamily: "monospace",
  fontSize: 10,
  lineHeight: 1,
  color: "rgba(255, 255, 255, 0.75)",
  pointerEvents: "none",
  userSelect: "none",
};

function DisplayDesignerEditor({ block, onClose }) {
  const initial = block.getDesign();
  const [shapes, setShapes] = useState(initial.shapes);
  const [nextId, setNextId] = useState(initial.nextId);
  const [selectedId, setSelectedId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [caret, setCaret] = useState({ start: 0, end: 0 });
  const [grid, setGrid] = useState(true);
  const [inverted, setInverted] = useState(initial.inverted === true);
  const selectionColor = inverted ? SELECTION_COLOR_INVERTED : SELECTION_COLOR;
  const [hover, setHover] = useState(null);
  const svg = useRef(null);
  const drag = useRef(null);
  const lastDown = useRef(null);
  const editOriginal = useRef("");
  const textInput = useRef(null);
  const keepEditing = useRef(false);
  const caretRef = useRef(caret);
  caretRef.current = caret;
  const popperRef = useRef(null);
  const selectedRef = useRef(null);

  const selected = shapes.find((shape) => shape.id === selectedId) || null;
  const editing = shapes.find((shape) => shape.id === editingId) || null;
  selectedRef.current = selected;

  const updateShape = (id, update) =>
    setShapes((previous) =>
      previous.map((shape) => (shape.id === id ? update(shape) : shape)),
    );
  const select = (id) => {
    if (id !== selectedId) setSettingsOpen(false);
    setSelectedId(id);
  };

  // The toolbar follows the selected shape on the canvas
  const anchor = useMemo(
    () => ({
      // lets the toolbar follow when the dialog content scrolls
      get contextElement() {
        return svg.current;
      },
      getBoundingClientRect: () => {
        const shape = selectedRef.current;
        const rect = svg.current?.getBoundingClientRect();
        if (!shape || !rect) return new DOMRect();
        const box = shapeBounds(shape);
        const sx = rect.width / WIDTH;
        const sy = rect.height / HEIGHT;
        const left = rect.left + clamp(box.x, 0, WIDTH) * sx;
        const right = rect.left + clamp(box.x + box.w, 0, WIDTH) * sx;
        const top = rect.top + clamp(box.y, 0, HEIGHT) * sy;
        const bottom = rect.top + clamp(box.y + box.h, 0, HEIGHT) * sy;
        return new DOMRect(
          left,
          top,
          Math.max(1, right - left),
          Math.max(1, bottom - top),
        );
      },
    }),
    [],
  );
  useEffect(() => {
    popperRef.current?.update();
  });

  /** Unrounded display x of a pointer event, for placing the text cursor. */
  const exactX = (event) => {
    const rect = svg.current.getBoundingClientRect();
    return ((event.clientX - rect.left) / rect.width) * WIDTH;
  };

  const toPoint = (event) => {
    const rect = svg.current.getBoundingClientRect();
    return {
      x: clamp(
        Math.floor(((event.clientX - rect.left) / rect.width) * WIDTH),
        0,
        WIDTH - 1,
      ),
      y: clamp(
        Math.floor(((event.clientY - rect.top) / rect.height) * HEIGHT),
        0,
        HEIGHT - 1,
      ),
    };
  };

  const defaultName = (kind) => {
    const count =
      shapes.filter(
        (shape) =>
          isPlaceholder(shape) &&
          (kind === "value"
            ? shape.type === "value"
            : shape.type === "bar" && shape.style === kind),
      ).length + 1;
    return message(`${kind}_default`).replace("%1", count);
  };

  const insertShape = (shape) => {
    setShapes((previous) => [...previous, shape]);
    setNextId(shape.id + 1);
    setSettingsOpen(false);
    setSelectedId(shape.id);
    svg.current?.focus();
  };

  /** Adds a shape in the middle of the display, next to identical ones. */
  const addShape = (kind) => {
    const id = nextId;
    const name = ["value", "bar", "battery"].includes(kind)
      ? defaultName(kind)
      : undefined;
    let shape = sanitizeShape(newShape(kind, id, name), id);
    const box = shapeBounds(shape);
    shape = moveShape(
      shape,
      Math.floor((WIDTH - box.w) / 2) - box.x,
      Math.floor((HEIGHT - box.h) / 2) - box.y,
    );
    const taken = (candidate) => {
      const a = shapeBounds(candidate);
      return shapes.some((other) => {
        const b = shapeBounds(other);
        return other.type === candidate.type && a.x === b.x && a.y === b.y;
      });
    };
    for (let i = 0; i < 8 && taken(shape); i += 1) {
      shape = moveShape(shape, 4, 4);
    }
    if (kind === "text") {
      // render it right away, so it can be typed into within this click
      flushSync(() => insertShape(shape));
      startTextEdit(shape);
    } else {
      insertShape(shape);
    }
  };

  /*
   * Texts are edited right on the display: a hidden input takes the
   * keyboard (so umlauts, paste and on-screen keyboards work) and the
   * display draws the text, the cursor and the selection.
   */
  const setTextSelection = (start, end) => {
    setCaret({ start, end });
    textInput.current?.setSelectionRange(start, end);
  };
  const readTextSelection = (input) =>
    setCaret({ start: input.selectionStart, end: input.selectionEnd });
  const startTextEdit = (shape, start = 0, end = shape.text.length) => {
    editOriginal.current = shape.text;
    select(shape.id);
    setEditingId(shape.id);
    setCaret({ start, end });
    // focus synchronously, so touch devices open their keyboard
    const input = textInput.current;
    if (input) {
      input.focus({ preventScroll: true });
      input.setSelectionRange(start, end);
    }
  };
  const finishTextEdit = (cancel, refocus = true) => {
    if (!editing) return;
    if (cancel || editing.text.trim() === "") {
      updateShape(editing.id, (shape) => ({
        ...shape,
        text: editOriginal.current,
      }));
    }
    setEditingId(null);
    if (refocus) svg.current?.focus();
  };
  // Fallback when the input did not exist yet while starting to edit
  useEffect(() => {
    const input = textInput.current;
    if (editingId === null || !input) return;
    if (document.activeElement !== input) input.focus({ preventScroll: true });
    input.setSelectionRange(caret.start, caret.end);
  }, [editingId]);
  const openDetails = (shape) => {
    if (shape.type === "text") startTextEdit(shape);
    else setSettingsOpen(true);
  };

  const startDrag = (event, state) => {
    drag.current = state;
    try {
      svg.current.setPointerCapture(event.pointerId);
    } catch (error) {
      // The pointer is no longer active; dragging still works inside the svg
    }
  };

  /**
   * A pointerdown on the canvas is followed by the browser focusing the
   * canvas, which would end text editing. Keep the input focused instead;
   * the flag is cleared after this click in case no blur happens.
   */
  const holdTextFocus = () => {
    keepEditing.current = true;
    setTimeout(() => {
      keepEditing.current = false;
    }, 0);
  };

  const onCanvasPointerDown = (event) => {
    if (event.button !== 0) return;
    svg.current.focus();
    select(null);
  };

  const onShapePointerDown = (event, shape) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    if (shape.id === editingId) {
      // place the cursor; drag to select. The canvas takes the focus on
      // pointerdown, so the input gets it back after the blur.
      holdTextFocus();
      const index = caretIndexAt(shape, exactX(event));
      setTextSelection(index, index);
      startDrag(event, { mode: "caret", anchor: index });
      return;
    }
    const wasSelected = shape.id === selectedId;
    svg.current.focus();
    select(shape.id);
    const now = Date.now();
    const last = lastDown.current;
    lastDown.current = { id: shape.id, time: now };
    if (last?.id === shape.id && now - last.time < DOUBLE_CLICK_MS) {
      lastDown.current = null;
      if (shape.type === "text") holdTextFocus();
      openDetails(shape);
      return;
    }
    startDrag(event, {
      mode: "move",
      start: toPoint(event),
      original: shape,
      // a click on a selected text starts editing it
      clickToEdit: wasSelected && shape.type === "text",
    });
  };

  const onHandlePointerDown = (event, handle) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    startDrag(event, { mode: "resize", handle });
  };

  const onPointerMove = (event) => {
    const point = toPoint(event);
    setHover(point);
    const state = drag.current;
    if (!state) return;
    if (state.mode === "caret") {
      const index = caretIndexAt(editing, exactX(event));
      setTextSelection(
        Math.min(state.anchor, index),
        Math.max(state.anchor, index),
      );
    } else if (state.mode === "move") {
      const dx = point.x - state.start.x;
      const dy = point.y - state.start.y;
      if (dx || dy) state.moved = true;
      updateShape(state.original.id, () => moveShape(state.original, dx, dy));
    } else if (state.mode === "resize") {
      updateShape(selectedId, (shape) =>
        resizeShape(shape, state.handle, point),
      );
    }
  };

  const endDrag = (event) => {
    const state = drag.current;
    drag.current = null;
    if (state?.clickToEdit && !state.moved && event?.type === "pointerup") {
      const index = caretIndexAt(state.original, exactX(event));
      startTextEdit(state.original, index, index);
    } else if (state?.mode === "resize") {
      updateShape(selectedId, (shape) => sanitizeShape(shape, shape.id));
    }
  };

  const deleteShape = (id) => {
    setShapes((previous) => previous.filter((shape) => shape.id !== id));
    if (id === selectedId) select(null);
  };
  const duplicateShape = (shape) => {
    const copy = { ...moveShape(shape, 4, 4), id: nextId };
    if (isPlaceholder(copy)) {
      copy.name =
        copy.type === "value" ? defaultName("value") : defaultName(copy.style);
    }
    insertShape(copy);
  };
  const reorderSelected = (toFront) =>
    setShapes((previous) => {
      const rest = previous.filter((shape) => shape.id !== selectedId);
      return toFront ? [...rest, selected] : [selected, ...rest];
    });

  const onKeyDown = (event) => {
    if (!selected) return;
    const step = event.shiftKey ? 8 : 1;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (event.key === "Delete" || event.key === "Backspace") {
      event.preventDefault();
      deleteShape(selected.id);
    } else if (event.key === "Enter") {
      event.preventDefault();
      openDetails(selected);
    } else if (moves[event.key]) {
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      updateShape(selected.id, (shape) => moveShape(shape, dx, dy));
    }
  };

  const save = () => {
    block.setDesign({ shapes, nextId, inverted });
    onClose();
  };

  const bounds = selected && shapeBounds(selected);
  // x position of a display column on the OLED drawing, as a percentage
  const columnLeft = (x) =>
    percent(PIXEL_AREA.x + (x / WIDTH) * PIXEL_AREA.w, OLED_WIDTH);
  const rowTop = (y) =>
    percent(PIXEL_AREA.y + (y / HEIGHT) * PIXEL_AREA.h, OLED_HEIGHT);

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="lg"
      icon={<DashboardCustomizeIcon />}
      title={message("title")}
      subtitle={message("hint")}
      actions={
        <>
          <Button
            color="error"
            sx={textButtonSx}
            onClick={() => {
              setShapes([]);
              select(null);
            }}
          >
            {message("clear_all")}
          </Button>
          <Box sx={{ flex: 1 }} />
          <Button sx={textButtonSx} onClick={onClose}>
            {message("cancel")}
          </Button>
          <Button
            variant="contained"
            color="primary"
            disableElevation
            sx={primaryButtonSx}
            onClick={save}
          >
            {message("save")}
          </Button>
        </>
      }
    >
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <Stack spacing={1.5} sx={{ flex: "2 1 0", minWidth: 0 }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            useFlexGap
            flexWrap="wrap"
          >
            {ADD_ITEMS.map(({ kind, shape }, index) => (
              <React.Fragment key={kind}>
                {shape && !ADD_ITEMS[index - 1].shape && (
                  <Divider orientation="vertical" flexItem />
                )}
                <Tooltip title={message(`add_${kind}_tip`)}>
                  <Button
                    size="small"
                    variant={shape ? "outlined" : "contained"}
                    color="primary"
                    disableElevation
                    startIcon={<AddIcon />}
                    data-add={kind}
                    sx={addButtonSx}
                    onClick={() => addShape(kind)}
                  >
                    {message(`add_${kind}`)}
                  </Button>
                </Tooltip>
              </React.Fragment>
            ))}
            <Box sx={{ flex: 1 }} />
            <Tooltip title={message("invert_tip")}>
              <ToggleButton
                size="small"
                value="invert"
                selected={inverted}
                aria-label={message("invert")}
                data-testid="display-designer-invert"
                onChange={() => setInverted(!inverted)}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                  gap: 0.5,
                  "&.Mui-selected, &.Mui-selected:hover": {
                    bgcolor: placeholderTint,
                    color: "primary.main",
                  },
                }}
              >
                <InvertColorsIcon fontSize="small" />
                {message("invert")}
              </ToggleButton>
            </Tooltip>
            <Tooltip title={message("grid")}>
              <ToggleButton
                size="small"
                value="grid"
                selected={grid}
                aria-label={message("grid")}
                onChange={() => setGrid(!grid)}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected, &.Mui-selected:hover": {
                    bgcolor: placeholderTint,
                    color: "primary.main",
                  },
                }}
              >
                <GridOnIcon fontSize="small" />
              </ToggleButton>
            </Tooltip>
          </Stack>

          {/* The canvas sits on the glass of the OLED module drawing */}
          <Box
            sx={{
              position: "relative",
              width: "100%",
              aspectRatio: `${OLED_WIDTH} / ${OLED_HEIGHT}`,
              backgroundImage: `url("${OLED_FRAME_IMAGE}")`,
              backgroundSize: "100% 100%",
              lineHeight: 0,
            }}
          >
            {grid &&
              AXIS_X.map((x) => (
                <Box
                  key={`ax${x}`}
                  sx={{
                    ...axisLabelSx,
                    left: columnLeft(x),
                    top: rowTop(0),
                    transform: "translate(-50%, -130%)",
                  }}
                >
                  {x}
                </Box>
              ))}
            {grid &&
              AXIS_Y.map((y) => (
                <Box
                  key={`ay${y}`}
                  sx={{
                    ...axisLabelSx,
                    left: columnLeft(0),
                    top: rowTop(y),
                    transform: "translate(-120%, -50%)",
                  }}
                >
                  {y}
                </Box>
              ))}
            <Box
              sx={{
                position: "absolute",
                left: percent(PIXEL_AREA.x, OLED_WIDTH),
                top: percent(PIXEL_AREA.y, OLED_HEIGHT),
                width: percent(PIXEL_AREA.w, OLED_WIDTH),
                height: percent(PIXEL_AREA.h, OLED_HEIGHT),
              }}
            >
              <svg
                ref={svg}
                tabIndex={0}
                role="application"
                aria-label={message("canvas")}
                data-testid="display-designer-canvas"
                viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                onPointerDown={onCanvasPointerDown}
                onPointerMove={onPointerMove}
                onPointerLeave={() => setHover(null)}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onLostPointerCapture={endDrag}
                onKeyDown={onKeyDown}
                style={{
                  width: "100%",
                  height: "100%",
                  background: inverted ? PIXEL_ON : PIXEL_OFF,
                  touchAction: "none",
                  userSelect: "none",
                  outline: "none",
                }}
              >
                {grid && <Grid />}
                <g pointerEvents="none">
                  {shapes.map((shape) => (
                    <ShapeView
                      key={shape.id}
                      shape={shape}
                      inverted={inverted}
                    />
                  ))}
                </g>
                <g>
                  {shapes.map((shape) => {
                    const box = shapeBounds(shape);
                    return (
                      <rect
                        key={shape.id}
                        data-shape={shape.id}
                        x={box.x - 1}
                        y={box.y - 1}
                        width={box.w + 2}
                        height={box.h + 2}
                        fill="transparent"
                        style={{
                          cursor:
                            shape.type === "text" && shape.id === selectedId
                              ? "text"
                              : "move",
                        }}
                        onPointerDown={(event) =>
                          onShapePointerDown(event, shape)
                        }
                      >
                        {shape.type === "text" &&
                          shape.id === selectedId &&
                          !editing && <title>{message("click_to_edit")}</title>}
                      </rect>
                    );
                  })}
                </g>
                {editing && (
                  <g pointerEvents="none">
                    <style>{CARET_STYLE}</style>
                    {caret.start === caret.end ? (
                      <rect
                        key={`${caret.start}:${editing.text}`}
                        className="dd-caret"
                        data-testid="display-designer-caret"
                        x={caretX(editing, caret.start) - 0.3}
                        y={editing.y - 0.5}
                        width={0.6}
                        height={7 * editing.size + 1}
                        fill={selectionColor}
                      />
                    ) : (
                      <rect
                        x={caretX(editing, caret.start)}
                        y={editing.y - 0.5}
                        width={
                          caretX(editing, caret.end) -
                          caretX(editing, caret.start)
                        }
                        height={7 * editing.size + 1}
                        fill={selectionColor}
                        opacity={0.45}
                      />
                    )}
                  </g>
                )}
                {selected && (
                  <g>
                    <rect
                      x={bounds.x - 0.5}
                      y={bounds.y - 0.5}
                      width={bounds.w + 1}
                      height={bounds.h + 1}
                      fill="none"
                      stroke={selectionColor}
                      strokeWidth={0.4}
                      strokeDasharray="1.5 1"
                      pointerEvents="none"
                    />
                    {shapeHandles(selected).map(([handle, x, y]) => (
                      <rect
                        key={handle}
                        data-handle={handle}
                        x={x - 1.25}
                        y={y - 1.25}
                        width={3.5}
                        height={3.5}
                        fill={selectionColor}
                        style={{ cursor: "nwse-resize" }}
                        onPointerDown={(event) =>
                          onHandlePointerDown(event, handle)
                        }
                      />
                    ))}
                    {selected.type === "text" && !editing && (
                      <g
                        data-action="edit-text-badge"
                        transform={`translate(${clamp(
                          bounds.x + bounds.w + 1,
                          3,
                          WIDTH - 3,
                        )} ${clamp(bounds.y - 1, 3, HEIGHT - 3)})`}
                        style={{ cursor: "pointer" }}
                        onPointerDown={(event) => {
                          if (event.button !== 0) return;
                          event.stopPropagation();
                          holdTextFocus();
                          startTextEdit(selected);
                        }}
                      >
                        <title>{message("edit_text")}</title>
                        <circle
                          r={3}
                          fill={selectionColor}
                          stroke={PIXEL_OFF}
                          strokeWidth={0.4}
                        />
                        <path
                          d={PENCIL_PATH}
                          transform="translate(-2 -2) scale(0.1667)"
                          fill={PIXEL_OFF}
                        />
                      </g>
                    )}
                  </g>
                )}
              </svg>
              {selected?.type === "text" && (
                <input
                  ref={textInput}
                  tabIndex={-1}
                  value={selected.text}
                  maxLength={40}
                  aria-label={message("prop_text")}
                  data-testid={
                    editing ? "display-designer-text-input" : undefined
                  }
                  onChange={(event) => {
                    if (!editing) return;
                    const { value } = event.target;
                    updateShape(editing.id, (shape) => ({
                      ...shape,
                      text: value,
                    }));
                    readTextSelection(event.target);
                  }}
                  onSelect={(event) =>
                    editing && readTextSelection(event.target)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === "Escape") {
                      event.preventDefault();
                      event.stopPropagation();
                      finishTextEdit(event.key === "Escape");
                    }
                  }}
                  onBlur={() => {
                    if (keepEditing.current) {
                      keepEditing.current = false;
                      requestAnimationFrame(() => {
                        const { start, end } = caretRef.current;
                        textInput.current?.focus({ preventScroll: true });
                        textInput.current?.setSelectionRange(start, end);
                      });
                      return;
                    }
                    finishTextEdit(false, false);
                  }}
                  style={{
                    position: "absolute",
                    left: percent(clamp(bounds.x, 0, WIDTH - 1), WIDTH),
                    top: percent(clamp(bounds.y, 0, HEIGHT - 1), HEIGHT),
                    width: 1,
                    height: 1,
                    padding: 0,
                    border: 0,
                    fontSize: 16,
                    opacity: 0,
                    pointerEvents: "none",
                  }}
                />
              )}
            </Box>
            <Popper
              open={Boolean(selected) && !editing}
              anchorEl={anchor}
              popperRef={popperRef}
              placement="top"
              // Stay inside the dialog for its focus trap, but position
              // fixed so the scrolling dialog content does not clip it
              disablePortal
              popperOptions={{ strategy: "fixed" }}
              modifiers={[
                { name: "offset", options: { offset: [0, 10] } },
                {
                  name: "flip",
                  options: {
                    fallbackPlacements: ["bottom", "right", "left"],
                    boundary: document.body,
                    rootBoundary: "viewport",
                    padding: 8,
                  },
                },
                {
                  name: "preventOverflow",
                  options: {
                    altAxis: true,
                    boundary: document.body,
                    rootBoundary: "viewport",
                    padding: 8,
                  },
                },
              ]}
              style={{ zIndex: 3 }}
            >
              {selected && (
                <SelectionToolbar
                  shape={selected}
                  settingsOpen={settingsOpen}
                  onToggleSettings={() => setSettingsOpen(!settingsOpen)}
                  onChange={(shape) => updateShape(selected.id, () => shape)}
                  onEditText={() => startTextEdit(selected)}
                  onDuplicate={() => duplicateShape(selected)}
                  onDelete={() => deleteShape(selected.id)}
                  onReorder={reorderSelected}
                />
              )}
            </Popper>
          </Box>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", flex: 1 }}
            >
              {message("canvas_hint")}
            </Typography>
            <Typography
              variant="caption"
              data-testid="display-designer-cursor"
              sx={{
                fontFamily: "monospace",
                color: "text.secondary",
                whiteSpace: "nowrap",
                visibility: hover ? "visible" : "hidden",
              }}
            >
              x {hover?.x ?? 0} · y {hover?.y ?? 0}
            </Typography>
          </Stack>
        </Stack>

        <Box sx={{ flex: "1 1 0", minWidth: 260 }}>
          <ElementList
            shapes={shapes}
            selectedId={selectedId}
            onSelect={(id, focusCanvas = true) => {
              select(id);
              if (focusCanvas) svg.current?.focus();
            }}
            onRename={(shape, value) =>
              updateShape(shape.id, (current) => ({
                ...current,
                [shape.type === "text" ? "text" : "name"]: value,
              }))
            }
            onDuplicate={duplicateShape}
            onDelete={deleteShape}
          />
        </Box>
      </Stack>
    </Dialog>
  );
}

export default class DisplayDesignerField extends Blockly.Field {
  constructor() {
    super(Blockly.Msg.sensebox_display_designer_open);
    this.SERIALIZABLE = false;
    this.CURSOR = "pointer";
  }

  isSerializable() {
    return false;
  }

  showEditor_() {
    if (this.editorRoot_) return;
    this.editorContainer_ = document.createElement("div");
    document.body.appendChild(this.editorContainer_);
    this.editorRoot_ = createRoot(this.editorContainer_);
    // Rendered outside the App tree, so the app theme has to be provided here
    this.editorRoot_.render(
      <ThemeProvider theme={theme}>
        <DisplayDesignerEditor
          block={this.getSourceBlock()}
          onClose={() => this.closeEditor_()}
        />
      </ThemeProvider>,
    );
  }

  closeEditor_() {
    this.editorRoot_?.unmount();
    this.editorContainer_?.remove();
    this.editorRoot_ = null;
    this.editorContainer_ = null;
  }

  dispose() {
    this.closeEditor_();
    super.dispose();
  }
}
