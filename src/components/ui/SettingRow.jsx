import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

/**
 * One setting: label + description on the left, control on the right.
 * Stacks vertically on small screens.
 */
export default function SettingRow({
  label,
  description,
  labelId,
  children,
  compactControl = false,
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "center" },
        gap: { xs: 1.5, sm: 3 },
        py: 2,
        "& + &": { borderTop: 1, borderColor: "divider" },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" fontWeight={600} id={labelId}>
          {label}
        </Typography>
        {description && (
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", lineHeight: 1.4 }}
          >
            {description}
          </Typography>
        )}
      </Box>
      <Box
        sx={
          compactControl
            ? { flexShrink: 0, alignSelf: { xs: "flex-start", sm: "center" } }
            : { width: { xs: "100%", sm: 260 }, flexShrink: 0 }
        }
      >
        {children}
      </Box>
    </Box>
  );
}
