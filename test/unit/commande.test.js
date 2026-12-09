const { expect } = require("chai");
const sinon = require("sinon");
const { passerCommande } = require("../../src/commande");

// Activité 4, étape 3 : deux tests de passerCommande avec un stub Sinon
//   1. paiement accepté → statut "PAYEE", débit du bon montant
//   2. paiement refusé  → statut "REFUSEE"
// Signature : passerCommande(lignes, { ville, codes }, paiement)
describe("Commande – paiement simulé (stub)", () => {
  // À vous !
});
