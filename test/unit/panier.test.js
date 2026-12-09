const { expect } = require("chai");
const { verifierQuantite, calculerTotal } = require("../../src/panier");

// Cas de test : docs/cas-de-test.md
describe("Panier – verifierQuantite (stock du tajine : 12)", () => {
  const STOCK = 12;

  it("TC01 refuse une quantité de 0 (limite basse invalide)", () => {
    expect(() => verifierQuantite(0, STOCK)).to.throw(RangeError, "entier positif");
  });

  it("TC02 accepte une quantité de 1 (limite basse valide)", () => {
    expect(() => verifierQuantite(1, STOCK)).to.not.throw();
  });

  it("TC03 accepte une quantité de 12 (limite haute valide)", () => {
    expect(() => verifierQuantite(12, STOCK)).to.not.throw();
  });

  it("TC04 refuse une quantité de 13 : stock insuffisant (limite haute invalide)", () => {
    expect(() => verifierQuantite(13, STOCK)).to.throw(RangeError, "Stock insuffisant");
  });
});

describe("Panier – calculerTotal", () => {
  let tajine;

  beforeEach(() => {
    // Fixture commune : un tajine de Safi à 250 MAD
    tajine = { price: 250 };
  });

  it("applique RAMADAN20 (−20 %)", () => {
    // Arrange : 2 tajines de Safi à 250 MAD
    const tajines = { ...tajine, quantity: 2 };
    // Act
    const total = calculerTotal([tajines], { ville: "Rabat", codes: ["RAMADAN20"] });
    // Assert : 500 × 0,8 + 35
    expect(total).to.equal(435);
  });

  it("TC05 facture la livraison sous 1 000 MAD (2 tajines, Rabat → 535)", () => {
    const total = calculerTotal([{ ...tajine, quantity: 2 }], { ville: "Rabat" });
    expect(total).to.equal(535); // 500 + 35
  });

  it("TC06 offre la livraison dès 1 000 MAD (4 tajines, Rabat → 1 000)", () => {
    const total = calculerTotal([{ ...tajine, quantity: 4 }], { ville: "Rabat" });
    expect(total).to.equal(1000);
  });

  it("TC07 n'applique RAMADAN20 qu'une seule fois (2 tajines, Rabat, RAMADAN20 ×2 → 435)", () => {
    const total = calculerTotal([{ ...tajine, quantity: 2 }], {
      ville: "Rabat",
      codes: ["RAMADAN20", "RAMADAN20"]
    });
    expect(total).to.equal(435); // 500 × 0,8 + 35, et non 500 × 0,8 × 0,8 + 35
  });
});
