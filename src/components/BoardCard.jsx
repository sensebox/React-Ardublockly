import React from "react";
import * as Blockly from "blockly/core";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

/**
 * Selectable board tile (image, name, short description).
 * `board` is an entry of BOARD_OPTIONS.
 */
export default function BoardCard({ board, selected, onSelect, compact }) {
  const { value, alt, label, src, descriptionKey } = board;

  return (
    <ButtonBase
      onClick={() => onSelect(value)}
      aria-pressed={selected}
      data-testid={`board-card-${value}`}
      focusRipple
      sx={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: compact ? "row" : "column",
        alignItems: "center",
        justifyContent: compact ? "flex-start" : "center",
        gap: compact ? 2 : 1,
        p: compact ? 1.5 : 2,
        textAlign: compact ? "left" : "center",
        borderRadius: 3,
        border: 2,
        borderColor: selected ? "primary.main" : "divider",
        bgcolor: selected ? "action.selected" : "background.paper",
        transition: "all 0.2s ease-in-out",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: 3,
          transform: compact ? "none" : "translateY(-2px)",
        },
      }}
    >
      {selected && (
        <CheckCircleIcon
          color="primary"
          sx={{ position: "absolute", top: 10, right: 10 }}
        />
      )}
      <Box
        component="img"
        src={src}
        alt={alt}
        sx={{
          width: compact ? 56 : "100%",
          maxWidth: compact ? 56 : 140,
          aspectRatio: "1 / 1",
          objectFit: "contain",
          mt: compact ? 0 : 2,
        }}
      />
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="subtitle1"
          fontWeight={600}
          sx={{ whiteSpace: "nowrap", fontSize: "0.95rem" }}
        >
          {label}
        </Typography>
        {descriptionKey && Blockly.Msg[descriptionKey] && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {Blockly.Msg[descriptionKey]}
          </Typography>
        )}
      </Box>
    </ButtonBase>
  );
}
