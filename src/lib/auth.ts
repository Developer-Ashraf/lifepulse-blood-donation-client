import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const uri = process.env.BETTER_AUTH_DB_URI || process.env.MONGODB_URI || "";

declare global {
  var _lifePulseMongoClient: MongoClient | undefined;
}

const client = global._lifePulseMongoClient || new MongoClient(uri);
if (!global._lifePulseMongoClient) {
  global._lifePulseMongoClient = client;
}

const db = client.db(process.env.DB_NAME || "lifepulse_db");

export const auth = betterAuth({
  secret:
    process.env.BETTER_AUTH_SECRET ||
    "lifepulse_better_auth_secret_2026_secure_key",
  baseURL:
    process.env.BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "https://lifepulse-blood-donation-client.vercel.app",
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
    autoSignIn: true,
  },
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001",
    "http://127.0.0.1:3000",
    "https://*.vercel.app",
    "https://lifepulse-blood-donation-client.vercel.app",
    "https://lifepulse-blood-donation-server.vercel.app",
    ...(process.env.NEXT_PUBLIC_APP_URL ? [process.env.NEXT_PUBLIC_APP_URL] : []),
  ],
  user: {
    additionalFields: {
      bloodGroup: {
        type: "string",
        input: true,
        required: false,
        defaultValue: "O+",
      },
      district: {
        type: "string",
        input: true,
        required: false,
        defaultValue: "",
      },
      upazila: {
        type: "string",
        input: true,
        required: false,
        defaultValue: "",
      },
      role: {
        type: "string",
        input: false,
        defaultValue: "donor",
      },
      status: {
        type: "string",
        input: false,
        defaultValue: "active",
      },
    },
  },
  database: mongodbAdapter(db, {
    client,
  }),
});
