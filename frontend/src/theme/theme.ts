import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: "dark",
    primary: { main: "#c2b5ff", contrastText: "#231644" },
    background: { default: "#101523", paper: "#182133" },
    text: { primary: "#f4f1ff", secondary: "#bcbad0" },
    divider: "#354158",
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
      styleOverrides: { body: { "--page-gutter": "clamp(1rem, 3vw, 4rem)" } },
    },
    MuiContainer: {
      defaultProps: { maxWidth: false, disableGutters: true },
      styleOverrides: { root: { paddingInline: "var(--page-gutter)" } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { minHeight: 44, paddingInline: 16 } },
    },
    MuiCard: { defaultProps: { variant: "outlined" } },
    MuiTextField: { defaultProps: { variant: "outlined" } },
  },
});
