# ArtiShop

Boutique en ligne de produits artisanaux marocains. Projet fil rouge du cours DevOps.

## Fonctionnalités

- Catalogue de produits, avec filtre par catégorie
- Fiche produit
- Panier : ajout, suppression, calcul du total, contrôle du stock
- Codes promo (RAMADAN20 : −20 %, BIENVENUE10 : −10 %), un même code ne compte qu'une fois
- Livraison selon la ville, offerte à partir de 1 000 MAD
- Commande avec paiement (passerelle simulée)

## Prérequis

- Node.js 18 ou plus récent
- Git

## Installation et lancement

```bash
npm install
npm start
```

Puis ouvrir http://localhost:3000 dans le navigateur.

Le port peut être changé avec la variable d'environnement `PORT`.

## Tests (séance 7)

Outils : Mocha (lanceur), Chai (assertions), Sinon (doublures), Supertest (API), c8 (couverture).

```bash
npm test                  # tous les tests
npm run test:unit         # tests unitaires (test/unit)
npm run test:integration  # tests d'intégration de l'API (test/integration)
npm run coverage          # couverture, échoue sous 80 %
```

Avec make : `make test-unit`, `make test-integration`, `make test`, `make coverage`.
`make package` lance les tests avant de créer l'archive : si un test échoue, aucune archive n'est produite.

### Kata TDD (incident RAMADAN20)

Dans `src/panier.js`, remplacer `const uniques = [...new Set(codes)];` par `const uniques = codes;`
pour retrouver la version buguée : le test « n'applique RAMADAN20 qu'une seule fois » échoue (355 au lieu de 435).

## API

| Méthode | Route | Description |
|---|---|---|
| GET | `/health` | Vérifie que l'application répond |
| GET | `/api/products` | Liste des produits (`?category=Poterie` pour filtrer) |
| GET | `/api/products/:id` | Détail d'un produit |
| GET | `/api/cart` | Contenu du panier et total |
| POST | `/api/cart` | Ajoute un produit : `{ "productId": 1, "quantity": 2 }` |
| DELETE | `/api/cart/:productId` | Retire un produit du panier |
| GET | `/api/delivery?city=Rabat` | Frais de livraison pour une ville |
| POST | `/api/cart/total` | Total à payer : `{ "city": "Rabat", "codes": ["RAMADAN20"] }` |
| POST | `/api/orders` | Passe la commande (paiement simulé) et vide le panier : `{ "city": "Rabat" }` |

## Structure

```
artishop/
├── public/              # Front : HTML, CSS, JavaScript
├── src/
│   ├── app.js           # Routes de l'API
│   ├── server.js        # Démarrage du serveur
│   ├── panier.js        # Règles métier du panier (séance 7)
│   ├── commande.js      # Passage de commande (séance 7)
│   ├── paiement.js      # Passerelle de paiement simulée (séance 7)
│   └── data/
│       ├── products.js
│       └── delivery.js
├── test/
│   ├── unit/            # Tests unitaires : panier, commande
│   └── integration/     # Tests d'intégration : API
├── Makefile
├── .gitignore
├── package.json
└── README.md
```

Le panier est gardé en mémoire : il est vidé à chaque redémarrage du serveur.
