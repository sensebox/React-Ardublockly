import React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "./Breadcrumbs";

/**
 * Page heading with optional breadcrumbs, subtitle and actions on the right.
 * Renders a real <h1> for accessibility and tests.
 */
export default function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  icon,
  actions,
  id,
}) {
  return (
    <Box sx={{ mb: 3 }}>
      {breadcrumbs && <Breadcrumbs content={breadcrumbs} />}
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flex: 1 }}>
          {icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "primary.main",
                color: "primary.contrastText",
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
          )}
          <Box>
            <Typography variant="h4" component="h1" fontWeight={600} id={id}>
              {title}
            </Typography>
            {subtitle && (
              <Typography
                variant="body1"
                sx={{ color: "text.secondary", mt: 0.5 }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
        </Box>
        {actions && <Box sx={{ display: "flex", gap: 1 }}>{actions}</Box>}
      </Box>
    </Box>
  );
}
