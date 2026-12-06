# publish — publier une campagne et ses projets dans Supabase

`publish.py` publie la campagne (`campaigns`), les catégories (`categories`) et les projets (`projects`) dans la base Supabase **DEV** ou **PROD** à partir d'un fichier JSON. Pour chaque projet possédant un `image_path` local, le script compresse l'image pour le web (1200 px de large max, JPEG qualité 80, sRGB, EXIF supprimés), l'envoie dans le bucket `project-images` sous le nom `project-<uuid>.jpg`, puis enregistre son URL publique dans `projects.image_url`.

---

## 1. Prérequis

Activez l'environnement depuis la racine du dépôt (`activate.bat`), ce qui installe `requirements.txt` (incluant `supabase`, `keyring` et `Pillow`) et charge `proj.env`.

Variables lues dans `proj.env` :

| Variable | Rôle |
| --- | --- |
| `SUPABASE_DEV_URL` / `SUPABASE_PROD_URL` | URL du projet Supabase visé |
| `SUPABASE_DEV_ANON_KEY` / `SUPABASE_PROD_ANON_KEY` | clé API publique du projet |
| `PUBLISH_SA_EMAIL` | *(optionnel)* email du compte service (défaut : `sa@rabastensbudget.fr`) |
| `PROXY_HOST` / `PROXY_PORT` / `PROXY_USER` | proxy d'entreprise (si `--proxy` est passé) |
| `SPB_CA_BUNDLE` / `SPB_INSECURE=1` | configuration TLS derrière proxy |

---

## 2. Compte service et trousseau (`keyring`)

Le script s'authentifie avec un compte Supabase ayant `profiles.role >= 1` (admin) afin de respecter les politiques RLS définies dans `sql/95_policies.sql` et `sql/96_storage_policies.sql`.

Enregistrez le mot de passe du compte dans le trousseau du système :

```sh
# DEV
python -m keyring set rabastensbudget.dev.sa.password sa@rabastensbudget.fr

# PROD
python -m keyring set rabastensbudget.prod.sa.password sa@rabastensbudget.fr
```

*(Vous pouvez utiliser un autre email en passant `--sa-email vous@example.org` ou en définissant `PUBLISH_SA_EMAIL`.)*

---

## 3. Format du fichier JSON

Le fichier JSON (UTF-8) peut être :
- un **bundle complet** `{ "campaign": {...}, "categories": [...], "projects": [...] }` (comme `tools/publish/projects.json`), qui synchronise la campagne, les catégories et les projets en une commande ;
- ou une **liste simple de projets** `[ {...}, ... ]` en précisant `--campaign-slug budget-2027`.

Champs des projets :
- **Obligatoires** : `title`, `category` (liste d'IDs `1..5` ou de slugs), `cost_annual` (entier en €).
- **Optionnels** : `code`, `summary`, `description`, `cost_total`, `duration_years`, `is_recurring`, `cost_details`, `subsidy_info`, `subsidy_rate_max`, `location`, `image_path` (chemin relatif au JSON), `vigilance_notes`, `status` (`draft`, `published`, `archived`), `display_order`, `creator_email`.

---

## 4. Utilisation

```sh
# 1. Validation locale (JSON + compression des images, sans connexion Supabase)
python tools/publish/publish.py tools/publish/projects.json --validate-only

# 2. Essai à blanc sur DEV (vérifie la connexion, la campagne et les doublons)
python tools/publish/publish.py tools/publish/projects.json --env dev --dry-run

# 3. Publication sur DEV (avec --not-test si vous voulez que la vue valid_projects les affiche)
python tools/publish/publish.py tools/publish/projects.json --env dev --not-test

# 4. Mettre à jour des projets déjà existants (appariés par code ou titre)
python tools/publish/publish.py tools/publish/projects.json --env dev --not-test --update

# 5. Publication sur PROD
python tools/publish/publish.py tools/publish/projects.json --env prod
```

| Option | Rôle |
| --- | --- |
| `--env dev\|prod` | base visée (défaut : `dev`) |
| `--campaign-slug SLUG` | slug de campagne cible si le JSON ne contient pas de bloc `campaign` |
| `--creator EMAIL` | rattache `created_by` à ce compte `profiles` (facultatif) |
| `--sa-email EMAIL` | email du compte service Supabase |
| `--validate-only` | valide le JSON et compresse les images localement sans contacter Supabase |
| `--dry-run` | vérifie tout avec la base sans rien écrire |
| `--update` | met à jour les projets existants (même `code` ou `title`) au lieu de les ignorer |
| `--allow-duplicates` | insère même si le projet existe déjà |
| `--not-test` | met `is_test = false` même sur DEV |
| `--yes` | ne demande pas de confirmation |
| `--proxy` | passe par `PROXY_HOST` |
