import React from "react";
import { Link } from "react-router-dom";

import MaterialUIBreadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

const linkSx = {
  display: "flex",
  alignItems: "center",
  color: "text.secondary",
  textDecoration: "none",
  transition: "color 0.2s ease-in-out",
  "&:hover": { color: "primary.main" },
};

export default function Breadcrumbs({ content }) {
  if (!content || content.length === 0) return null;

  const parents = content.slice(0, -1);
  const current = content[content.length - 1];

  return (
    <MaterialUIBreadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      sx={{ mb: 2.5 }}
    >
      <Typography component={Link} to="/" sx={linkSx} aria-label="Home">
        <HomeRoundedIcon fontSize="small" />
      </Typography>
      {parents.map((item, i) => (
        <Typography
          component={Link}
          to={item.link}
          key={i}
          variant="body2"
          sx={linkSx}
        >
          {item.title}
        </Typography>
      ))}
      <Typography
        variant="body2"
        color="text.primary"
        fontWeight={500}
        sx={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          maxWidth: 300,
        }}
      >
        {current.title}
      </Typography>
    </MaterialUIBreadcrumbs>
  );
}
