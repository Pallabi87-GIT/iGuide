import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { connectDb } from "./configs/connectDB.js";
import { UserModel } from "./models/UserMode.js";

dotenv.config();

const ADMIN_NAME = process.env.ADMIN_NAME || "Admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "aayushmainali025@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "sahayatri";
const ADMIN_ROLE = "admin";

const createOrUpdateAdmin = async () => {
  await connectDb();

  const existingAdmin = await UserModel.findOne({ email: ADMIN_EMAIL });
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

  if (existingAdmin) {
    existingAdmin.name = ADMIN_NAME;
    existingAdmin.role = ADMIN_ROLE;
    existingAdmin.password = hashedPassword;
    await existingAdmin.save();
    console.log(`Updated existing admin user: ${ADMIN_EMAIL}`);
  } else {
    const newAdmin = new UserModel({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: ADMIN_ROLE,
      verified: true,
    });
    await newAdmin.save();
    console.log(`Created new admin user: ${ADMIN_EMAIL}`);
  }

  process.exit(0);
};

createOrUpdateAdmin().catch((error) => {
  console.error("Failed to seed admin user:", error);
  process.exit(1);
});
