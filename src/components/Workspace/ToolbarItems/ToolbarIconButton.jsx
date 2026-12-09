import React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

/**
 * Round 40px toolbar button used by the workspace toolbar items.
 * `color` is a theme palette path for the background (default primary.main).
 * `badge` shows a small orange dot on the button, e.g. for unsaved changes.
 */
export default function ToolbarIconButton({
  title,
  onClick,
  children,
  className,
  color = "primary.main",
  badge = false,
  badgeProps,
  sx,
  ...rest
}) {
  return (
    <Tooltip title={title} arrow>
      <IconButton
        className={className}
        onClick={onClick}
        aria-label={typeof title === "string" ? title : undefined}
        size="large"
        sx={{
          position: "relative",
          width: 40,
          height: 40,
          bgcolor: color,
          color: "primary.contrastText",
          transition: "all 0.2s ease-in-out",
          "&:hover": { bgcolor: color, filter: "brightness(0.92)" },
          ...sx,
        }}
        {...rest}
      >
        {children}
        {badge && (
          <Box
            {...badgeProps}
            sx={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 12,
              height: 12,
              borderRadius: "50%",
              bgcolor: "button.compile",
              border: 2,
              borderColor: "common.white",
            }}
          />
        )}
      </IconButton>
    </Tooltip>
  );
}
