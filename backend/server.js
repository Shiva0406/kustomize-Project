const express = require("express");
const app = express();

// Kubernetes supplies these values through the ConfigMap.
const PORT = Number(process.env.PORT || 3000);
const LOG_LEVEL = process.env.LOG_LEVEL || "info";

app.use(express.json());

// Demo product catalog. Prices are in USD for this practice project.
const products = [
  { id: 1, name: "Strawberry Cloud", description: "Fresh strawberry, vanilla cream, tiny marshmallow clouds.", price: 4.50, emoji: "🍓", tag: "Fan favorite" },
  { id: 2, name: "Midnight Chocolate", description: "Deep cocoa, chocolate curls, a little sea salt.", price: 5.00, emoji: "🍫", tag: "Rich & dreamy" },
  { id: 3, name: "Mango Sunshine", description: "Bright mango sorbet with a tropical finish.", price: 4.75, emoji: "🥭", tag: "Dairy-free" },
  { id: 4, name: "Pistachio Picnic", description: "Roasted pistachio, creamy milk, crunchy bits.", price: 5.25, emoji: "🍦", tag: "Small-batch" }
];

// In-memory orders are intentionally simple; a database is a future exercise.
const orders = [];

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/products", (_req, res) => {
  res.json({ products });
});

app.post("/api/orders", (req, res) => {
  const items = req.body.items;

  // Validate the basic request shape before calculating an order.
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Provide at least one cart item." });
  }

  let total = 0;
  const orderItems = [];
  for (const item of items) {
    const product = products.find((p) => p.id === Number(item.productId));
    const quantity = Number(item.quantity);

    // Reject unknown products and invalid quantities.
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return res.status(400).json({ error: "Invalid product or quantity." });
    }
    total += product.price * quantity;
    orderItems.push({ productId: product.id, name: product.name, quantity, lineTotal: product.price * quantity });
  }

  const order = { id: orders.length + 1, items: orderItems, total: Number(total.toFixed(2)), createdAt: new Date().toISOString() };
  orders.push(order);

  if (LOG_LEVEL !== "silent") console.log(`Order ${order.id} created; total=${order.total}`);
  res.status(201).json({ order });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Ice cream API listening on port ${PORT}`);
});
