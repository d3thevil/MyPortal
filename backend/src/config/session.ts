import MongoStore from "connect-mongo";
import session from "express-session";
import mongoose from "mongoose";

declare module "express-session" {
  interface SessionData {
    userId?: string;
    version?: number;
  }
}

export const cookieName = "myportal.sid";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function createSessionMiddleware(secret: string) {
  return session({
    name: cookieName,
    secret,
    store: MongoStore.create({
      client: mongoose.connection.getClient(),
      collectionName: "sessions",
    }),
    resave: false,
    saveUninitialized: false,
    cookie: { ...cookieOptions, maxAge: 8 * 60 * 60 * 1000 },
  });
}
