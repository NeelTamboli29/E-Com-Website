import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const categoriesRouter = Router();

const VALID_STATUSES = new Set(["Active", "Hidden"]);

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

categoriesRouter.get("/", async (_req, res) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ categories });
  } catch (error) {
    console.error("List categories error:", error);
    res.status(500).json({ error: "Unable to fetch categories." });
  }
});

categoriesRouter.post("/", requireAuth, async (req, res) => {
  try {
    const { name, slug, description, status } = req.body as {
      name?: string;
      slug?: string;
      description?: string;
      status?: string;
    };

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const normalizedSlug = toSlug(
      typeof slug === "string" && slug.trim() ? slug : trimmedName
    );
    const nextStatus =
      typeof status === "string" && VALID_STATUSES.has(status)
        ? status
        : "Active";

    if (!trimmedName) {
      res.status(400).json({ error: "Category name is required." });
      return;
    }
    if (!normalizedSlug) {
      res.status(400).json({ error: "A valid category slug is required." });
      return;
    }

    const existing = await prisma.category.findFirst({
      where: {
        OR: [{ name: trimmedName }, { slug: normalizedSlug }],
      },
    });
    if (existing) {
      res.status(409).json({
        error: "A category with this name or slug already exists.",
      });
      return;
    }

    const category = await prisma.category.create({
      data: {
        name: trimmedName,
        slug: normalizedSlug,
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : "Store item category created from Control Panel.",
        status: nextStatus,
      },
    });

    res.status(201).json({ category });
  } catch (error) {
    console.error("Create category error:", error);
    res.status(500).json({ error: "Unable to create category." });
  }
});

categoriesRouter.patch("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, name, description } = req.body as {
      status?: string;
      name?: string;
      description?: string;
    };

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Category not found." });
      return;
    }

    if (status !== undefined && !VALID_STATUSES.has(status)) {
      res.status(400).json({ error: "Invalid category status." });
      return;
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(typeof name === "string" && name.trim() ? { name: name.trim() } : {}),
        ...(typeof description === "string"
          ? { description: description.trim() }
          : {}),
      },
    });

    res.json({ category });
  } catch (error) {
    console.error("Update category error:", error);
    res.status(500).json({ error: "Unable to update category." });
  }
});
