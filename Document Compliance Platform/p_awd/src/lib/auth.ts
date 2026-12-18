import jwt from "jsonwebtoken";
import connectDB from "./mongodb";
import User from "../models/User";

export default async function checkUser(req: Request) {
  try {
    const token = req.headers.get("Authorization")?.split(" ")[1];

    const decoded = jwt.verify(
      token || "",
      process.env.JWT_SECRET!
    ) as { id: string };

    await connectDB();

    return await User.findById(decoded.id);
  } catch {
    return null;
  }
}