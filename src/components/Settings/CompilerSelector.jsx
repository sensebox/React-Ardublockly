import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCompiler } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import Snackbar from "../Snackbar";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import EditIcon from "@mui/icons-material/Edit";

export default function CompilerSelector() {
  const dispatch = useDispatch();
  const selectedCompiler = useSelector((s) => s.general.compiler);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  const [tempCompiler, setTempCompiler] = useState(selectedCompiler);
  const [editing, setEditing] = useState(false);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackInfo, setSnackInfo] = useState({
    type: "success",
    key: 0,
    message: "",
  });

  const handleCancel = () => {
    setTempCompiler(selectedCompiler);
    setEditing(false);
  };

  const handleSave = () => {
    dispatch(setCompiler(tempCompiler));
    setEditing(false);
    setSnackInfo({
      type: "success",
      key: Date.now(),
      message: Blockly.Msg.settings_compiler_changed,
    });
    setSnackbarOpen(true);
  };

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="subtitle1" fontWeight={600} id="settingsCompiler">
        {Blockly.Msg.settings_compiler}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", lineHeight: 1.4, mb: 2, maxWidth: 720 }}
      >
        {Blockly.Msg.settings_compiler_text}
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "stretch", sm: "flex-start" },
          gap: 1.5,
        }}
      >
        <TextField
          id="compiler-url"
          size="small"
          fullWidth
          inputProps={{ "aria-labelledby": "settingsCompiler" }}
          helperText={editing ? Blockly.Msg.settings_compiler_helperText : ""}
          value={tempCompiler}
          onChange={(e) => setTempCompiler(e.target.value)}
          InputProps={{ readOnly: !editing }}
          sx={{
            "& .MuiInputBase-root": {
              bgcolor: editing ? "background.paper" : "background.grey",
            },
          }}
        />
        {editing ? (
          <Box sx={{ display: "flex", gap: 1, flexShrink: 0 }}>
            <Button onClick={handleCancel} sx={{ textTransform: "none" }}>
              {Blockly.Msg.button_cancel}
            </Button>
            <Button
              variant="contained"
              disableElevation
              onClick={handleSave}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              {Blockly.Msg.button_save}
            </Button>
          </Box>
        ) : (
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => setEditing(true)}
            sx={{ textTransform: "none", flexShrink: 0 }}
          >
            {Blockly.Msg.settings_compiler_readOnly}
          </Button>
        )}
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
