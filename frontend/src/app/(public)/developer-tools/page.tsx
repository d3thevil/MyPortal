import Container from "@mui/material/Container";
import DeveloperTools from "./DeveloperTools";
import theme from "@/components/ToolHero.module.css";
export const metadata = {
  title: "Developer Tools | MyPortal",
  description:
    "Format JSON, compare text, convert colors, test regular expressions and more in your browser.",
};
export default function Page() {
  return (
    <div className={theme.sky}>
      <Container component="main" sx={{ py: 4 }}>
        <DeveloperTools />
      </Container>
    </div>
  );
}
