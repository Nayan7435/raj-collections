import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/User.js";

const email = process.argv[2];

if (!email) {
  console.log("Use: npm run make-admin -- email@example.com");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const user = await User.findOneAndUpdate(
  { email: email.toLowerCase().trim() },
  { role: "admin" },
  { returnDocument: 'after' },
);

console.log(user ? `${user.email} ab admin hai` : "Is email ka user nahi mila");
await mongoose.disconnect();
