import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import * as Blockly from "blockly/core";
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  MenuItem,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import DashboardCustomizeIcon from "@mui/icons-material/DashboardCustomize";
import HighlightAltIcon from "@mui/icons-material/HighlightAlt";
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
import {
  DEFAULT_SAMPLE,
  HEIGHT,
  WIDTH,
  PIXEL_OFF,
  isPlaceholder,
  moveShape,
  sanitizeShape,
  shapeBounds,
  shapeElements,
} from "@/components/Blockly/fields/displayDesign";
import Dialog from "@/components/ui/Dialog";
import theme from "@/theme";

const message = (key) => Blockly.Msg[`sensebox_display_designer_${key}`];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const SELECTION_COLOR = "#ffca3a";

// Styles shared with the other dialogs (see ui/Dialog, ResetWorkspace, CodeViewer)
const textButtonSx = { textTransform: "none" };
const primaryButtonSx = { textTransform: "none", fontWeight: 600 };
const toggleGroupSx = {
  flexWrap: "wrap",
  bgcolor: "background.paper",
  "& .Mui-selected": {
    bgcolor: "primary.main !important",
    color: "primary.contrastText !important",
  },
};
const panelSx = {
  borderRadius: 3,
  border: 1,
  borderColor: "divider",
  p: 2,
};
const panelTitleSx = { fontWeight: 600, mb: 1.5 };

const TOOLS = [
  { key: "select", icon: <HighlightAltIcon /> },
  { key: "line", icon: <HorizontalRuleIcon /> },
  { key: "rect", icon: <CropSquareIcon /> },
  { key: "circle", icon: <RadioButtonUncheckedIcon /> },
  { key: "text", icon: <TextFieldsIcon /> },
  { key: "value", icon: <NumbersIcon /> },
  { key: "bar", icon: <BarChartIcon /> },
  { key: "battery", icon: <BatteryStdIcon /> },
];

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

function ShapeView({ shape }) {
  return shapeElements(shape).map(({ tag, attrs, text }, index) =>
    React.createElement(tag, { key: index, ...toReactAttrs(attrs) }, text),
  );
}

/** Size used when a shape is placed with a click instead of a drag. */
function withDefaultSize(shape) {
  switch (shape.type) {
    case "line":
      return shape.x1 === shape.x2 && shape.y1 === shape.y2
        ? { ...shape, x2: Math.min(WIDTH - 1, shape.x1 + 20) }
        : shape;
    case "rect":
      return shape.w < 3 && shape.h < 3 ? { ...shape, w: 20, h: 12 } : shape;
    case "circle":
      return shape.r < 2 ? { ...shape, r: 8 } : shape;
    case "bar":
      if (shape.w >= 6 && shape.h >= 5) return shape;
      return shape.style === "battery"
        ? { ...shape, w: 20, h: 10 }
        : { ...shape, w: 40, h: 8 };
    default:
      return shape;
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

function shapeLabel(shape) {
  const name =
    shape.type === "bar" && shape.style === "battery"
      ? message("tool_battery")
      : message(`tool_${shape.type}`);
  if (shape.type === "text") return `${name}: ${shape.text}`;
  if (isPlaceholder(shape)) return `${name}: ${shape.name}`;
  return name;
}

/** Number input that allows empty or partial text while typing. */
function NumberField({ label, value, onChange, min, max, step = 1 }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  return (
    <TextField
      label={label}
      type="number"
      size="small"
      value={text}
      inputProps={{ min, max, step }}
      onChange={(event) => {
        setText(event.target.value);
        const number = Number(event.target.value);
        if (event.target.value !== "" && Number.isFinite(number)) {
          onChange(number);
        }
      }}
      onBlur={() => setText(String(value))}
      sx={{ width: 96 }}
    />
  );
}

function ShapeProperties({ shape, onChange }) {
  const set = (key) => (value) => onChange({ ...shape, [key]: value });
  const number = (key, label, min, max) => (
    <NumberField
      key={key}
      label={label}
      value={shape[key]}
      min={min}
      max={max}
      onChange={(value) =>
        onChange({ ...shape, [key]: clamp(Math.round(value), min, max) })
      }
    />
  );
  const position = [
    number("x", message("prop_x"), -WIDTH, 2 * WIDTH),
    number("y", message("prop_y"), -HEIGHT, 2 * HEIGHT),
  ];
  const fields = {
    line: [
      number("x1", message("prop_x1"), -WIDTH, 2 * WIDTH),
      number("y1", message("prop_y1"), -HEIGHT, 2 * HEIGHT),
      number("x2", message("prop_x2"), -WIDTH, 2 * WIDTH),
      number("y2", message("prop_y2"), -HEIGHT, 2 * HEIGHT),
    ],
    rect: [
      ...position,
      number("w", message("prop_width"), 1, WIDTH),
      number("h", message("prop_height"), 1, HEIGHT),
    ],
    circle: [...position, number("r", message("prop_radius"), 1, WIDTH)],
    text: [...position, number("size", message("prop_size"), 1, 4)],
    value: [...position, number("size", message("prop_size"), 1, 4)],
    bar: [
      ...position,
      number("w", message("prop_width"), 6, WIDTH),
      number("h", message("prop_height"), 5, HEIGHT),
    ],
  }[shape.type];

  return (
    <Stack spacing={1.5}>
      {shape.type === "text" && (
        <TextField
          label={message("prop_text")}
          size="small"
          value={shape.text}
          inputProps={{ maxLength: 40 }}
          onChange={(event) => set("text")(event.target.value)}
        />
      )}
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
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
        {fields}
      </Stack>
      {shape.type === "bar" && (
        <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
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
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
        <TextField
          select
          size="small"
          label={message("prop_color")}
          value={shape.color}
          onChange={(event) => set("color")(event.target.value)}
          sx={{ minWidth: 120 }}
        >
          <MenuItem value="WHITE">{message("color_white")}</MenuItem>
          <MenuItem value="BLACK">{message("color_black")}</MenuItem>
        </TextField>
        {(shape.type === "rect" || shape.type === "circle") && (
          <FormControlLabel
            control={
              <Checkbox
                checked={shape.fill}
                onChange={(event) => set("fill")(event.target.checked)}
              />
            }
            label={message("prop_filled")}
          />
        )}
      </Stack>
    </Stack>
  );
}

function DisplayDesignerEditor({ block, onClose }) {
  const initial = block.getDesign();
  const [shapes, setShapes] = useState(initial.shapes);
  const [nextId, setNextId] = useState(initial.nextId);
  const [selectedId, setSelectedId] = useState(null);
  const [tool, setTool] = useState("select");
  const [grid, setGrid] = useState(true);
  const svg = useRef(null);
  const drag = useRef(null);

  const selected = shapes.find((shape) => shape.id === selectedId) || null;
  const updateShape = (id, update) =>
    setShapes((previous) =>
      previous.map((shape) => (shape.id === id ? update(shape) : shape)),
    );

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

  const newShape = (kind, point) => {
    const id = nextId;
    const base = { id, color: "WHITE", x: point.x, y: point.y };
    switch (kind) {
      case "line":
        return {
          id,
          type: "line",
          color: "WHITE",
          x1: point.x,
          y1: point.y,
          x2: point.x,
          y2: point.y,
        };
      case "rect":
        return { ...base, type: "rect", w: 1, h: 1, fill: false };
      case "circle":
        return { ...base, type: "circle", r: 1, fill: false };
      case "text":
        return {
          ...base,
          type: "text",
          size: 1,
          text: message("text_default"),
        };
      case "value":
        return {
          ...base,
          type: "value",
          size: 2,
          name: defaultName("value"),
          sample: DEFAULT_SAMPLE,
        };
      case "bar":
      case "battery":
        return {
          ...base,
          type: "bar",
          style: kind,
          w: 1,
          h: 1,
          min: 0,
          max: 100,
          name: defaultName(kind),
        };
      default:
        return null;
    }
  };

  const addShape = (shape) => {
    setShapes((previous) => [...previous, shape]);
    setNextId(shape.id + 1);
    setSelectedId(shape.id);
  };

  const startDrag = (event, state) => {
    drag.current = state;
    try {
      svg.current.setPointerCapture(event.pointerId);
    } catch (error) {
      // The pointer is no longer active; dragging still works inside the svg
    }
  };

  const onCanvasPointerDown = (event) => {
    if (event.button !== 0) return;
    svg.current.focus();
    const point = toPoint(event);
    if (tool === "select") {
      setSelectedId(null);
      return;
    }
    const shape = newShape(tool, point);
    if (tool === "text" || tool === "value") {
      addShape(shape);
      setTool("select");
      return;
    }
    addShape(shape);
    startDrag(event, { mode: "create", id: shape.id, start: point });
  };

  const onShapePointerDown = (event, shape) => {
    if (event.button !== 0 || tool !== "select") return;
    event.stopPropagation();
    svg.current.focus();
    setSelectedId(shape.id);
    startDrag(event, { mode: "move", start: toPoint(event), original: shape });
  };

  const onHandlePointerDown = (event, handle) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    startDrag(event, { mode: "resize", handle });
  };

  const onPointerMove = (event) => {
    const state = drag.current;
    if (!state) return;
    const point = toPoint(event);
    if (state.mode === "move") {
      const dx = point.x - state.start.x;
      const dy = point.y - state.start.y;
      updateShape(state.original.id, () => moveShape(state.original, dx, dy));
    } else if (state.mode === "resize") {
      updateShape(selectedId, (shape) =>
        resizeShape(shape, state.handle, point),
      );
    } else if (state.mode === "create") {
      const { start } = state;
      updateShape(state.id, (shape) => {
        switch (shape.type) {
          case "line":
            return { ...shape, x2: point.x, y2: point.y };
          case "circle":
            return {
              ...shape,
              r: Math.round(Math.hypot(point.x - start.x, point.y - start.y)),
            };
          default:
            return {
              ...shape,
              x: Math.min(start.x, point.x),
              y: Math.min(start.y, point.y),
              w: Math.abs(point.x - start.x) + 1,
              h: Math.abs(point.y - start.y) + 1,
            };
        }
      });
    }
  };

  const endDrag = () => {
    const state = drag.current;
    drag.current = null;
    if (state?.mode === "create") {
      updateShape(state.id, (shape) =>
        sanitizeShape(withDefaultSize(shape), shape.id),
      );
      setTool("select");
    } else if (state?.mode === "resize") {
      updateShape(selectedId, (shape) => sanitizeShape(shape, shape.id));
    }
  };

  const deleteSelected = () => {
    setShapes((previous) =>
      previous.filter((shape) => shape.id !== selectedId),
    );
    setSelectedId(null);
  };
  const duplicateSelected = () => {
    if (!selected) return;
    const copy = { ...moveShape(selected, 4, 4), id: nextId };
    if (isPlaceholder(copy)) {
      copy.name =
        copy.type === "value" ? defaultName("value") : defaultName(copy.style);
    }
    addShape(copy);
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
      deleteSelected();
    } else if (moves[event.key]) {
      event.preventDefault();
      const [dx, dy] = moves[event.key];
      updateShape(selected.id, (shape) => moveShape(shape, dx, dy));
    }
  };

  const save = () => {
    block.setDesign({ shapes, nextId });
    onClose();
  };

  const bounds = selected && shapeBounds(selected);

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
              setSelectedId(null);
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
            <ToggleButtonGroup
              exclusive
              size="small"
              value={tool}
              onChange={(event, value) => value && setTool(value)}
              sx={toggleGroupSx}
            >
              {TOOLS.map(({ key, icon }) => (
                <Tooltip key={key} title={message(`tool_${key}`)}>
                  <ToggleButton
                    value={key}
                    aria-label={message(`tool_${key}`)}
                    data-tool={key}
                  >
                    {icon}
                  </ToggleButton>
                </Tooltip>
              ))}
            </ToggleButtonGroup>
            <FormControlLabel
              control={
                <Checkbox
                  checked={grid}
                  color="primary"
                  onChange={(event) => setGrid(event.target.checked)}
                />
              }
              label={message("grid")}
            />
          </Stack>
          <Box
            sx={{
              p: 1,
              bgcolor: "#444",
              borderRadius: 2,
              lineHeight: 0,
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
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              onKeyDown={onKeyDown}
              style={{
                width: "100%",
                aspectRatio: `${WIDTH} / ${HEIGHT}`,
                background: PIXEL_OFF,
                cursor: tool === "select" ? "default" : "crosshair",
                touchAction: "none",
                userSelect: "none",
                outline: "none",
              }}
            >
              {grid && (
                <g stroke="#333" strokeWidth={0.2} pointerEvents="none">
                  {Array.from({ length: WIDTH / 8 - 1 }, (_, index) => (
                    <line
                      key={`v${index}`}
                      x1={(index + 1) * 8}
                      y1={0}
                      x2={(index + 1) * 8}
                      y2={HEIGHT}
                    />
                  ))}
                  {Array.from({ length: HEIGHT / 8 - 1 }, (_, index) => (
                    <line
                      key={`h${index}`}
                      x1={0}
                      y1={(index + 1) * 8}
                      x2={WIDTH}
                      y2={(index + 1) * 8}
                    />
                  ))}
                </g>
              )}
              <g pointerEvents="none">
                {shapes.map((shape) => (
                  <ShapeView key={shape.id} shape={shape} />
                ))}
              </g>
              {tool === "select" && (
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
                        style={{ cursor: "move" }}
                        onPointerDown={(event) =>
                          onShapePointerDown(event, shape)
                        }
                      />
                    );
                  })}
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
                    stroke={SELECTION_COLOR}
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
                      fill={SELECTION_COLOR}
                      style={{ cursor: "nwse-resize" }}
                      onPointerDown={(event) =>
                        onHandlePointerDown(event, handle)
                      }
                    />
                  ))}
                </g>
              )}
            </svg>
          </Box>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {message("canvas_hint")}
          </Typography>
        </Stack>

        <Stack spacing={2} sx={{ flex: "1 1 0", minWidth: 260 }}>
          <Box sx={panelSx}>
            <Typography variant="subtitle2" sx={panelTitleSx}>
              {message("properties")}
            </Typography>
            {selected ? (
              <Stack spacing={1.5}>
                <ShapeProperties
                  shape={selected}
                  onChange={(shape) => updateShape(selected.id, () => shape)}
                />
                <Stack direction="row" spacing={0.5}>
                  <Tooltip title={message("front")}>
                    <IconButton
                      aria-label={message("front")}
                      onClick={() => reorderSelected(true)}
                    >
                      <FlipToFrontIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={message("back")}>
                    <IconButton
                      aria-label={message("back")}
                      onClick={() => reorderSelected(false)}
                    >
                      <FlipToBackIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={message("duplicate")}>
                    <IconButton
                      aria-label={message("duplicate")}
                      onClick={duplicateSelected}
                    >
                      <ContentCopyIcon />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title={message("delete")}>
                    <IconButton
                      aria-label={message("delete")}
                      onClick={deleteSelected}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">
                {message("nothing_selected")}
              </Typography>
            )}
          </Box>
          <Box sx={panelSx}>
            <Typography variant="subtitle2" sx={panelTitleSx}>
              {message("elements")}
            </Typography>
            {shapes.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                {message("no_elements")}
              </Typography>
            ) : (
              <List
                dense
                disablePadding
                sx={{
                  maxHeight: 220,
                  overflow: "auto",
                  "& .MuiListItemButton-root": { borderRadius: 2 },
                  "& .MuiListItemButton-root.Mui-selected": {
                    bgcolor: "rgba(78, 175, 71, 0.12)",
                  },
                  "& .MuiListItemButton-root.Mui-selected:hover": {
                    bgcolor: "rgba(78, 175, 71, 0.2)",
                  },
                }}
              >
                {[...shapes].reverse().map((shape) => (
                  <ListItemButton
                    key={shape.id}
                    selected={shape.id === selectedId}
                    onClick={() => {
                      setTool("select");
                      setSelectedId(shape.id);
                    }}
                  >
                    <ListItemText
                      primary={shapeLabel(shape)}
                      secondary={
                        isPlaceholder(shape)
                          ? message("placeholder_input")
                          : null
                      }
                    />
                  </ListItemButton>
                ))}
              </List>
            )}
          </Box>
        </Stack>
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
