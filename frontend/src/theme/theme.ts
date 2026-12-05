import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#5642c5", contrastText: "#ffffff" },
        background: { default: "#f7f7fc", paper: "#ffffff" },
        text: { primary: "#211b38", secondary: "#5d5670" },
        divider: "#e7e3f0",
      },
    },
    dark: {
      palette: {
        primary: { main: "#c2b5ff", contrastText: "#231644" },
        background: { default: "#101523", paper: "#182133" },
        text: { primary: "#f4f1ff", secondary: "#bcbad0" },
        divider: "#354158",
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
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 16 } },
    },
    MuiCard: { defaultProps: { variant: "outlined" } },
    MuiTextField: { defaultProps: { variant: "outlined" } },
  },
});
