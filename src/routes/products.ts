import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const productsRouter = Router();

const VALID_STATUSES = new Set(["Active", "Draft", "Out of Stock"]);

function formatProduct(product: {
  id: string;
  name: string;
  price: number;
  stock: number;
  status: string;
  description: string;
  categoryId: string;
  category: { name: string };
  createdAt: Date;
}) {
  return {
    id: product.id,
    name: product.name,
    category: product.category.name,
    categoryId: product.categoryId,
    price: product.price,
    stock: product.stock,
    status: product.status,
    description: product.description,
    createdAt: product.createdAt,
  };
}

productsRouter.get("/", async (_req, res) => {
  try {
    const rows = await prisma.product.findMany({
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json({ products: rows.map(formatProduct) });
  } catch (error) {
    console.error("List products error:", error);
    res.status(500).json({ error: "Unable to fetch products." });
  }
});

productsRouter.post("/", requireAuth, async (req, res) => {
  try {
    const { name, category, categoryId, price, stock, status, description } =
      req.body as {
        name?: string;
        category?: string;
        categoryId?: string;
        price?: number;
        stock?: number;
        status?: string;
        description?: string;
      };

    const trimmedName = typeof name === "string" ? name.trim() : "";
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);
    const nextStatus =
      typeof status === "string" && VALID_STATUSES.has(status)
        ? status
        : "Active";

    if (!trimmedName) {
      res.status(400).json({ error: "Product name is required." });
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      res.status(400).json({ error: "Price must be greater than 0." });
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      res.status(400).json({ error: "Stock must be a non-negative integer." });
      return;
    }

    const categoryRecord = categoryId
      ? await prisma.category.findUnique({ where: { id: categoryId } })
      : typeof category === "string" && category.trim()
        ? await prisma.category.findUnique({ where: { name: category.trim() } })
        : null;

    if (!categoryRecord) {
      res.status(400).json({ error: "Selected category was not found." });
      return;
    }

    const created = await prisma.product.create({
      data: {
        name: trimmedName,
        price: parsedPrice,
        stock: parsedStock,
        status: nextStatus,
        description:
          typeof description === "string" && description.trim()
            ? description.trim()
            : "Added from Store Control Panel.",
        categoryId: categoryRecord.id,
      },
      include: { category: { select: { name: true } } },
    });

    res.status(201).json({ product: formatProduct(created) });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({ error: "Unable to create product." });
  }
});
