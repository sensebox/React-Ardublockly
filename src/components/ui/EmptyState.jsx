import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/**
 * Centered placeholder with a round icon badge, title, text and optional action.
 */
export default function EmptyState({ icon, title, text, action, sx }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        gap: 2,
        py: 6,
        px: 2,
        ...sx,
      }}
    >
      {icon && (
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "action.selected",
            color: "primary.main",
            "& svg": { fontSize: 40 },
          }}
        >
          {icon}
        </Box>
      )}
      {title && (
        <Typography variant="h5" component="h2" fontWeight={600}>
          {title}
        </Typography>
      )}
      {text && (
        <Typography
          variant="body1"
          sx={{ color: "text.secondary", maxWidth: 420 }}
        >
          {text}
        </Typography>
      )}
      {action}
    </Box>
  );
}
