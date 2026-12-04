import ArrowForward from "@mui/icons-material/ArrowForward";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Container from "@mui/material/Container";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { PortalLink as Link } from "@/components/PortalLink";

export default function HomePage() {
  return (
    <>
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Card
          component="section"
          aria-labelledby="welcome-heading"
          sx={{ p: { xs: 3, sm: 6, md: 8 } }}
        >
          <Stack spacing={2.5} sx={{ alignItems: "flex-start" }}>
            <DashboardOutlined color="primary" fontSize="large" />
            <Typography id="welcome-heading" component="h1" variant="h1">
              Welcome to MyPortal
            </Typography>
            <Typography
              color="text.secondary"
              sx={{ maxWidth: "48ch", fontSize: "1.125rem" }}
            >
              A simple account portal with one place to view your profile and
              account details.
            </Typography>
            <Button
              component={Link}
              href="/signup"
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
            >
              Get Started
            </Button>
          </Stack>
        </Card>
      </Container>
      <Box
        component="footer"
        sx={{ borderTop: 1, borderColor: "divider", py: 3 }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" color="text.secondary">
            MyPortal · Account portal
          </Typography>
        </Container>
      </Box>
    </>
  );
}
