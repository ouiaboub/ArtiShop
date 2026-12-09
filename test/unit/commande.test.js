const { expect } = require("chai");
const sinon = require("sinon");
const { passerCommande } = require("../../src/commande");

// Activité 4, étape 3 : deux tests de passerCommande avec un stub Sinon
//   1. paiement accepté → statut "PAYEE", débit du bon montant
//   2. paiement refusé  → statut "REFUSEE"
// Signature : passerCommande(lignes, { ville, codes }, paiement)
describe("Commande – paiement simulé (stub)", () => {
  let lignes;
  let paiement;

  beforeEach(() => {
    lignes = [{ price: 250, quantity: 2 }]; // 2 tajines : 500 + 35 de livraison à Rabat
    paiement = { debiter: sinon.stub() };
  });

  afterEach(() => sinon.restore());

  it("paiement accepté : statut PAYEE et débit de 535 MAD", async () => {
    paiement.debiter.resolves({ ok: true, id: "TX-42" });

    const commande = await passerCommande(lignes, { ville: "Rabat" }, paiement);

    expect(commande).to.deep.equal({ statut: "PAYEE", total: 535, transaction: "TX-42" });
    expect(paiement.debiter.calledOnceWithExactly(535)).to.be.true;
  });

  it("paiement refusé : statut REFUSEE", async () => {
    paiement.debiter.resolves({ ok: false });

    const commande = await passerCommande(lignes, { ville: "Rabat" }, paiement);

    expect(commande).to.deep.equal({ statut: "REFUSEE", total: 535 });
    expect(paiement.debiter.calledOnce).to.be.true;
  });
});
