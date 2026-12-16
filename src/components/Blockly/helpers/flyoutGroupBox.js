import * as Blockly from "blockly/core";

/**
 * Draws a highlighted box behind a group of blocks in the toolbox flyout.
 *
 * A group starts with a flyout label whose `web-class` is listed in
 * GROUP_LABEL_CLASSES and contains all following blocks up to the next label
 * (or the end of the flyout), e.g.:
 *
 *   <Label text="..." web-class="toolboxLabelKit" />
 *   <Block ... />
 *   <Block ... />
 *   <Sep gap="32" />
 *   <Label text="..." />   <- group ends here
 */

const GROUP_LABEL_CLASSES = ["toolboxLabelKit"];
const BOX_CLASS = "toolboxGroupBox";
const PADDING = 6;
const CORNER_RADIUS = 8;
// Space (in px) between the right edge of the box and the flyout scrollbar
const SCROLLBAR_GAP = 6;

// Blockly sizes a vertical flyout to leave only MARGIN / 2 (4px) next to the
// widest item. Flyouts with a group box get this extra width so the box keeps
// its padding next to wide blocks and a gap to the scrollbar.
const EXTRA_FLYOUT_WIDTH = PADDING + SCROLLBAR_GAP;

const getLabelGroupClass = (item) => {
  if (item.getType() !== "label") return null;
  const classList = item.getElement().getSvgRoot?.()?.classList;
  if (!classList) return null;
  return GROUP_LABEL_CLASSES.find((cls) => classList.contains(cls)) || null;
};

const drawGroupBoxes = (flyout) => {
  const canvas = flyout.getWorkspace?.()?.getCanvas?.();
  if (!canvas) return;

  canvas
    .querySelectorAll(`:scope > rect.${BOX_CLASS}`)
    .forEach((rect) => rect.remove());

  const items = flyout.getContents?.() || [];
  if (!items.length) return;

  // All boxes share the width of the widest flyout item for a calm layout
  let boxRight =
    Math.max(
      ...items.map((item) => item.getElement().getBoundingRectangle().right),
    ) + PADDING;

  // In a vertical flyout the scrollbar overlays the right edge: keep the box
  // inside the visible area with a small gap to the scrollbar
  if (!flyout.horizontalLayout && flyout.getWidth) {
    const scale = flyout.getWorkspace().scale || 1;
    const visibleRight =
      (flyout.getWidth() -
        Blockly.Scrollbar.scrollbarThickness -
        SCROLLBAR_GAP) /
      scale;
    boxRight = Math.min(boxRight, visibleRight);
  }

  items.forEach((item, start) => {
    const groupClass = getLabelGroupClass(item);
    if (!groupClass) return;

    let top = Infinity;
    let bottom = -Infinity;
    let left = Infinity;
    for (let i = start; i < items.length; i++) {
      const type = items[i].getType();
      // The group ends at the next label; separators (Blockly inserts one
      // after every item as gap) don't count towards the box size
      if (i > start && type === "label") break;
      if (type === "sep") continue;
      const bounds = items[i].getElement().getBoundingRectangle();
      top = Math.min(top, bounds.top);
      bottom = Math.max(bottom, bounds.bottom);
      left = Math.min(left, bounds.left);
    }

    const rect = Blockly.utils.dom.createSvgElement("rect", {
      class: `${BOX_CLASS} ${groupClass}Box`,
      x: left - PADDING,
      y: top - PADDING,
      width: boxRight - (left - PADDING),
      height: bottom - top + 2 * PADDING,
      rx: CORNER_RADIUS,
      ry: CORNER_RADIUS,
    });
    canvas.insertBefore(rect, canvas.firstChild);
  });
};

/**
 * Hooks into the flyout so the group boxes are redrawn whenever the flyout
 * content is shown or reflowed. Returns a function that removes the hooks.
 */
export const installFlyoutGroupBoxes = (flyout) => {
  const originalShow = flyout.show;
  const originalReflow = flyout.reflow;
  const originalReflowInternal = flyout.reflowInternal_;

  // Widen vertical flyouts that contain a group box. reflowInternal_ only uses
  // tabWidth_ to compute the flyout width (block positions are set earlier in
  // layout), so raising it temporarily adds space on the right only.
  flyout.reflowInternal_ = function (...args) {
    const hasGroup =
      !this.horizontalLayout &&
      (this.getContents?.() || []).some((item) => getLabelGroupClass(item));
    if (!hasGroup) return originalReflowInternal.apply(this, args);

    this.tabWidth_ += EXTRA_FLYOUT_WIDTH;
    try {
      return originalReflowInternal.apply(this, args);
    } finally {
      this.tabWidth_ -= EXTRA_FLYOUT_WIDTH;
    }
  };

  flyout.show = function (...args) {
    const result = originalShow.apply(this, args);
    drawGroupBoxes(this);
    return result;
  };
  flyout.reflow = function (...args) {
    const result = originalReflow.apply(this, args);
    drawGroupBoxes(this);
    return result;
  };

  return () => {
    flyout.show = originalShow;
    flyout.reflow = originalReflow;
    flyout.reflowInternal_ = originalReflowInternal;
    flyout
      .getWorkspace?.()
      ?.getCanvas?.()
      ?.querySelectorAll(`:scope > rect.${BOX_CLASS}`)
      .forEach((rect) => rect.remove());
  };
};
