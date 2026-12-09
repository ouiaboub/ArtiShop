// Règles métier du panier ArtiShop (prix en MAD)
// Fonctions « pures » : elles ne dépendent ni d'Express ni du réseau,
// on peut donc les tester directement (tests unitaires).
const fraisParVille = require("./data/delivery");

const PROMOS = { RAMADAN20: 0.2, BIENVENUE10: 0.1 };
const SEUIL_LIVRAISON_OFFERTE = 1000; // MAD, après remise

// Une quantité est valide si c'est un entier entre 1 et le stock disponible
function verifierQuantite(quantite, stock) {
  if (!Number.isInteger(quantite) || quantite < 1) {
    throw new RangeError("La quantité doit être un entier positif");
  }
  if (quantite > stock) {
    throw new RangeError("Stock insuffisant");
  }
}

// Somme des lignes du panier : [{ price, quantity }, ...]
function sousTotal(lignes) {
  return lignes.reduce((somme, ligne) => somme + ligne.price * ligne.quantity, 0);
}

// Applique les codes promo saisis par le client.
// Un même code saisi plusieurs fois ne compte qu'une fois (règle de la PO, TC07).
function appliquerPromos(montant, codes = []) {
  const codesUniques = new Set(codes);
  return [...codesUniques].reduce((m, code) => {
    if (!(code in PROMOS)) {
      throw new Error(`Code promo inconnu : ${code}`);
    }
    return m * (1 - PROMOS[code]);
  }, montant);
}

// Frais de livraison selon la ville, offerts à partir du seuil
function fraisLivraison(montant, ville) {
  const frais = fraisParVille[ville];
  if (frais === undefined) {
    throw new Error("Ville non desservie");
  }
  return montant >= SEUIL_LIVRAISON_OFFERTE ? 0 : frais;
}

// Total à payer : sous-total, moins les remises, plus la livraison
function calculerTotal(lignes, { codes = [], ville } = {}) {
  const apresRemise = appliquerPromos(sousTotal(lignes), codes);
  return Math.round((apresRemise + fraisLivraison(apresRemise, ville)) * 100) / 100;
}

module.exports = { verifierQuantite, sousTotal, appliquerPromos, fraisLivraison, calculerTotal };
