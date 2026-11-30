import React, { useState, useEffect } from "react";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

export default function AppSnackbar(props) {
  const { open: initialOpen, message, type, snackbarKey, onClose } = props;
  const [open, setOpen] = useState(initialOpen);

  // Sync open state with prop changes
  useEffect(() => {
    setOpen(initialOpen);
  }, [initialOpen]);

  useEffect(() => {
    let timeout;
    if (open) {
      timeout = setTimeout(() => {
        setOpen(false);
        if (onClose) onClose();
      }, 5000);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [open, onClose]);

  const handleClose = () => {
    setOpen(false);
    if (onClose) onClose();
  };

  return (
    <Snackbar
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      open={open}
      key={snackbarKey}
      sx={{ left: { sm: 22 }, bottom: { sm: 40 }, zIndex: 100 }}
    >
      <Alert
        onClose={handleClose}
        severity={type === "error" ? "error" : "success"}
        variant="filled"
        sx={{
          width: { xs: "100%", sm: 320 },
          borderRadius: 2,
          boxShadow: 3,
          alignItems: "center",
          color: "common.white",
        }}
      >
        {message}
      </Alert>
    </Snackbar>
  );
}
