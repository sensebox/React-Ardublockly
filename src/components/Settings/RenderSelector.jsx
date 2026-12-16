import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { setRenderer } from "../../actions/generalActions";

import * as Blockly from "blockly/core";

import { useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Typography from "@mui/material/Typography";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

// --- Block shapes for the preview -----------------------------------------
// Simplified outlines of a statement block in each renderer: Thrasos has
// square corners and a small angular notch, Zelos rounded corners and a
// wide, soft notch.

const thrasosPath = (x, y, w, h) =>
  `M${x},${y} h8 l6,6 h8 l6,-6 H${x + w} V${y + h} H${x + 28} l-6,6 h-8 l-6,-6 H${x} Z`;

const zelosPath = (x, y, w, h, r = 8) =>
  `M${x + r},${y} h6 c4,0 6,8 10,8 h12 c4,0 6,-8 10,-8 H${x + w - r} ` +
  `a${r},${r} 0 0 1 ${r},${r} V${y + h - r} a${r},${r} 0 0 1 -${r},${r} ` +
  `H${x + r + 38} c-4,0 -6,8 -10,8 h-12 c-4,0 -6,-8 -10,-8 H${x + r} ` +
  `a${r},${r} 0 0 1 -${r},-${r} V${y + r} a${r},${r} 0 0 1 ${r},-${r} Z`;

function RendererPreview({ renderer }) {
  const theme = useTheme();
  const colors = [
    theme.palette.primary.main,
    theme.palette.senseboxColors.blue,
  ];
  const isZelos = renderer === "zelos";
  const h = isZelos ? 30 : 24;
  const x = 22;
  const w = 116;
  const startY = isZelos ? 13 : 18;

  return (
    <Box
      component="svg"
      viewBox="0 0 160 90"
      role="img"
      aria-hidden="true"
      sx={{ width: "100%", height: "auto", display: "block" }}
    >
      {colors.map((color, i) => {
        const y = startY + i * h;
        return (
          <g key={i}>
            <path
              d={isZelos ? zelosPath(x, y, w, h) : thrasosPath(x, y, w, h)}
              fill={color}
              stroke="rgba(0,0,0,0.25)"
              strokeWidth={isZelos ? 0.75 : 1}
            />
            {/* label */}
            <rect
              x={x + 10}
              y={y + h / 2 - 3}
              width={i === 0 ? 40 : 30}
              height={6}
              rx={isZelos ? 3 : 1}
              fill="rgba(255,255,255,0.9)"
            />
            {/* input field */}
            <rect
              x={x + 62}
              y={y + h / 2 - (isZelos ? 8 : 6)}
              width={isZelos ? 40 : 34}
              height={isZelos ? 16 : 12}
              rx={isZelos ? 8 : 0}
              fill="#fff"
              stroke="rgba(0,0,0,0.2)"
              strokeWidth={0.75}
            />
          </g>
        );
      })}
    </Box>
  );
}

// --- Selector ---------------------------------------------------------------

const OPTIONS = [
  {
    value: "thrasos",
    label: "Thrasos",
    hintKey: "settings_renderer_thrasos_hint",
  },
  { value: "zelos", label: "Zelos", hintKey: "settings_renderer_zelos_hint" },
];

export default function RenderSelector() {
  const dispatch = useDispatch();
  const renderer = useSelector((s) => s.general.renderer);
  // re-render on language change so Blockly.Msg is up to date
  useSelector((s) => s.general.language);

  return (
    <Box sx={{ py: 2 }}>
      <Typography variant="subtitle1" fontWeight={600} id="settingsRenderer">
        {Blockly.Msg.settings_renderer}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "text.secondary", lineHeight: 1.4, mb: 2, maxWidth: 720 }}
      >
        {Blockly.Msg.settings_renderer_text}
      </Typography>

      <Box
        id="renderer-selector"
        role="radiogroup"
        aria-labelledby="settingsRenderer"
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(2, 220px)" },
          gap: 1.5,
        }}
      >
        {OPTIONS.map(({ value, label, hintKey }) => {
          const selected = renderer === value;
          return (
            <ButtonBase
              key={value}
              role="radio"
              aria-checked={selected}
              data-testid={`renderer-${value}`}
              onClick={() => dispatch(setRenderer(value))}
              focusRipple
              sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "stretch",
                textAlign: "left",
                borderRadius: 3,
                border: 2,
                borderColor: selected ? "primary.main" : "divider",
                bgcolor: selected ? "action.selected" : "background.paper",
                overflow: "hidden",
                transition: "all 0.2s ease-in-out",
                "&:hover": { borderColor: "primary.main", boxShadow: 3 },
              }}
            >
              {selected && (
                <CheckCircleIcon
                  color="primary"
                  fontSize="small"
                  sx={{ position: "absolute", top: 8, right: 8 }}
                />
              )}
              <Box
                sx={{
                  bgcolor: "background.grey",
                  borderBottom: 1,
                  borderColor: "divider",
                  px: 1,
                  py: 0.5,
                }}
              >
                <RendererPreview renderer={value} />
              </Box>
              <Box sx={{ px: 1.5, py: 1 }}>
                <Typography variant="subtitle2" fontWeight={600}>
                  {label}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  {Blockly.Msg[hintKey]}
                </Typography>
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </Box>
  );
}
