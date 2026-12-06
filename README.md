# Rabastens budget développement

Vous êtes ici sur le dépôt GitHub de développement du site rabastensbudget.fr.

Ici se trouve tout le code nécessaire au déploiement du site.

## Outils utilisés

- [GitHub](https://github.com) : plateforme de développement, de versionnage et d'hébergement du site sur GitHub Pages.
- [Supabase](https://supabase.com/dashboard/project/jpicbqssqixagnwejefu) : gestion de la base de données, des comptes utilisateur·rice·s, de la sécurité et de l'automatisation.
- [MkDocs](https://www.mkdocs.org) : générateur de site statique (avec le thème [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/)) utilisé pour construire les pages du site.
- [Resend](https://resend.com) : envoi des emails transactionnels (notifications de modération) via une fonction Edge Supabase.
- [Python](https://www.python.org) : langage des scripts d'outillage du projet (déploiement, gestion de la base de données via `tools/sbdb/sbdb.py`).
- [Pico CSS](https://picocss.com) : petite bibliothèque CSS minimaliste utilisée pour la mise en forme des formulaires et éléments d'interface.

## Développement

Le projet est un site statique généré par MkDocs, avec un backend Supabase. Les
scripts d'outillage sont en Python et tournent dans un environnement virtuel (`venv`).

### 1. Prérequis

- [Python](https://www.python.org/downloads/) 3.10 ou plus, avec `pip`.
- [Git](https://git-scm.com/).
- Un jeton d'accès Supabase placé dans `~/.supabase/rabastensbudget.token` (nécessaire
  pour `tools/sbdb/sbdb.py` et le déploiement release).

### 2. Activer le projet

Depuis la racine du dépôt, lancez :

```bat
activate.bat
```

Ce script :

- crée l'environnement virtuel `venv/` s'il n'existe pas (`python -m venv venv`) ;
- l'active ;
- installe les dépendances de `requirements.txt` ;
- charge les variables d'environnement (`proj.env`) et le jeton Supabase.

> À faire une fois par session de terminal. Pour réinstaller les dépendances
> manuellement : `python -m pip install -r requirements.txt`.

### 3. Prévisualiser le site en local

```bat
serve.bat
```

Équivaut à `mkdocs serve --dev-addr=127.0.0.1:8000 --livereload`. Le site est alors
disponible sur <http://127.0.0.1:8000> et se recharge automatiquement à chaque
modification.

### 4. Déployer

Le déploiement génère le site (`mkdocs build`) puis le publie sur GitHub Pages via
`ghp-import`.

- **Debug / dev** (identifiants Supabase de développement, remote `origin`) :

  ```bat
  python deploy.py
  ```

- **Release / production** (identifiants Supabase de production, remote `release`) :

  ```bat
  python deploy.py --release
  ```

Le hash du commit courant est injecté dans les URLs des fichiers JS/CSS pour forcer
le rafraîchissement du cache.

### Textes Markdown partages

Le hook `hooks/markdown_strings.py` rassemble tous les fichiers `.md` de
`docs/assets/strings/` (sous-dossiers inclus) dans `site/assets/strings.json`
lors de `mkdocs build` et `mkdocs serve`. Ce JSON contient du HTML rendu avec
les extensions Markdown du site. Les sources ne deviennent pas des pages du site.

Chaque fichier fournit une cle (`about.md`) pour son contenu complet et une cle
par titre (`about.md#about`, `about.md#extra`). Une section exclut son propre
titre et se termine au prochain titre de niveau egal ou superieur ; elle inclut
donc ses sous-sections. Les identifiants suivent les regles du sommaire Markdown.

Dans un include HTML, utiliser un conteneur acceptant des paragraphes :

```html
<div id="about" data-string="about.md#about"></div>
```

Le hook remplit ces conteneurs pendant le build, apres le traitement des includes.
Le texte est deja present dans le HTML servi, sans JavaScript ni requete JSON.
Une cle inconnue fait echouer le build avec le nom de la page concernee.

Le JSON reste disponible pour JavaScript et n'est charge que sur demande.
Dans un module situe dans `assets/js/contacts/`, par exemple :

```javascript
import { getString, applyStrings } from "../global/strings.js?v=dev";

const aboutHtml = await getString("about.md#about");
document.getElementById("about").innerHTML = aboutHtml;
```

Pour du HTML ajoute dynamiquement, appeler `await applyStrings(container)` apres
insertion. Les valeurs sont du HTML, pas du texte brut ; n'utiliser que des
sources Markdown de confiance. Seuls ces textes dynamiques necessitent JavaScript.

