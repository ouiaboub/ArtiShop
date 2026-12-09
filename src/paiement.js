// Passerelle de paiement simulée.
// En production, ce module appellerait la banque : réseau, délai, frais, réponses variables.
// C'est pour cela qu'en test on le remplace par une doublure (stub Sinon).
async function debiter(montant) {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { ok: true, id: `TX-${Date.now()}`, montant };
}

module.exports = { debiter };
