const { expect } = require("chai");
const { calculerTotal } = require("../../src/panier");

// Exemple du cours (slide « Premier test unitaire ArtiShop »).
// Activité 4 : ajoutez un it par ligne de votre tableau de cas de test,
// et placez le panier commun dans un beforeEach.
describe("Panier – calculerTotal", () => {
  it("applique RAMADAN20 (−20 %)", () => {
    // Arrange : 2 tajines de Safi à 250 MAD
    const tajines = { price: 250, quantity: 2 };
    // Act
    const total = calculerTotal([tajines], { ville: "Rabat", codes: ["RAMADAN20"] });
    // Assert : 500 × 0,8 + 35
    expect(total).to.equal(435);
  });
});
