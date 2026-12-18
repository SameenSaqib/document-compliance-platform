import jwt from "jsonwebtoken";
import connectDB from "./mongodb";
import User from "../models/User";

export default async function checkAdmin(req: Request) {
  try {
    const token = req.headers.get("Authorization")?.split(" ")[1];

    const decoded = jwt.verify(
      token || "",
      process.env.JWT_SECRET!
    ) as { id: string };

    await connectDB();

    const user = await User.findById(decoded.id);

    console.log("User found:", !!user);
    console.log("User Role:", user?.role);

    if (user?.role === "admin") {
      return user;
    }

    return null;
  } catch (error) {
    console.log("Admin verification error:", error);
    return null;
  }
}