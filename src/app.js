const express = require("express");
const path = require("path");
const products = require("./data/products");
const { verifierQuantite, sousTotal, calculerTotal } = require("./panier");
const { passerCommande } = require("./commande");
const passerelle = require("./paiement");

// Crée une nouvelle application avec un panier vide.
// Une fonction plutôt qu'une variable globale : chaque test part d'un état propre.
// options.paiement : service de paiement (par défaut la passerelle ; en test, un stub).
function createApp({ paiement = passerelle } = {}) {
  const app = express();
  const cart = new Map(); // productId -> quantity

  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  // Vérification de santé (utile plus tard pour Docker et la CI)
  app.get("/health", (req, res) => {
    res.json({ status: "ok" });
  });
  // Frais de livraison : /api/delivery?city=Rabat
  const deliveryFees = require("./data/delivery");
  app.get("/api/delivery", (req, res) => {
    const fee = deliveryFees[req.query.city];
    if (fee === undefined) {
      return res.status(404).json({ error: "Ville non desservie" });
    }
    res.json({ city: req.query.city, fee });
  });


  // Catalogue, avec filtre optionnel par catégorie : /api/products?category=Poterie
  app.get("/api/products", (req, res) => {
    const { category } = req.query;
    const result = category
      ? products.filter((p) => p.category.toLowerCase() === String(category).toLowerCase())
      : products;
    res.json(result);
  });

  // Fiche produit
  app.get("/api/products/:id", (req, res) => {
    const product = products.find((p) => p.id === Number(req.params.id));
    if (!product) {
      return res.status(404).json({ error: "Produit introuvable" });
    }
    res.json(product);
  });

  // Lignes du panier, au format attendu par panier.js : [{ price, quantity }]
  function lignesDuPanier() {
    return [...cart.entries()].map(([productId, quantity]) => {
      const product = products.find((p) => p.id === productId);
      return { productId, name: product.name, price: product.price, quantity };
    });
  }

  // Contenu du panier avec le total (hors remise et livraison)
  function cartSummary() {
    const lignes = lignesDuPanier();
    const items = lignes.map((l) => ({
      productId: l.productId,
      name: l.name,
      unitPrice: l.price,
      quantity: l.quantity,
      subtotal: l.price * l.quantity
    }));
    return { items, total: sousTotal(lignes) };
  }

  app.get("/api/cart", (req, res) => {
    res.json(cartSummary());
  });

  // Ajouter un produit au panier : { "productId": 1, "quantity": 2 }
  app.post("/api/cart", (req, res) => {
    const productId = Number(req.body.productId);
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

    const product = products.find((p) => p.id === productId);
    if (!product) {
      return res.status(404).json({ error: "Produit introuvable" });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ error: "La quantité doit être un entier positif" });
    }

    const newQuantity = (cart.get(productId) || 0) + quantity;
    try {
      verifierQuantite(newQuantity, product.stock);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    cart.set(productId, newQuantity);
    res.status(201).json(cartSummary());
  });

  // Retirer un produit du panier
  app.delete("/api/cart/:productId", (req, res) => {
    const productId = Number(req.params.productId);
    if (!cart.has(productId)) {
      return res.status(404).json({ error: "Ce produit n'est pas dans le panier" });
    }
    cart.delete(productId);
    res.json(cartSummary());
  });

  // Total à payer : remises et livraison. Corps : { "city": "Rabat", "codes": ["RAMADAN20"] }
  app.post("/api/cart/total", (req, res) => {
    const { city, codes = [] } = req.body;
    try {
      const lignes = lignesDuPanier();
      res.json({ subtotal: sousTotal(lignes), total: calculerTotal(lignes, { ville: city, codes }) });
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  // Passer commande : paie le total puis vide le panier
  app.post("/api/orders", async (req, res) => {
    const { city, codes = [] } = req.body;
    const lignes = lignesDuPanier();
    if (lignes.length === 0) {
      return res.status(400).json({ error: "Le panier est vide" });
    }
    try {
      const commande = await passerCommande(lignes, { ville: city, codes }, paiement);
      if (commande.statut === "PAYEE") {
        cart.clear();
        return res.status(201).json(commande);
      }
      res.status(402).json(commande);
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  return app;
}

module.exports = createApp;
