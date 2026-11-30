import React from "react";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

/**
 * Round 40px toolbar button used by the workspace toolbar items.
 * `color` is a theme palette path for the background (default primary.main).
 */
export default function ToolbarIconButton({
  title,
  onClick,
  children,
  className,
  color = "primary.main",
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
      </IconButton>
    </Tooltip>
  );
}
