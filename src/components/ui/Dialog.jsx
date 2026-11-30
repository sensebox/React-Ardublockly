import React from "react";
import * as Blockly from "blockly/core";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import MaterialUIDialog from "@mui/material/Dialog";
import CloseIcon from "@mui/icons-material/Close";

/**
 * Shared dialog in the style of the compilation / tutorial dialogs:
 * rounded paper, title row with optional icon and close button, no dividers.
 *
 * Props (backwards compatible):
 * - open, onClose, title, content, children, maxWidth, fullWidth, style
 * - actions: custom DialogActions content
 * - button + onClick + disabled: a single primary action (legacy API)
 * New:
 * - icon: element rendered before the title
 * - subtitle: muted text below the title
 * - sx, PaperProps: forwarded to the MUI Dialog
 */
export default function Dialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  content,
  children,
  actions,
  button,
  onClick,
  disabled,
  maxWidth,
  fullWidth,
  style,
  sx,
  PaperProps,
}) {
  const hasActions = Boolean(actions) || Boolean(button);

  return (
    <MaterialUIDialog
      open={Boolean(open)}
      onClose={onClose}
      style={style}
      sx={sx}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      PaperProps={PaperProps}
    >
      {(title || onClose) && (
        <DialogTitle
          component="div"
          sx={{
            display: "flex",
            alignItems: "flex-start",
            gap: 1.5,
            pr: onClose ? 7 : 3,
            pt: 2.5,
          }}
        >
          {icon && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                color: "primary.main",
                mt: 0.25,
                "& svg": { fontSize: 28 },
              }}
            >
              {icon}
            </Box>
          )}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {typeof title === "string" ? (
              <Typography variant="h6" component="h2" fontWeight={600}>
                {title}
              </Typography>
            ) : (
              title
            )}
            {subtitle && (
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", mt: 0.5 }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          {onClose && (
            <IconButton
              onClick={onClose}
              size="small"
              aria-label={Blockly.Msg.button_close || "Close"}
              sx={{ position: "absolute", right: 12, top: 14 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </DialogTitle>
      )}
      <DialogContent sx={{ pt: 1 }}>
        {typeof content === "string" && content !== "" ? (
          <Typography variant="body1" sx={{ color: "text.secondary" }}>
            {content}
          </Typography>
        ) : (
          content
        )}
        {children}
      </DialogContent>
      {hasActions && (
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
          {actions ? (
            actions
          ) : (
            <Button
              onClick={onClick}
              disabled={disabled}
              color="primary"
              variant="contained"
              disableElevation
              sx={{ borderRadius: 2, textTransform: "none", fontWeight: 600 }}
            >
              {button}
            </Button>
          )}
        </DialogActions>
      )}
    </MaterialUIDialog>
  );
}
