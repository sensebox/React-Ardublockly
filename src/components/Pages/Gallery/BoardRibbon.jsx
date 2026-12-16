import React from "react";
import PropTypes from "prop-types";
import { Box } from "@mui/material";
import * as Blockly from "blockly/core";
import { GALLERY_BOARD_VALUES } from "./galleryBoards";

const BOARD_RIBBON = {
  "MCU-S2": { text: "MCU-S2", color: "#1976d2" },
  "MCU-EYE": { text: "MCU-Eye", color: "#e65100" },
  MCU: { text: "MCU", color: "#546e7a" },
};
const MULTI_COLOR = "#37474f";

// Diagonal ribbon in the top right corner of a gallery card.
// The parent needs `position: relative` and `overflow: hidden`.
const BoardRibbon = ({ boards }) => {
  const known = GALLERY_BOARD_VALUES.filter((b) => boards?.includes(b));
  if (known.length === 0) return null;

  const allBoards = known.length === GALLERY_BOARD_VALUES.length;
  const text = allBoards
    ? Blockly.Msg.gallery_ribbon_all_boards
    : known.map((b) => BOARD_RIBBON[b].text).join(" · ");
  const color = allBoards
    ? "primary.main"
    : known.length === 1
      ? BOARD_RIBBON[known[0]].color
      : MULTI_COLOR;

  return (
    <Box
      data-testid="gallery-item-boards"
      sx={{
        position: "absolute",
        top: 36,
        right: -50,
        width: 200,
        transform: "rotate(45deg)",
        backgroundColor: color,
        color: "#fff",
        textAlign: "center",
        textTransform: "uppercase",
        fontSize: "0.7rem",
        fontWeight: 700,
        letterSpacing: "0.05em",
        lineHeight: 1,
        py: 0.75,
        boxShadow: 2,
        zIndex: 2,
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </Box>
  );
};

BoardRibbon.propTypes = {
  boards: PropTypes.arrayOf(PropTypes.string),
};

export default BoardRibbon;
