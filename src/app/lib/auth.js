import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { APIError, createAuthMiddleware } from "better-auth/api";

const mongoClient = new MongoClient(process.env.MONGODB_URI);
const db = mongoClient.db(process.env.MONGODB_DB_NAME || "pizzahub");
const appUrl = process.env.BETTER_AUTH_URL;

const googleProvider =
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          // Google-created accounts are always customers.
          mapProfileToUser: () => ({ role: "customer" }),
        },
      }
    : {};

export const auth = betterAuth({
  baseURL: appUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [appUrl].filter(Boolean),
  database: mongodbAdapter(db, { client: mongoClient }),

  user: {
    // This matches the assignment's users collection.
    modelName: "users",
    additionalFields: {
      role: {
        type: ["customer", "vendor", "admin"],
        required: true,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: false,
      },
      subscriptionPlan: {
        type: ["free", "premium"],
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
      stripeCustomerId: {
        type: "string",
        required: false,
        input: false,
      },
      favorites: {
        type: "json",
        required: false,
        defaultValue: [],
        input: false,
      },
    },
  },

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },

  // Same-email Google sign-in will not silently link to a vendor account.
  account: {
    accountLinking: {
      enabled: true,
      disableImplicitLinking: true,
    },
  },

  socialProviders: googleProvider,

  // The Express API verifies these tokens through /api/auth/jwks.
  plugins: [
    jwt({
      jwt: {
        issuer: appUrl,
        audience: appUrl,
        expirationTime: "15m",
        getSubject: (session) => session.user.id,
        definePayload: ({ user }) => ({
          id: user.id,
          role: user.role,
          isBlocked: user.isBlocked,
        }),
      },
    }),
  ],

  // Server-side validation: clients cannot register as admin or use weak passwords.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const password = String(ctx.body?.password || "");
        const role = String(ctx.body?.role || "customer");

        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message: "Password must contain at least one uppercase and one lowercase letter.",
          });
        }

        if (!["customer", "vendor"].includes(role)) {
          throw new APIError("FORBIDDEN", {
            message: "Public registration is available for customers and vendors only.",
          });
        }
      }
    }),
  },

  // A second guard in case a user is created through another Better Auth endpoint.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!["customer", "vendor"].includes(user.role)) {
            throw new APIError("FORBIDDEN", {
              message: "Admin accounts must be assigned by the platform owner.",
            });
          }
          return {
            data: {
              ...user,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          };
        },
      },
    },
  },
});
