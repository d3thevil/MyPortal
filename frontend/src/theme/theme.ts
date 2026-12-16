import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#14665f", contrastText: "#ffffff" },
        secondary: { main: "#635299" },
        background: { default: "#f3f7f7", paper: "#ffffff" },
        text: { primary: "#152a35", secondary: "#475e67" },
        divider: "#cbdadb",
      },
    },
    dark: {
      palette: {
        primary: { main: "#9de9da", contrastText: "#102f30" },
        secondary: { main: "#c6bcff" },
        background: { default: "#101923", paper: "#192a34" },
        text: { primary: "#eff7f6", secondary: "#b7cbce" },
        divider: "#364f58",
      },
    },
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: {
      fontSize: "clamp(2rem, 5vw, 3.5rem)",
      fontWeight: 750,
      lineHeight: 1.15,
      letterSpacing: "-0.035em",
    },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ":root": {
          "--portal-banner":
            "radial-gradient(ellipse at 80% 36%, #214957, transparent 55%), radial-gradient(ellipse at 30% 120%, #303453, transparent 62%), #101c29",
          "--portal-gold": "#ffe49d",
          "--portal-mint": "#9ce6df",
          "--portal-lavender": "#c6bcff",
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 16 } },
    },
    MuiCard: { defaultProps: { variant: "outlined" } },
    MuiTextField: { defaultProps: { variant: "outlined" } },
  },
});
