import Container from "@mui/material/Container";
import DeveloperTools from "./DeveloperTools";
export const metadata = {
  title: "Developer Tools | MyPortal",
  description:
    "Format JSON, compare text, convert colors, test regular expressions and more in your browser.",
};
export default function Page() {
  return (
    <Container component="main" sx={{ py: 4 }}>
      <DeveloperTools />
    </Container>
  );
}
