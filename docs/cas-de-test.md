# Cas de test · Panier ArtiShop

Règles de Nadia (PO) : quantité de 1 au stock (tajine de Safi : 250 MAD, stock 12) ; livraison selon la ville (Rabat 35 MAD), offerte dès 1 000 MAD après remise ; RAMADAN20 retire 20 %.

Techniques : partitions d'équivalence et valeurs limites.

| ID | Objectif / Description | Données | Résultat attendu | Test automatisé |
| --- | --- | --- | --- | --- |
| TC01 | Quantité, limite basse invalide | quantité 0, stock 12 | erreur | `test/unit/panier.test.js` · TC01 |
| TC02 | Quantité, limite basse valide | quantité 1, stock 12 | accepté | `test/unit/panier.test.js` · TC02 |
| TC03 | Quantité, limite haute valide | quantité 12, stock 12 | accepté | `test/unit/panier.test.js` · TC03 |
| TC04 | Quantité, limite haute invalide | quantité 13, stock 12 | stock insuffisant | `test/unit/panier.test.js` · TC04 |
| TC05 | Livraison payante sous 1 000 MAD | 2 tajines à 250, Rabat | 535 MAD | `test/unit/panier.test.js` · TC05 |
| TC06 | Livraison offerte dès 1 000 MAD | 4 tajines à 250, Rabat | 1 000 MAD | `test/unit/panier.test.js` · TC06 |
| TC07 | RAMADAN20 appliqué une seule fois | 2 tajines, Rabat, RAMADAN20 ×2 | 435 MAD | `test/unit/panier.test.js` · TC07 (kata TDD, activité 5) |

Tests avec stub (`test/unit/commande.test.js`) : `passerCommande` avec un paiement accepté (statut `PAYEE`, débit de 535 MAD) puis refusé (statut `REFUSEE`).
