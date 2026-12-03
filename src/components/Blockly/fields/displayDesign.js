/**
 * Shared model of the OLED display designer: the design is a list of shapes
 * on the 128 x 64 pixel SSD1306 display. It is stored as the mutation of the
 * sensebox_display_designer block, edited by DisplayDesignerField, drawn by
 * DisplayDesignPreview and turned into Adafruit GFX calls by the generator.
 *
 * Geometry follows Adafruit GFX: the classic font has 6 x 8 pixel cells per
 * text size, drawRect/drawCircle include their outer pixels.
 */

import * as Blockly from "blockly/core";
import {
  OLED_HEIGHT,
  OLED_WIDTH,
  oledFrameMarkup,
  oledPixelArea,
} from "@/components/Blockly/helpers/oledFrame";

export const WIDTH = 128;
export const HEIGHT = 64;
export const COLORS = ["WHITE", "BLACK"];
export const SHAPE_TYPES = ["line", "rect", "circle", "text", "value", "bar"];
export const PLACEHOLDER_TYPES = ["value", "bar"];
export const BAR_STYLES = ["bar", "battery"];

export const PIXEL_ON = "#ffffff";
export const PIXEL_OFF = "#000000";

const MAX_SHAPES = 100;
const MAX_TEXT = 40;
/** Shown in the preview instead of the real value, so the layout fits. */
export const DEFAULT_SAMPLE = "12.3";

export const isPlaceholder = (shape) => PLACEHOLDER_TYPES.includes(shape.type);
export const inputName = (shape) => `VALUE${shape.id}`;
export const placeholders = (design) => design.shapes.filter(isPlaceholder);
export const emptyDesign = () => ({ shapes: [], nextId: 1 });

/**
 * Colour a shape is drawn with: an inverted design has a white background
 * and swaps the colours of all its shapes.
 */
export const drawColor = (shape, inverted) =>
  (shape.color === "BLACK") === Boolean(inverted) ? "WHITE" : "BLACK";

const toInt = (value, fallback, min, max) => {
  const number = Math.round(Number(value));
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
};
const toNumber = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};
const toText = (value, fallback) =>
  typeof value === "string" ? value.slice(0, MAX_TEXT) : fallback;

/** Example design for the toolbox, so the block shows what it can do. */
export const starterDesign = () => ({
  shapes: [
    {
      id: 1,
      type: "text",
      color: "WHITE",
      x: 0,
      y: 0,
      size: 1,
      text: "senseBox",
    },
    { id: 2, type: "line", color: "WHITE", x1: 0, y1: 10, x2: 127, y2: 10 },
    {
      id: 3,
      type: "value",
      color: "WHITE",
      x: 0,
      y: 20,
      size: 2,
      name: Blockly.Msg.sensebox_display_designer_value_default.replace(
        "%1",
        1,
      ),
    },
    {
      id: 4,
      type: "bar",
      style: "battery",
      color: "WHITE",
      x: 104,
      y: 0,
      w: 22,
      h: 8,
      min: 0,
      max: 100,
      name: Blockly.Msg.sensebox_display_designer_battery_default.replace(
        "%1",
        1,
      ),
    },
  ],
  nextId: 5,
});

/** Returns a clean copy of one shape, or null if it is unusable. */
export function sanitizeShape(shape, id) {
  if (!shape || !SHAPE_TYPES.includes(shape.type)) return null;
  const color = COLORS.includes(shape.color) ? shape.color : "WHITE";
  const x = toInt(shape.x, 0, -WIDTH, 2 * WIDTH);
  const y = toInt(shape.y, 0, -HEIGHT, 2 * HEIGHT);
  const base = { id, type: shape.type, color };
  switch (shape.type) {
    case "line":
      return {
        ...base,
        x1: toInt(shape.x1, 0, -WIDTH, 2 * WIDTH),
        y1: toInt(shape.y1, 0, -HEIGHT, 2 * HEIGHT),
        x2: toInt(shape.x2, 0, -WIDTH, 2 * WIDTH),
        y2: toInt(shape.y2, 0, -HEIGHT, 2 * HEIGHT),
      };
    case "rect":
      return {
        ...base,
        x,
        y,
        w: toInt(shape.w, 10, 1, WIDTH),
        h: toInt(shape.h, 10, 1, HEIGHT),
        fill: shape.fill === true,
      };
    case "circle":
      return {
        ...base,
        x,
        y,
        r: toInt(shape.r, 5, 1, WIDTH),
        fill: shape.fill === true,
      };
    case "text":
      return {
        ...base,
        x,
        y,
        size: toInt(shape.size, 1, 1, 4),
        text: toText(shape.text, "Text"),
      };
    case "value":
      return {
        ...base,
        x,
        y,
        size: toInt(shape.size, 1, 1, 4),
        name: toText(shape.name, `#${id}`),
        sample: toText(shape.sample, DEFAULT_SAMPLE) || DEFAULT_SAMPLE,
      };
    case "bar": {
      const min = toNumber(shape.min, 0);
      let max = toNumber(shape.max, 100);
      if (max === min) max = min + 1;
      return {
        ...base,
        x,
        y,
        w: toInt(shape.w, 40, 6, WIDTH),
        h: toInt(shape.h, 8, 5, HEIGHT),
        style: BAR_STYLES.includes(shape.style) ? shape.style : "bar",
        min,
        max,
        name: toText(shape.name, `#${id}`),
      };
    }
    default:
      return null;
  }
}

/**
 * Returns a clean design. Ids are kept when they are unique positive
 * integers, because placeholder inputs are named after them.
 */
export function sanitizeDesign(design) {
  const shapes = [];
  const used = new Set();
  const source = Array.isArray(design?.shapes) ? design.shapes : [];
  let nextId = toInt(design?.nextId, 1, 1, 1e6);
  source.slice(0, MAX_SHAPES).forEach((shape) => {
    let id = toInt(shape?.id, 0, 0, 1e6);
    if (id < 1 || used.has(id)) id = 0;
    const clean = sanitizeShape(shape, id);
    if (clean) shapes.push(clean);
    if (id) used.add(id);
  });
  nextId = Math.max(nextId, ...[...used].map((id) => id + 1));
  shapes.forEach((shape) => {
    if (!shape.id) {
      shape.id = nextId;
      used.add(nextId);
      nextId += 1;
    }
  });
  // only stored when set, so older designs keep their exact form
  return design?.inverted === true
    ? { shapes, nextId, inverted: true }
    : { shapes, nextId };
}

export function parseDesign(text) {
  if (!text) return emptyDesign();
  try {
    return sanitizeDesign(JSON.parse(text));
  } catch (error) {
    return emptyDesign();
  }
}

/** Text width in pixels for the classic Adafruit GFX font. */
export const textWidth = (text, size) =>
  Math.max(1, text.length * 6 * size - size);

/** Bounding box {x, y, w, h} of a shape, used for selection and hit tests. */
export function shapeBounds(shape) {
  switch (shape.type) {
    case "line":
      return {
        x: Math.min(shape.x1, shape.x2),
        y: Math.min(shape.y1, shape.y2),
        w: Math.abs(shape.x2 - shape.x1) + 1,
        h: Math.abs(shape.y2 - shape.y1) + 1,
      };
    case "circle":
      return {
        x: shape.x - shape.r,
        y: shape.y - shape.r,
        w: 2 * shape.r + 1,
        h: 2 * shape.r + 1,
      };
    case "text":
      return {
        x: shape.x,
        y: shape.y,
        w: textWidth(shape.text, shape.size),
        h: 7 * shape.size,
      };
    case "value":
      return {
        x: shape.x,
        y: shape.y,
        w: textWidth(shape.sample, shape.size),
        h: 7 * shape.size,
      };
    default:
      return { x: shape.x, y: shape.y, w: shape.w, h: shape.h };
  }
}

/** Moves a shape by dx/dy, returning a new shape. */
export function moveShape(shape, dx, dy) {
  if (shape.type === "line") {
    return {
      ...shape,
      x1: shape.x1 + dx,
      y1: shape.y1 + dy,
      x2: shape.x2 + dx,
      y2: shape.y2 + dy,
    };
  }
  return { ...shape, x: shape.x + dx, y: shape.y + dy };
}

/** Rectangles of a bar or battery: outline, optional nub and inner fill. */
export function barParts(shape, ratio) {
  const battery = shape.style === "battery";
  const bodyWidth = battery ? shape.w - 2 : shape.w;
  const inner = Math.max(0, bodyWidth - 4);
  return {
    body: { x: shape.x, y: shape.y, w: bodyWidth, h: shape.h },
    nub: battery
      ? {
          x: shape.x + bodyWidth,
          y: shape.y + Math.floor(shape.h / 4),
          w: 2,
          h: shape.h - 2 * Math.floor(shape.h / 4),
        }
      : null,
    fill: {
      x: shape.x + 2,
      y: shape.y + 2,
      w: Math.round(inner * ratio),
      h: shape.h - 4,
    },
    innerWidth: inner,
  };
}

/**
 * Describes how a shape looks as plain SVG elements
 * ({ tag, attrs, text }), so the same drawing is used by the React editor
 * and by the image preview on the block.
 */
export function shapeElements(shape, inverted = false) {
  const on = drawColor(shape, inverted) === "WHITE" ? PIXEL_ON : PIXEL_OFF;
  const outline = (x, y, w, h, stroke) => ({
    tag: "rect",
    attrs: {
      x: x + 0.5,
      y: y + 0.5,
      width: Math.max(0, w - 1),
      height: Math.max(0, h - 1),
      fill: "none",
      stroke,
      "stroke-width": 1,
    },
  });
  const filled = (x, y, w, h, fill) => ({
    tag: "rect",
    attrs: { x, y, width: Math.max(0, w), height: Math.max(0, h), fill },
  });
  const text = (x, y, size, content, fill) => ({
    tag: "text",
    attrs: {
      x,
      y: y + 7 * size,
      "font-family": "monospace",
      "font-size": 8 * size,
      textLength: textWidth(content, size),
      lengthAdjust: "spacingAndGlyphs",
      fill,
      "xml:space": "preserve",
    },
    text: content,
  });

  switch (shape.type) {
    case "line":
      return [
        {
          tag: "line",
          attrs: {
            x1: shape.x1 + 0.5,
            y1: shape.y1 + 0.5,
            x2: shape.x2 + 0.5,
            y2: shape.y2 + 0.5,
            stroke: on,
            "stroke-width": 1,
            "stroke-linecap": "square",
          },
        },
      ];
    case "rect":
      return [
        shape.fill
          ? filled(shape.x, shape.y, shape.w, shape.h, on)
          : outline(shape.x, shape.y, shape.w, shape.h, on),
      ];
    case "circle":
      return [
        {
          tag: "circle",
          attrs: shape.fill
            ? {
                cx: shape.x + 0.5,
                cy: shape.y + 0.5,
                r: shape.r + 0.5,
                fill: on,
              }
            : {
                cx: shape.x + 0.5,
                cy: shape.y + 0.5,
                r: shape.r,
                fill: "none",
                stroke: on,
                "stroke-width": 1,
              },
        },
      ];
    case "text":
      return [text(shape.x, shape.y, shape.size, shape.text, on)];
    case "value":
      return [text(shape.x, shape.y, shape.size, shape.sample, on)];
    case "bar": {
      const parts = barParts(shape, 0.5);
      const elements = [
        outline(parts.body.x, parts.body.y, parts.body.w, parts.body.h, on),
        filled(parts.fill.x, parts.fill.y, parts.fill.w, parts.fill.h, on),
      ];
      if (parts.nub) {
        elements.push(
          filled(parts.nub.x, parts.nub.y, parts.nub.w, parts.nub.h, on),
        );
      }
      return elements;
    }
    default:
      return [];
  }
}

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Where the 128 x 64 pixels sit on the drawing of the OLED module. */
export const PIXEL_AREA = oledPixelArea(WIDTH, HEIGHT);

/** Size in px of designImage when one display pixel is `scale` px wide. */
export const designImageSize = (scale) => ({
  width: Math.round((OLED_WIDTH / PIXEL_AREA.scale) * scale),
  height: Math.round((OLED_HEIGHT / PIXEL_AREA.scale) * scale),
});

/**
 * The design on the OLED module (same drawing as in senseBox:basic) as an
 * SVG data URI, used for the preview on the block.
 */
export function designImage(design, scale = 1.5) {
  const elements = design.shapes
    .flatMap((shape) => shapeElements(shape, design.inverted))
    .map(({ tag, attrs, text }) => {
      const attributes = Object.entries(attrs)
        .map(([key, value]) => `${key}="${escapeXml(value)}"`)
        .join(" ");
      return text === undefined
        ? `<${tag} ${attributes}/>`
        : `<${tag} ${attributes}>${escapeXml(text)}</${tag}>`;
    })
    .join("");
  const { width, height } = designImageSize(scale);
  const { x, y, w, h } = PIXEL_AREA;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${OLED_WIDTH} ${OLED_HEIGHT}">` +
    oledFrameMarkup() +
    `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${WIDTH} ${HEIGHT}" overflow="hidden">` +
    `<rect width="${WIDTH}" height="${HEIGHT}" fill="${design.inverted ? PIXEL_ON : PIXEL_OFF}"/>${elements}</svg>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Characters of the classic Adafruit GFX font (code page 437, with
 * display.cp437(true)) that are useful for German texts and units.
 */
const CP437 = {
  Ä: 0x8e,
  Ö: 0x99,
  Ü: 0x9a,
  ä: 0x84,
  ö: 0x94,
  ü: 0x81,
  ß: 0xe1,
  "°": 0xf8,
  µ: 0xe6,
  "²": 0xfd,
};

export const needsCp437 = (text) =>
  [...text].some((char) => CP437[char] !== undefined);

/**
 * Turns text into a C++ string literal for the display font. Special
 * characters become hex escapes; the literal is split after each escape
 * so following letters are not read as hex digits.
 */
export function cppText(text) {
  let literal = '"';
  for (const char of text) {
    if (CP437[char] !== undefined) {
      literal += `\\x${CP437[char].toString(16)}" "`;
    } else if (char === '"' || char === "\\") {
      literal += `\\${char}`;
    } else if (char >= " " && char <= "~") {
      literal += char;
    } else {
      literal += "?";
    }
  }
  return `${literal}"`.replace(/ ""$/, "");
}
