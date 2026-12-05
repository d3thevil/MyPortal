import ContrastOutlined from "@mui/icons-material/ContrastOutlined";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import { useColorScheme } from "@mui/material/styles";

export function ThemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  const dark = (mode === "system" ? systemMode : mode) === "dark";
  const label = dark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <Tooltip title={label}>
      <span>
        <IconButton
          aria-label={label}
          disabled={mode === undefined}
          onClick={() => setMode(dark ? "light" : "dark")}
        >
          <ContrastOutlined />
        </IconButton>
      </span>
    </Tooltip>
  );
}
