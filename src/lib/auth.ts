import {
  NextAuthOptions,
  User as NextAuthUser,
  Account as NextAuthAccount,
  Profile,
} from "next-auth";
import { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import mongoose, { Types } from "mongoose";

// Utils and DB
import { verifyPassword } from "./password-utils";
import connectDB from "@/lib/mongodb";

// Models & Types
import User, { Iuser } from "@/models/User";
import Media, { IMedia, MediaType } from "@/models/Media";
import AccountModel from "@/models/Account";
import { Role, Proviers } from "@/types";

// Helper type for DB user which might contain a password/hash not exposed in the public interface
type UserWithPassword = Iuser & { password?: string; password_hash?: string };

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
        },
      },
    }),
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "jsmith@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) {
          throw new Error("Missing credentials");
        }
        try {
          await connectDB();

          // We explicitly cast to UserWithPassword because the schema/interface
          // provided usually hides the password field, but it exists in the DB for local users.
          const existingUser = (await User.findOne({
            email: credentials.email,
          }).lean()) as UserWithPassword | null;

          if (!existingUser) {
            throw new Error("Invalid credentials");
          }

          // Check for password. If missing, they likely signed up via Google/OAuth.
          // Since we removed 'provider' from User, the presence of a password is our check.
          const dbPassword =
            existingUser.password || existingUser.password_hash;

          if (!dbPassword) {
            throw new Error(
              "This account was created with Google. Please sign in with Google.",
            );
          }

          const isValid = await verifyPassword(
            credentials.password,
            dbPassword,
          );

          if (!isValid) {
            throw new Error("Invalid credentials");
          }

          return {
            id: (existingUser._id as Types.ObjectId).toString(),
            name: existingUser.name,
            email: existingUser.email,
            role: existingUser.role,
            image: existingUser.image?.toString(),
          };
        } catch (error: any) {
          console.error("Credentials Authorize Error:", error.message);
          return null;
        }
      },
    }),
  ],

  session: { strategy: "jwt" },

  pages: {
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    error: "/auth/error",
    verifyRequest: "/auth/verify-request",
    newUser: "/",
  },

  callbacks: {
    async signIn({
      user,
      account,
      profile,
    }: {
      user: NextAuthUser;
      account: NextAuthAccount | null;
      profile?: Profile;
    }) {
      if (!account || !account.provider) {
        return false;
      }
      await connectDB();

      if (account.provider === "google") {
        const providerEnum = Proviers.GOOGLE;

        try {
          const email = profile?.email;
          if (!email) {
            console.error("Google profile missing email");
            return false;
          }

          // 1. Check if user exists
          let dbUser = await User.findOne<Iuser>({ email });

          // 2. Prepare Account Data (This holds the provider info now)
          const accountData = {
            accessToken: account.access_token!,
            refreshToken: account.refresh_token || "",
            accessTokenExpiresAt: new Date((account.expires_at || 0) * 1000),
            refreshTokenExpiresAt: new Date(Date.now() + 3600 * 1000),
            idToken: account.id_token,
            scope: account.scope,
            tokenType: account.token_type,
            provider: providerEnum, // Stored in Account, not User
            providerAccountId: account.providerAccountId,
          };

          if (dbUser) {
            // --- EXISTING USER LOGIC ---

            // Handle Profile Image Update if user has none
            if (!dbUser.image && profile?.image) {
              const newMedia = await Media.create({
                uploadedBy: dbUser._id,
                mediaType: MediaType.PROFILE,
                filename: `google-${dbUser._id}.jpg`,
                path: profile.image,
              });
              dbUser.image = newMedia._id as Types.ObjectId;
            }

            // Check if this specific account is already linked
            const existingAccount = await AccountModel.findOne({
              provider: providerEnum,
              providerAccountId: account.providerAccountId,
            });

            if (!existingAccount) {
              // Create new linked Account
              const newAccount = await AccountModel.create({
                user: dbUser._id,
                ...accountData,
              });

              // Push to User's accounts array
              dbUser.accounts = dbUser.accounts || [];
              dbUser.accounts.push(newAccount._id as Types.ObjectId);

              // We trust Google, so verify the user if not already verified
              if (!dbUser.isVerified) {
                dbUser.isVerified = true;
              }
            } else {
              // Update existing account tokens
              existingAccount.accessToken = accountData.accessToken;
              if (accountData.refreshToken)
                existingAccount.refreshToken = accountData.refreshToken;
              existingAccount.accessTokenExpiresAt =
                accountData.accessTokenExpiresAt;
              existingAccount.idToken = accountData.idToken;
              await existingAccount.save();
            }

            await dbUser.save();
            user.id = (dbUser._id as Types.ObjectId).toString();
            return true;
          } else {
            // --- NEW USER LOGIC ---
            if (!profile?.name) {
              console.error("Google profile missing name");
              return false;
            }

            const newUserId = new mongoose.Types.ObjectId();
            let mediaId: Types.ObjectId | undefined;

            // Create Media for profile picture first if exists
            if (profile.image) {
              const newMedia = await Media.create({
                uploadedBy: newUserId,
                mediaType: MediaType.PROFILE,
                filename: `google-${newUserId}.jpg`,
                path: profile.image,
              });
              mediaId = newMedia._id as Types.ObjectId;
            }

            // Create User (NO provider field here)
            const newUser = new User({
              _id: newUserId,
              name: profile.name,
              email: email,
              image: mediaId,
              role: Role.PLAYER, // Default role
              isVerified: true, // Google emails are verified
              accounts: [],
            });

            // Create Account (Provider field is HERE)
            const newAccount = await AccountModel.create({
              user: newUserId,
              ...accountData,
            });

            // Link Account to User
            newUser.accounts?.push(newAccount._id as Types.ObjectId);

            await newUser.save();
            user.id = newUser._id.toString();
            return true;
          }
        } catch (error) {
          console.error(`Error during Google signIn callback:`, error);
          return false;
        }
      } else if (account.provider === "credentials") {
        return !!user?.id;
      }
      return false;
    },

    async jwt({ token, user, trigger, session }) {
      if (user?.id) {
        token.id = user.id;
      }

      if (trigger === "update" && session) {
        return { ...token, ...session.user };
      }

      if (token.id) {
        await connectDB();

        const dbUser = (await User.findById(token.id)
          .select("name email role image")
          .populate<{ image: IMedia }>("image")
          .lean()) as (Iuser & { image?: IMedia }) | null;

        if (dbUser) {
          token.name = dbUser.name;
          token.email = dbUser.email;
          token.role = dbUser.role;
          token.picture = dbUser.image?.path || null;
        }
      }
      return token;
    },

    async session({ session, token }: { session: any; token: JWT }) {
      if (session?.user) {
        session.user.id = token.id;
        session.user.name = token.name;
        session.user.email = token.email;
        session.user.image = token.picture;
        session.user.role = token.role;
      }
      return session;
    },
  },

  debug: process.env.NODE_ENV === "development",
  secret: process.env.NEXTAUTH_SECRET,
};

// Module Augmentation
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: Role;
    };
  }

  interface User {
    role?: Role;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role?: Role;
  }
}
