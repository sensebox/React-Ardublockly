import React from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";

/**
 * Card with an icon header, following the tutorial card pattern.
 */
export default function SectionCard({
  icon,
  title,
  subtitle,
  action,
  children,
  sx,
  contentSx,
  ...rest
}) {
  return (
    <Card
      sx={{
        borderRadius: 3,
        boxShadow: 3,
        border: 1,
        borderColor: "divider",
        overflow: "hidden",
        width: "100%",
        ...sx,
      }}
      {...rest}
    >
      <CardContent sx={{ p: 3, "&:last-child": { pb: 3 }, ...contentSx }}>
        {(title || icon) && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              mb: subtitle ? 0.5 : 2,
            }}
          >
            {icon && (
              <Box sx={{ display: "flex", color: "primary.main" }}>{icon}</Box>
            )}
            <Typography variant="h6" component="h2" fontWeight={600}>
              {title}
            </Typography>
            {action && <Box sx={{ ml: "auto" }}>{action}</Box>}
          </Box>
        )}
        {subtitle && (
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
            {subtitle}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
