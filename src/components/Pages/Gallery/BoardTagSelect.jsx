import React from "react";
import PropTypes from "prop-types";
import { Box, Chip, Typography } from "@mui/material";
import * as Blockly from "blockly/core";
import { BOARD_OPTIONS } from "@/components/Blockly/helpers/boardOptions";

const BoardTagSelect = ({ value, onChange }) => {
  const toggle = (board) =>
    onChange(
      value.includes(board)
        ? value.filter((b) => b !== board)
        : [...value, board],
    );

  return (
    <Box data-testid="gallery-board-select">
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {Blockly.Msg.gallery_boards_hint}
      </Typography>
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
        {BOARD_OPTIONS.map((board) => {
          const selected = value.includes(board.value);
          return (
            <Chip
              key={board.value}
              label={board.label}
              color={selected ? "primary" : "default"}
              variant={selected ? "filled" : "outlined"}
              onClick={() => toggle(board.value)}
              aria-pressed={selected}
              data-board={board.value}
            />
          );
        })}
      </Box>
    </Box>
  );
};

BoardTagSelect.propTypes = {
  value: PropTypes.arrayOf(PropTypes.string).isRequired,
  onChange: PropTypes.func.isRequired,
};

export default BoardTagSelect;
