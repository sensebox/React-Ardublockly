import { BOARD_OPTIONS } from "@/components/Blockly/helpers/boardOptions";

export const GALLERY_BOARD_VALUES = BOARD_OPTIONS.map((b) => b.value);

/**
 * Maps the board from the redux store to a gallery board tag.
 * The Mini runs the same programs as the MCU, so it shares the MCU tag.
 * Returns "" if no (known) board is selected.
 */
export const toGalleryBoard = (board) => {
  const value = board?.toUpperCase?.();
  if (value === "MCU:MINI") return "MCU";
  return GALLERY_BOARD_VALUES.includes(value) ? value : "";
};

/**
 * Projects without board tags are shown for every board,
 * so existing gallery entries don't disappear.
 */
export const projectMatchesBoard = (project, board) =>
  !board || !project.boards?.length || project.boards.includes(board);
