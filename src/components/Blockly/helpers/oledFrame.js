/**
 * Drawing of the senseBox OLED module (green board with mounting holes and the
 * dark display glass), as used for the display previews in senseBox:basic
 * (blocks/basic/displayBlocks.js). All values are in the units of its viewBox.
 */

export const OLED_WIDTH = 127.56;
export const OLED_HEIGHT = 70.87;
export const OLED_BOARD_COLOR = "#063";
export const OLED_SCREEN_COLOR = "#1d1d1b";

export const OLED_BOARD_PATH =
  "M119.06,0H8.5C3.81,0,0,3.81,0,8.5v53.86c0,4.7,3.81,8.5,8.5,8.5h110.55c4.7,0,8.5-3.81,8.5-8.5V8.5c0-4.7-3.81-8.5-8.5-8.5ZM7.09,68.03c-2.35,0-4.25-1.9-4.25-4.25s1.9-4.25,4.25-4.25,4.25,1.9,4.25,4.25-1.9,4.25-4.25,4.25ZM7.09,11.34c-2.35,0-4.25-1.9-4.25-4.25s1.9-4.25,4.25-4.25,4.25,1.9,4.25,4.25-1.9,4.25-4.25,4.25ZM120.47,68.03c-2.35,0-4.25-1.9-4.25-4.25s1.9-4.25,4.25-4.25,4.25,1.9,4.25,4.25-1.9,4.25-4.25,4.25ZM120.47,11.34c-2.35,0-4.25-1.9-4.25-4.25s1.9-4.25,4.25-4.25,4.25,1.9,4.25,4.25-1.9,4.25-4.25,4.25Z";

export const OLED_SCREEN_POINTS =
  "14.17 11.34 14.17 55.98 32.03 64.91 43.94 64.91 43.94 70.87 83.62 70.87 83.62 64.91 95.53 64.91 113.39 55.98 113.39 11.34 14.17 11.34";

// Rectangular part of the display glass, above the connector tab
const SCREEN = { x: 14.17, y: 11.34, w: 99.22, h: 44.64 };

/**
 * Area on the glass for a pixel image of the given size, scaled to fit and
 * centred, in OLED units.
 */
export function oledPixelArea(width, height) {
  const scale = Math.min(SCREEN.w / width, SCREEN.h / height);
  const w = width * scale;
  const h = height * scale;
  return {
    x: SCREEN.x + (SCREEN.w - w) / 2,
    y: SCREEN.y + (SCREEN.h - h) / 2,
    w,
    h,
    scale,
  };
}

/** SVG markup of the board and the glass, without the outer <svg>. */
export const oledFrameMarkup = () =>
  `<path fill="${OLED_BOARD_COLOR}" d="${OLED_BOARD_PATH}"/>` +
  `<polygon fill="${OLED_SCREEN_COLOR}" points="${OLED_SCREEN_POINTS}"/>`;

/** The empty module as an SVG data URI, e.g. for a CSS background. */
export const oledFrameImage = () =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OLED_WIDTH} ${OLED_HEIGHT}">${oledFrameMarkup()}</svg>`,
  )}`;
