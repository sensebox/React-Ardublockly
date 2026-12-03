import React from "react";
import { Link } from "react-router-dom";
import * as Blockly from "blockly/core";

import { alpha } from "@mui/material/styles";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";

const pillSx = {
  display: "inline-flex",
  alignItems: "center",
  minWidth: 0,
  height: 28,
  px: 1.25,
  borderRadius: 999,
  fontSize: 13,
  lineHeight: 1,
  whiteSpace: "nowrap",
  textDecoration: "none",
  transition: "all 0.2s ease-in-out",
};

const linkSx = {
  ...pillSx,
  color: "text.secondary",
  "&:hover": { bgcolor: "action.hover", color: "primary.main" },
  "&:focus-visible": {
    outline: "2px solid",
    outlineColor: "primary.main",
    outlineOffset: 1,
  },
};

const Separator = () => (
  <ChevronRightRoundedIcon
    aria-hidden="true"
    sx={{ fontSize: 18, color: "text.disabled", flexShrink: 0 }}
  />
);

/**
 * Compact pill-style breadcrumb trail.
 * `content` is a list of `{ link, title }`, the last entry is the current page.
 * `sx` is merged into the outer nav (e.g. to drop the bottom margin).
 */
export default function Breadcrumbs({ content, sx }) {
  if (!content || content.length === 0) return null;

  const parents = content.slice(0, -1);
  const current = content[content.length - 1];

  return (
    <Box
      component="nav"
      aria-label="breadcrumb"
      sx={{
        display: "flex",
        mb: 2.5,
        maxWidth: "100%",
        minWidth: 0,
        ...sx,
      }}
    >
      <Box
        component="ol"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.25,
          m: 0,
          p: 0.5,
          listStyle: "none",
          maxWidth: "100%",
          overflow: "hidden",
          borderRadius: 999,
          border: 1,
          borderColor: "divider",
          bgcolor: "background.paper",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        }}
      >
        <Box component="li" sx={{ display: "flex" }}>
          <Box
            component={Link}
            to="/"
            aria-label={Blockly.Msg.navbar_blockly || "Home"}
            sx={{ ...linkSx, px: 0.75 }}
          >
            <HomeRoundedIcon sx={{ fontSize: 18 }} />
          </Box>
        </Box>

        {parents.map((item, i) => (
          <Box
            component="li"
            key={i}
            sx={{ display: "flex", alignItems: "center", minWidth: 0 }}
          >
            <Separator />
            <Box component={Link} to={item.link} sx={linkSx}>
              <Box
                component="span"
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  maxWidth: 200,
                }}
              >
                {item.title}
              </Box>
            </Box>
          </Box>
        ))}

        <Box
          component="li"
          sx={{ display: "flex", alignItems: "center", minWidth: 0 }}
        >
          <Separator />
          <Typography
            component="span"
            aria-current="page"
            sx={(theme) => ({
              ...pillSx,
              display: "block",
              lineHeight: "28px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: { xs: 180, sm: 320 },
              fontWeight: 600,
              color: theme.palette.primary.dark,
              bgcolor: alpha(theme.palette.primary.main, 0.12),
            })}
          >
            {current.title}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
