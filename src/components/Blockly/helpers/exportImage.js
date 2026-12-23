import * as Blockly from "blockly/core";

/**
 * Export of blocks as SVG or PNG images (screenshot button, doc mode).
 * The computed styles are copied onto the exported elements, so the image
 * looks like the blocks in the workspace without Blockly's stylesheets.
 */

const SVG_NS = "http://www.w3.org/2000/svg";
const XLINK_NS = "http://www.w3.org/1999/xlink";

// Styles that Blockly sets with CSS and that the SVG needs inline
export const INLINE_STYLE_PROPERTIES = [
  "fill",
  "fill-opacity",
  "fill-rule",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-dasharray",
  "opacity",
  "display",
  "visibility",
  "filter",
  "font-family",
  "font-size",
  "font-style",
  "font-weight",
  "dominant-baseline",
  "text-anchor",
  "white-space",
];

// Classes for selection and keyboard focus: not part of the image
const STATE_CLASSES = [
  "blocklySelected",
  "blocklyActiveFocus",
  "blocklyPassiveFocus",
  "blocklyHighlighted",
];

// Elements only shown while editing (selection outline, cursor, markers)
const EDITING_ONLY_SELECTOR = [
  ".blocklyPathSelected",
  ".blocklyCursor",
  ".blocklyMarker",
  ".blocklyHighlightedConnectionPath",
  ".blocklyInsertionMarker",
].join(",");

/**
 * Copies the computed styles of all elements of `source` onto the same
 * elements of its clone `target`.
 * @param {Element} source rendered element
 * @param {Element} target clone of source
 */
export const inlineStyles = (source, target) => {
  const sources = [source, ...source.querySelectorAll("*")];
  const targets = [target, ...target.querySelectorAll("*")];
  sources.forEach((element, i) => {
    const computed = window.getComputedStyle(element);
    const style = INLINE_STYLE_PROPERTIES.map(
      (property) => `${property}:${computed.getPropertyValue(property)}`,
    ).join(";");
    targets[i].setAttribute("style", style);
  });
};

/**
 * Clones `source` with inline styles as they look without selection and
 * focus.
 * @param {Element} source rendered element
 * @param {Element[]} exclude elements inside source to leave out
 * @return {Element} clone
 */
const cloneWithStyles = (source, exclude = []) => {
  const stateElements = [];
  [source, ...source.querySelectorAll("*")].forEach((element) => {
    const classes = STATE_CLASSES.filter((name) =>
      element.classList.contains(name),
    );
    if (classes.length > 0) {
      stateElements.push([element, classes]);
      element.classList.remove(...classes);
    }
  });

  try {
    const clone = source.cloneNode(true);
    inlineStyles(source, clone);
    const sources = [...source.querySelectorAll("*")];
    const targets = [...clone.querySelectorAll("*")];
    exclude.forEach((element) => targets[sources.indexOf(element)]?.remove());
    clone
      .querySelectorAll(EDITING_ONLY_SELECTOR)
      .forEach((element) => element.remove());
    return clone;
  } finally {
    stateElements.forEach(([element, classes]) =>
      element.classList.add(...classes),
    );
  }
};

/**
 * Replaces the links of images (e.g. block icons) by data URLs, so the SVG
 * works on its own and the images are drawn into the PNG.
 * @param {Element} element SVG element
 */
const embedImages = async (element) => {
  const images = [...element.querySelectorAll("image")];
  await Promise.all(
    images.map(async (image) => {
      const href =
        image.getAttribute("href") || image.getAttributeNS(XLINK_NS, "href");
      if (!href || href.startsWith("data:")) return;
      try {
        const response = await fetch(href);
        const blob = await response.blob();
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        image.removeAttributeNS(XLINK_NS, "href");
        image.setAttribute("href", dataUrl);
      } catch (e) {
        console.warn("Could not embed image in export:", href, e);
      }
    }),
  );
};

/**
 * Measures `element` in its own coordinates.
 * @param {Element} element SVG element that isn't in the document
 * @return {SVGRect} bounding box
 */
const measure = (element) => {
  const svg = document.createElementNS(SVG_NS, "svg");
  Object.assign(svg.style, {
    position: "absolute",
    left: "-10000px",
    top: "0",
    visibility: "hidden",
  });
  svg.appendChild(element);
  document.body.appendChild(svg);
  try {
    return element.getBBox();
  } finally {
    svg.removeChild(element);
    document.body.removeChild(svg);
  }
};

/**
 * Builds a standalone SVG document from a rendered element.
 * @param {SVGGraphicsElement} source rendered element (canvas or block)
 * @param {SVGSVGElement} parentSvg SVG of the workspace (for its <defs>)
 * @param {Element[]} exclude elements inside source to leave out
 * @param {number} padding space around the blocks in px
 * @return {Promise<?{svg: string, width: number, height: number}>} SVG, or
 *     null if there is nothing to export
 */
const buildSvg = async (source, parentSvg, exclude, padding) => {
  const clone = cloneWithStyles(source, exclude);
  clone.removeAttribute("transform");
  const bbox = measure(clone);
  if (!bbox.width || !bbox.height) return null;
  await embedImages(clone);

  // Filters and patterns (e.g. disabled blocks) are defined in the workspace
  const defs = parentSvg?.querySelector("defs");
  const defsContent = defs
    ? new XMLSerializer().serializeToString(defs.cloneNode(true))
    : "";

  const width = Math.ceil(bbox.width + padding * 2);
  const height = Math.ceil(bbox.height + padding * 2);
  const viewBox = [bbox.x - padding, bbox.y - padding, width, height].join(" ");
  const content = new XMLSerializer().serializeToString(clone);
  const svg = `<svg version="1.1" xmlns="${SVG_NS}" xmlns:xlink="${XLINK_NS}" width="${width}" height="${height}" viewBox="${viewBox}">${defsContent}${content}</svg>`;
  return { svg, width, height };
};

/**
 * All blocks of a workspace as SVG, at zoom level 100 %.
 * @param {Blockly.WorkspaceSvg} workspace workspace
 * @param {number} padding space around the blocks in px
 * @return {Promise<?{svg: string, width: number, height: number}>} SVG, or
 *     null if the workspace is empty
 */
export const workspaceToSvg = async (workspace, padding = 10) => {
  if (workspace.getTopBlocks(false).length === 0) return null;
  await Blockly.renderManagement.finishQueuedRenders();
  return buildSvg(workspace.getCanvas(), workspace.getParentSvg(), [], padding);
};

/**
 * One block with the blocks inside it (without the blocks below it) as SVG,
 * at zoom level 100 %.
 * @param {Blockly.BlockSvg} block block
 * @param {number} padding space around the block in px
 * @return {Promise<?{svg: string, width: number, height: number}>} SVG
 */
export const blockToSvg = async (block, padding = 10) => {
  await Blockly.renderManagement.finishQueuedRenders();
  const next = block.getNextBlock();
  return buildSvg(
    block.getSvgRoot(),
    block.workspace.getParentSvg(),
    next ? [next.getSvgRoot()] : [],
    padding,
  );
};

// Largest canvas side that all browsers can draw
const MAX_CANVAS_SIZE = 16384;

/**
 * Converts an SVG to a PNG with transparent background.
 * @param {{svg: string, width: number, height: number}} image SVG
 * @param {number} scale pixels per SVG unit (4 ≈ 384 dpi for print)
 * @return {Promise<Blob>} PNG
 */
export const svgToPng = ({ svg, width, height }, scale = 4) =>
  new Promise((resolve, reject) => {
    const factor = Math.min(
      scale,
      MAX_CANVAS_SIZE / width,
      MAX_CANVAS_SIZE / height,
    );
    const url = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
    );
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * factor);
      canvas.height = Math.round(height * factor);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob(
        (blob) =>
          blob ? resolve(blob) : reject(new Error("PNG export failed")),
        "image/png",
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("SVG could not be loaded"));
    };
    img.src = url;
  });

/**
 * Blob of an export in the given format.
 * @param {{svg: string, width: number, height: number}} image SVG
 * @param {"svg"|"png"} format format
 * @return {Promise<Blob>} file content
 */
export const imageToBlob = (image, format) =>
  format === "png"
    ? svgToPng(image)
    : Promise.resolve(
        new Blob([image.svg], { type: "image/svg+xml;charset=utf-8" }),
      );
