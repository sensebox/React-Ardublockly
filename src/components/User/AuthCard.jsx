import React from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "../ui/Breadcrumbs";

/**
 * Centered card layout for login / register / password pages.
 */
export default function AuthCard({
  breadcrumbs,
  icon,
  title,
  subtitle,
  children,
  footer,
}) {
  return (
    <Box sx={{ pb: 4 }}>
      {breadcrumbs && <Breadcrumbs content={breadcrumbs} />}
      <Box sx={{ maxWidth: 440, mx: "auto", mt: { xs: 1, sm: 3 } }}>
        <Card
          sx={{
            borderRadius: 3,
            boxShadow: 3,
            border: 1,
            borderColor: "divider",
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 }, "&:last-child": { pb: 4 } }}>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                mb: 3,
              }}
            >
              {icon && (
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: "primary.main",
                    color: "primary.contrastText",
                    mb: 2,
                    "& svg": { fontSize: 30 },
                  }}
                >
                  {icon}
                </Box>
              )}
              <Typography variant="h5" component="h1" fontWeight={600}>
                {title}
              </Typography>
              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{ color: "text.secondary", mt: 1 }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
            {children}
          </CardContent>
        </Card>
        {footer && (
          <Box sx={{ textAlign: "center", mt: 2.5, color: "text.secondary" }}>
            {footer}
          </Box>
        )}
      </Box>
    </Box>
  );
}
