import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

// Clicks on these elements are handled by the element itself
const INTERACTIVE =
  "input, button, a, label, [role='button'], .MuiSwitch-root, .MuiSnackbar-root";

/**
 * One setting: label + description on the left, control on the right.
 * Stacks vertically on small screens.
 *
 * `onToggle`: makes the whole row clickable (e.g. to flip a switch).
 */
export default function SettingRow({
  label,
  description,
  labelId,
  children,
  compactControl = false,
  onToggle,
}) {
  const handleClick = (event) => {
    if (!onToggle || event.target.closest(INTERACTIVE)) return;
    onToggle();
  };

  return (
    <Box
      onClick={onToggle ? handleClick : undefined}
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "center" },
        gap: { xs: 1.5, sm: 3 },
        py: 2,
        mx: -1.5,
        px: 1.5,
        borderRadius: 2,
        transition: "background-color 0.2s ease-in-out",
        "& + &": { borderTop: 1, borderColor: "divider" },
        ...(onToggle && {
          cursor: "pointer",
          userSelect: "none",
          "&:hover": { bgcolor: "action.hover" },
        }),
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="subtitle1" fontWeight={600} id={labelId}>
          {label}
        </Typography>
        {description && (
          <Typography
            variant="body2"
            sx={{ color: "text.secondary", lineHeight: 1.4, maxWidth: 720 }}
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
