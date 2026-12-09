const { calculerTotal } = require("./panier");

// Passe une commande : calcule le total puis demande le paiement.
// Le service de paiement est passé en paramètre (injection de dépendance) :
// en test, on peut lui substituer un stub.
async function passerCommande(lignes, options, paiement) {
  const total = calculerTotal(lignes, options);
  const reponse = await paiement.debiter(total);
  if (!reponse.ok) {
    return { statut: "REFUSEE", total };
  }
  return { statut: "PAYEE", total, transaction: reponse.id };
}

module.exports = { passerCommande };
