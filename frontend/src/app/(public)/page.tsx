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
          sx={{
            p: { xs: 4, sm: 7, md: 9 },
            borderRadius: 4,
            color: "white",
            background:
              "radial-gradient(ellipse at top right, #6547b0, transparent 70%), #241841",
          }}
        >
          <Stack spacing={2.5} sx={{ alignItems: "flex-start" }}>
            <DashboardOutlined fontSize="large" />
            <Typography variant="overline" sx={{ letterSpacing: ".16em" }}>
              Your account hub
            </Typography>
            <Typography id="welcome-heading" component="h1" variant="h1">
              Your profile, all in one place.
            </Typography>
            <Typography
              color="#e6dcff"
              sx={{ maxWidth: "48ch", fontSize: "1.125rem" }}
            >
              Sign in to view your profile, email address, and account details
              in your personal dashboard.
            </Typography>
            <Button
              component={Link}
              href="/signup"
              variant="contained"
              size="large"
              endIcon={<ArrowForward />}
              sx={{
                bgcolor: "white",
                color: "#322157",
                "&:hover": { bgcolor: "#eee9ff" },
              }}
            >
              Get Started
            </Button>
          </Stack>
        </Card>
        <Box
          component="section"
          aria-label="Portal features"
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
            gap: 2,
            mt: 3,
          }}
        >
          {[
            [
              "01",
              "Create an account",
              "Set up your profile with your name and email.",
            ],
            [
              "02",
              "Open your dashboard",
              "See your profile details and when you joined.",
            ],
            [
              "03",
              "Stay signed in",
              "Refresh without signing in again, or sign out when you’re done.",
            ],
          ].map(([number, title, description]) => (
            <Card key={number} sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="overline" color="primary.main">
                {number}
              </Typography>
              <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {description}
              </Typography>
            </Card>
          ))}
        </Box>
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
