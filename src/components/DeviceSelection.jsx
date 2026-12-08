import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import * as Blockly from "blockly";
import { Box } from "@mui/material";
import DeveloperBoardIcon from "@mui/icons-material/DeveloperBoard";

import Dialog from "./ui/Dialog";
import BoardCard from "./BoardCard";
import { setBoard } from "../actions/boardAction";
import { BOARD_OPTIONS } from "./Blockly/helpers/boardOptions";

const DeviceSelection = () => {
  const dispatch = useDispatch();
  const currentBoard = useSelector((state) => state.board.board);

  // Open as long as no board is selected
  const [open, setOpen] = useState(!currentBoard);

  const handleBoardSelect = (value) => {
    dispatch(setBoard(value));
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      fullWidth
      maxWidth="md"
      icon={<DeveloperBoardIcon />}
      title={Blockly.Msg.deviceselection_head}
      subtitle={Blockly.Msg.deviceselection_subtitle}
      sx={{ zIndex: 9999999 }}
    >
      <Box
        data-testid="device-selection"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
          gap: 2,
          mt: 1,
        }}
      >
        {BOARD_OPTIONS.map((board) => (
          <BoardCard
            key={board.value}
            board={board}
            selected={currentBoard === board.value}
            onSelect={handleBoardSelect}
          />
        ))}
      </Box>
    </Dialog>
  );
};

export default DeviceSelection;
