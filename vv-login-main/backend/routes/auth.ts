// ------------------------------------------------------------
// routes/auth.ts
// Contains the account API routes:
//   POST /api/signup  -> create a new user
//   POST /api/login   -> check email + password
//   PUT /api/account/:id -> update account details
//   DELETE /api/account/:id -> delete an account
// ------------------------------------------------------------

import { Router, type Request, type Response } from "express";
import User from "../models/User";
import type {
  ApiResponse,
  DeleteAccountBody,
  LoginBody,
  SignupBody,
  UpdateProfileBody
} from "../../shared/types";

const router = Router();

// Request<{}, ApiResponse, SignupBody> means:
//   {}          -> no URL params
//   ApiResponse -> the type of data we send back
//   SignupBody  -> the type of data in req.body
// Now TypeScript knows req.body.name exists, and checks what we send in res.json()

// ===================== SIGNUP =====================
router.post(
  "/signup",
  async (req: Request<{}, ApiResponse, Partial<SignupBody>>, res: Response<ApiResponse>) => {
    try {
      // Partial<> = fields might be missing, because the browser could send anything
      const { name, dept, email, password } = req.body ?? {};

      // 1. Check that all fields are filled
      if (!name || !dept || !email || !password) {
        res.status(400).json({ message: "Please fill in all fields." });
        return;
      }
      if (password.length < 6) {
        res.status(400).json({ message: "Password must be at least 6 characters." });
        return;
      }

      // 2. Check if the email is already registered
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        res.status(400).json({ message: "This email is already registered. Please login." });
        return;
      }

      // 3. Hash (scramble) the password before saving it
      //    Bun.password is built into Bun - it uses the strong "argon2" algorithm
      const hashedPassword = await Bun.password.hash(password);

      // 4. Save the new user in MongoDB
     const user = await User.create({
       name,
       dept,
       email,
       password: hashedPassword
});

      // 5. Send a success reply (never send the password back!)
      res.status(201).json({
        message: "Signup successful! You can now login.",
        user: {
          id: user._id.toString(),
          name: user.name,
          dept: user.dept,
          email: user.email
        }
      });
    } catch (err) {
      console.error("Signup error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== LOGIN =====================
router.post(
  "/login",
  async (req: Request<{}, ApiResponse, Partial<LoginBody>>, res: Response<ApiResponse>) => {
    try {
      const { email, password } = req.body;

      // 1. Check that both fields are filled
      if (!email || !password) {
        res.status(400).json({ message: "Please enter email and password." });
        return;
      }

      // 2. Find the user by email
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 3. Compare the typed password with the saved hash
      const isMatch = await Bun.password.verify(password, user.password);
      if (!isMatch) {
        res.status(401).json({ message: "Invalid email or password." });
        return;
      }

      // 4. Success!
      res.json({
        message: `Welcome back, ${user.name}!`,
       user: {
         id: user._id.toString(),
         name: user.name,
         dept: user.dept,
         email: user.email
      },
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== UPDATE PROFILE =====================
router.put(
  "/account/:id",
  async (
    req: Request<{ id: string }, ApiResponse, Partial<UpdateProfileBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { name, dept, email, password } = req.body ?? {};

      if (
        typeof name !== "string" ||
        typeof dept !== "string" ||
        typeof email !== "string" ||
        !name.trim() ||
        !dept.trim() ||
        !email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        typeof password !== "string" ||
        !password
      ) {
        res.status(400).json({ message: "Please fill in all fields and enter your current password." });
        return;
      }

      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        res.status(400).json({ message: "Invalid account ID." });
        return;
      }

      const user = await User.findById(req.params.id);
      if (!user) {
        res.status(404).json({ message: "Account not found." });
        return;
      }

      const isMatch = await Bun.password.verify(password, user.password);
      if (!isMatch) {
        res.status(401).json({ message: "Incorrect password. Your profile was not updated." });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });
      if (existingUser) {
        res.status(409).json({ message: "That email is already in use by another account." });
        return;
      }

      user.name = name.trim();
      user.dept = dept.trim();
      user.email = normalizedEmail;
      await user.save();

      res.json({
        message: "Profile updated successfully.",
        user: {
          id: user._id.toString(),
          name: user.name,
          dept: user.dept,
          email: user.email
        }
      });
    } catch (err) {
      console.error("Profile update error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

// ===================== DELETE ACCOUNT =====================
router.delete(
  "/account/:id",
  async (
    req: Request<{ id: string }, ApiResponse, Partial<DeleteAccountBody>>,
    res: Response<ApiResponse>
  ) => {
    try {
      const { password } = req.body;

      if (typeof password !== "string" || password.length === 0) {
        res.status(400).json({ message: "Please enter your password to delete your account." });
        return;
      }

      if (!/^[a-f\d]{24}$/i.test(req.params.id)) {
        res.status(400).json({ message: "Invalid account ID." });
        return;
      }

      const user = await User.findById(req.params.id);
      if (!user) {
        res.status(404).json({ message: "Account not found." });
        return;
      }

      const isMatch = await Bun.password.verify(password, user.password);
      if (!isMatch) {
        res.status(401).json({ message: "Incorrect password. Your account was not deleted." });
        return;
      }

      await User.findByIdAndDelete(user._id);
      res.json({ message: "Your account and its data have been deleted." });
    } catch (err) {
      console.error("Account deletion error:", err);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  }
);

export default router;
