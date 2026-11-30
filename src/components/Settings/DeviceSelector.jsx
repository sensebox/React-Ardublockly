import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setBoard } from "../../actions/boardAction";

import * as Blockly from "blockly/core";

import Snackbar from "../Snackbar";
import BoardCard from "../BoardCard";
import { BOARD_OPTIONS, getBoardLabel } from "../Blockly/helpers/boardOptions";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export default function DeviceSelector() {
  const dispatch = useDispatch();
  const selectedBoard = useSelector((s) => s.board.board);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "success",
    key: 0,
    message: "",
  });

  const handleSelect = (value) => {
    dispatch(setBoard(value));
    setSnackInfo({
      type: "success",
      key: Date.now(),
      message: `${Blockly.Msg.settings_board_changed}: ${getBoardLabel(value)}`,
    });
    setSnackbarOpen(true);
  };

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="subtitle1" fontWeight={600}>
        {Blockly.Msg.settings_board}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", lineHeight: 1.4, mb: 2, maxWidth: 720 }}
      >
        {Blockly.Msg.settings_board_text}
      </Typography>
      <Box
        id="device-selector"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "repeat(3, 1fr)" },
          gap: 1.5,
        }}
      >
        {BOARD_OPTIONS.map((board) => (
          <BoardCard
            key={board.value}
            board={board}
            compact
            selected={selectedBoard === board.value}
            onSelect={handleSelect}
          />
        ))}
      </Box>

      <Snackbar
        open={snackbarOpen}
        message={snackInfo.message}
        type={snackInfo.type}
        snackbarKey={snackInfo.key}
        onClose={() => setSnackbarOpen(false)}
      />
    </Box>
  );
}
