# =====================================================================
#  ArtiShop : Makefile du projet
#  Une commande pour chaque tâche : installer, lancer, tester, livrer.
#  Tapez « make » ou « make help » pour voir les commandes disponibles.
# =====================================================================
 
# ---------------------------------------------------------------------
# Partie B : variables (modifiables en ligne de commande : make start PORT=4000)
# ---------------------------------------------------------------------
APP      := artishop
PORT     ?= 3000
NPM      := npm
NODE     := node
URL      := http://localhost:$(PORT)
PID_FILE := .$(APP).pid
LOG_FILE := $(APP).log
 
# ---------------------------------------------------------------------
# Partie D : fonctions
#   shell    : lit la version dans package.json (une seule source de vérité)
#   wildcard : liste les fichiers sources ; s'ils changent, l'archive est refaite
# ---------------------------------------------------------------------
VERSION  := $(shell $(NODE) -p "require('./package.json').version")
SRC      := $(wildcard src/*.js src/data/*.js public/*)
DIST     := dist
ARCHIVE  := $(DIST)/$(APP)-$(VERSION).tar.gz
 
# ---------------------------------------------------------------------
# Partie E : conditions
#   En CI (make CI=true …), installation stricte à partir de package-lock.json
# ---------------------------------------------------------------------
ifeq ($(CI),true)
  INSTALL_CMD := $(NPM) ci
else
  INSTALL_CMD := $(NPM) install
endif
 
# Partie A : toutes les cibles « actions » sont déclarées .PHONY
.PHONY: help install start dev test test-unit test-integration coverage \
        check health package start-bg stop restart status ci clean distclean
 
# ---------------------------------------------------------------------
# Partie F (bonus) : aide générée automatiquement à partir des commentaires « ## »
# C'est la première cible : « make » tout seul affiche donc l'aide.
# ($$ = un vrai « $ » transmis au shell, et non une variable make)
# ---------------------------------------------------------------------
#help: ## Affiche cette aide
#	@echo "ArtiShop $(VERSION) : commandes disponibles"
#	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | \
#		awk 'BEGIN {FS = ":.*## "}; {printf "  make %-10s %s\n", $$1, $$2}'
# ---------------------------------------------------------------------
# Partie C : installation incrémentale
#   node_modules est un VRAI fichier (un dossier) : make compare sa date
#   avec celle de package.json et package-lock.json.
#   npm n'est relancé que si l'un des deux a changé.
#   touch : met à jour la date du dossier, car npm ne le fait pas toujours.
# ---------------------------------------------------------------------
install: node_modules ## Installe les dépendances (seulement si nécessaire)
 
node_modules: package.json package-lock.json
	$(INSTALL_CMD)
	@touch $@
 
# ---------------------------------------------------------------------
# Partie A : lancer et tester (après installation, grâce à la dépendance)
# ---------------------------------------------------------------------
start: node_modules ## Lance ArtiShop (Ctrl+C pour arrêter)
	PORT=$(PORT) $(NPM) start
 
dev: node_modules ## Lance ArtiShop en mode dev (redémarre à chaque modification)
	PORT=$(PORT) $(NPM) run dev
 
# ---------------------------------------------------------------------
# Séance 7 : les tests dans le Makefile
#   test-unit        : règles métier (panier, commande avec stub)
#   test-integration : routes de l'API + règles métier
#   test             : les deux ; s'arrête au premier échec
#   coverage         : couverture de code (échoue sous 80 % de lignes)
# ---------------------------------------------------------------------
test-unit: node_modules ## Lance les tests unitaires
	$(NPM) run test:unit

test-integration: node_modules ## Lance les tests d'intégration
	$(NPM) run test:integration

test: test-unit test-integration ## Lance tous les tests

coverage: node_modules ## Mesure la couverture de code des tests
	$(NPM) run coverage
 
check: test ## Alias de test (nom standard GNU)
 
health: ## Vérifie que le serveur répond (il doit être lancé)
	@curl -fsS $(URL)/health && echo "" || \
		(echo "ArtiShop ne répond pas sur $(URL)" && exit 1)
 
# ---------------------------------------------------------------------
# Partie D : livrable
#   L'archive dépend des sources : elle n'est refaite que si un fichier change.
#   « | $(DIST) » : dépendance d'ordre. Le dossier doit exister,
#   mais sa date ne déclenche pas de reconstruction.
# ---------------------------------------------------------------------
# package dépend de test : aucune archive ne sort si un test est rouge.
package: test $(ARCHIVE) ## Teste puis crée l'archive de livraison dans dist/
 
$(ARCHIVE): $(SRC) package.json package-lock.json README.md | $(DIST)
	tar -czf $@ src public package.json package-lock.json README.md
	@echo "Archive créée : $@"
 
$(DIST):
	mkdir -p $@
 
# ---------------------------------------------------------------------
# Partie F (bonus) : serveur en arrière-plan (comme l'exercice WebAppli)
#   On lance node directement (et non npm start) pour connaître son PID.
#   restart réutilise stop et start-bg au lieu de dupliquer les commandes.
# ---------------------------------------------------------------------
start-bg: node_modules ## Lance ArtiShop en arrière-plan
	@if [ -f $(PID_FILE) ] && kill -0 $$(cat $(PID_FILE)) 2>/dev/null; then \
		echo "ArtiShop tourne déjà (PID $$(cat $(PID_FILE)))"; \
	else \
		PORT=$(PORT) $(NODE) src/server.js > $(LOG_FILE) 2>&1 & echo $$! > $(PID_FILE); \
		echo "ArtiShop démarré sur $(URL) (PID $$(cat $(PID_FILE)), logs : $(LOG_FILE))"; \
	fi
 
stop: ## Arrête le serveur lancé en arrière-plan
	@if [ -f $(PID_FILE) ]; then \
		kill $$(cat $(PID_FILE)) 2>/dev/null || true; \
		rm -f $(PID_FILE); \
		echo "ArtiShop arrêté"; \
	else \
		echo "ArtiShop ne tourne pas"; \
	fi
 
restart: ## Redémarre le serveur en arrière-plan
	@$(MAKE) --no-print-directory stop
	@$(MAKE) --no-print-directory start-bg
 
status: ## Indique si le serveur tourne
	@if [ -f $(PID_FILE) ] && kill -0 $$(cat $(PID_FILE)) 2>/dev/null; then \
		echo "ArtiShop tourne (PID $$(cat $(PID_FILE))) sur $(URL)"; \
	else \
		echo "ArtiShop est arrêté"; \
	fi
 
# ---------------------------------------------------------------------
# Teaser de la séance suivante : ce que lancera le serveur d'intégration continue
# ---------------------------------------------------------------------
ci: ## Installation stricte + tests + archive (comme en CI)
	@$(MAKE) --no-print-directory CI=true install test package
 
# ---------------------------------------------------------------------
# Nettoyage (cibles standards GNU)
# ---------------------------------------------------------------------
clean: ## Supprime l'archive, les logs et le rapport de couverture
	rm -rf $(DIST) $(LOG_FILE) coverage
 
distclean: stop clean ## Remet le projet à l'état du dépôt Git
	rm -rf node_modules
