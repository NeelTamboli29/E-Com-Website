import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  signAuthToken,
  type AuthenticatedRequest,
} from "../middleware/auth.js";

export const authRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

authRouter.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      role?: string;
    };

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedRole =
      typeof role === "string" && role.trim() ? role.trim() : "Store Lead";

    if (!trimmedName) {
      res.status(400).json({ error: "Full name is required." });
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      res.status(400).json({ error: "A valid email address is required." });
      return;
    }
    if (typeof password !== "string" || password.length < 8) {
      res
        .status(400)
        .json({ error: "Password must be at least 8 characters." });
      return;
    }

    const existing = await prisma.user.findUnique({
      where: { email: trimmedEmail },
    });
    if (existing) {
      res
        .status(409)
        .json({ error: "An account with this email already exists." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name: trimmedName,
        email: trimmedEmail,
        passwordHash,
        role: trimmedRole,
      },
    });

    const token = signAuthToken(created.id);
    res.status(201).json({ token, user: sanitizeUser(created) });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Unable to create account." });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body as {
      email?: string;
      password?: string;
    };

    const trimmedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      res.status(400).json({ error: "A valid email address is required." });
      return;
    }
    if (typeof password !== "string" || !password) {
      res.status(400).json({ error: "Password is required." });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { email: trimmedEmail },
    });
    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const token = signAuthToken(user.id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Unable to sign in." });
  }
});

authRouter.get("/me", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
    });
    if (!user) {
      res.status(404).json({ error: "User not found." });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  } catch (error) {
    console.error("Me error:", error);
    res.status(500).json({ error: "Unable to load profile." });
  }
});
