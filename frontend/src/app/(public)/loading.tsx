import { Skeleton, Stack } from "@mui/material";

export default function Loading() {
  return (
    <Stack role="status" aria-label="Loading page" spacing={2} sx={{ p: 3 }}>
      <Skeleton variant="text" width="40%" height={56} />
      <Skeleton variant="rounded" height={120} />
      <Skeleton variant="rounded" height={180} />
    </Stack>
  );
}
