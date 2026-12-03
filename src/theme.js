import { createTheme } from "@mui/material/styles";

// NOTE: Do not change `shape.borderRadius`. `sx` radii like `borderRadius: 3`
// are multiplied by it, so changing it would alter every component.
const theme = createTheme({
  palette: {
    primary: {
      main: "#4EAF47",
      error: "#D84343",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#DDDDDD",
    },
    background: {
      white: "#ffffff",
      grey: "#f9fafb",
    },
    button: {
      compile: "#e27136",
    },
    senseboxColors: {
      blue: "#3ab0e8",
      green: "#4EAF47",
    },
    feedback: {
      success: "#4CAF50",
      error: "#E53935",
      warning: "#FFA000",
      warningDark: "#b37000",
      border: "#DDDDDD",
      successLight: "#b9f6ca",
    },
    code: {
      foreground: "#434F54",
      muted: "#95A5A6",
    },
  },
  components: {
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
        },
      },
    },
  },
});

export default theme;
