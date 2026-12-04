export function getMongoUri(value = process.env.MONGODB_URI): string {
  const uri = value?.trim();
  if (!uri || !/^mongodb(?:\+srv)?:\/\//.test(uri)) {
    throw new Error(
      "Set MONGODB_URI in backend/.env to a MongoDB connection string.",
    );
  }
  return uri;
}
export function getPort(value = process.env.PORT ?? "5000"): number {
  const port = Number(value);

  if (
    !/^\d+$/.test(value) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("PORT must be an integer between 1 and 65535.");
  }

  return port;
}
