const request = require("supertest");
const { expect } = require("chai");
const createApp = require("../../src/app");

// Tests d'intégration fournis en exemple.
// Bonus de la partie 2 : ajoutez sur ce modèle
//   - POST /api/cart/total refuse une ville non desservie (400)
//   - POST /api/orders avec un stub de paiement : createApp({ paiement })
describe("API ArtiShop (intégration : routes + règles métier)", () => {
  let app;

  beforeEach(() => {
    // Fixture : une application neuve, donc un panier vide, pour chaque test
    app = createApp();
  });

  it("GET /health répond ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal({ status: "ok" });
  });

  it("GET /api/products renvoie le catalogue", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an("array").that.is.not.empty;
  });

  it("POST /api/cart/total applique RAMADAN20 et la livraison", async () => {
    await request(app).post("/api/cart").send({ productId: 1, quantity: 2 }); // 2 tajines = 500
    const res = await request(app).post("/api/cart/total").send({ city: "Rabat", codes: ["RAMADAN20"] });
    expect(res.status).to.equal(200);
    expect(res.body).to.deep.equal({ subtotal: 500, total: 435 });
  });
});
