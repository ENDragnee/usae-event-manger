import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose"; // Needed for Types.ObjectId
import { hashPassword } from "../src/lib/password-utils.js"; // Ensure extensions match your setup (.js or .ts)
import { Role, Proviers } from "../src/types";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

console.log("Loaded env. MONGODB_URI:", process.env.MONGODB_URI);

async function seedUsers() {
  try {
    // Dynamic imports to match your existing pattern
    const User = (await import("../src/models/User")).default;
    const Account = (await import("../src/models/Account")).default;

    console.log("Seeding users and accounts...");

    // 1. Hash the password once
    const hashedPassword = await hashPassword("qazwsxedc");

    // 2. Define the raw data
    const userData = [
      {
        name: "Admin",
        email: "admin@mail.com",
        role: Role.ADMIN,
      },
      {
        name: "Player",
        email: "player@mail.com",
        role: Role.PLAYER,
      },
      {
        name: "Institution",
        email: "institution@mail.com",
        role: Role.INSTITUTION,
      },
    ];

    const userDocs = [];
    const accountDocs = [];

    // 3. Loop through data to create linked User and Account documents
    for (const data of userData) {
      // Generate IDs manually to link them before saving
      const userId = new mongoose.Types.ObjectId();
      const accountId = new mongoose.Types.ObjectId();

      // Create User Document Object
      userDocs.push({
        _id: userId,
        name: data.name,
        email: data.email,
        role: data.role,
        isVerified: true,
        password: hashedPassword, // NOTE: Your User Schema must have 'password' field for this to save!
        accounts: [accountId], // Link to the account
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Create Account Document Object
      // Since your Account model requires tokens, we provide dummy values for Local accounts
      accountDocs.push({
        _id: accountId,
        user: userId, // Link to the user
        provider: Proviers.LOCAL,
        providerAccountId: userId.toString(), // For local, often the user ID is the key
        type: "credentials",
        // Required fields by your Schema (using placeholders for Local auth)
        accessToken: "local_access_token_placeholder",
        refreshToken: "local_refresh_token_placeholder",
        accessTokenExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        refreshTokenExpiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        tokenType: "Bearer",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // 4. Bulk Insert
    // Use catch to ignore duplicate key errors if running seed multiple times
    try {
      await User.insertMany(userDocs);
      console.log(`Successfully seeded ${userDocs.length} Users.`);
    } catch (e: any) {
      if (e.code === 11000) {
        console.log(
          "Users already exist (Duplicate key error). Skipping User insertion.",
        );
      } else {
        throw e;
      }
    }

    try {
      await Account.insertMany(accountDocs);
      console.log(`Successfully seeded ${accountDocs.length} Accounts.`);
    } catch (e: any) {
      if (e.code === 11000) {
        console.log("Accounts already exist. Skipping Account insertion.");
      } else {
        throw e;
      }
    }
  } catch (error) {
    console.error("Error seeding users:", error);
  }
}

export async function main() {
  const dbConnect = (await import("../src/lib/mongodb")).default;

  await dbConnect();
  console.log("Connected to MongoDB.");

  await seedUsers();

  console.log("DONE");
  process.exit(0);
}

main();
