import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";

export const profileRouter = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

profileRouter.patch("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  try {
    const { name, email, role } = req.body as {
      name?: string;
      email?: string;
      role?: string;
    };

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedRole = typeof role === "string" ? role.trim() : "";

    if (!trimmedName) {
      res.status(400).json({ error: "Display name is required." });
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      res.status(400).json({ error: "A valid email address is required." });
      return;
    }

    const conflict = await prisma.user.findFirst({
      where: {
        email: trimmedEmail,
        NOT: { id: req.userId },
      },
    });
    if (conflict) {
      res.status(409).json({ error: "That email is already used by another user." });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: req.userId },
      data: {
        name: trimmedName,
        email: trimmedEmail,
        ...(trimmedRole ? { role: trimmedRole } : {}),
      },
    });

    res.json({
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ error: "Unable to update profile." });
  }
});
