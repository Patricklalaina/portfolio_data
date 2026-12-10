# Déploiement : GitHub Pages + Render + Neon + OpenRouter

```
Visiteur ──► https://ton-domaine.dev        (GitHub Pages : portfolio + /admin/)
                 │  appels API (CORS)
                 ▼
             https://api.ton-domaine.dev    (Render : API Express, Docker)
                 │                 │
                 ▼                 ▼
               Neon            OpenRouter
           (PostgreSQL)     (chat, modèle gratuit)
```

Dans tout ce guide, remplace `ton-domaine.dev` par ton vrai domaine et `TON-USER` par ton identifiant GitHub.

---

## 0. Avant de commencer

- **Un domaine `.dev` acheté** chez un registrar (Cloudflare, Porkbun, Namecheap, Google/Squarespace…). Les `.dev` imposent le HTTPS, GitHub Pages et Render le fournissent automatiquement.
- **Un dépôt GitHub public** : GitHub Pages est gratuit pour les dépôts publics (un dépôt privé demande un compte payant). Aucun secret n'est dans le code : ils vivent tous dans Render.
- Pousse le code :
  ```bash
  git init && git add . && git commit -m "Deploy: GitHub Pages + Render + Neon + OpenRouter"
  git branch -M main
  git remote add origin https://github.com/TON-USER/portfolio.git
  git push -u origin main
  ```

---

## 1. Base de données : Neon

1. Crée un compte sur **neon.tech** → **New Project**.
   - Région : **AWS Europe Central 1 (Frankfurt)**, la même que le serveur Render, pour des requêtes rapides.
2. Onglet **Connect** → copie la *connection string*. Elle ressemble à :
   ```
   postgresql://neondb_owner:xxxx@ep-xxxx-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   Garde bien `?sslmode=require` à la fin.
3. Les tables sont créées **automatiquement** au démarrage de l'API (script `lib/db/migrate.mjs`), rien à faire à la main.

**Récupérer ton contenu existant** (si ton portfolio avait déjà une base avec tes textes, projets, images, CV) :
```bash
pg_dump --no-owner --no-acl "ANCIENNE_DATABASE_URL" > backup.sql
psql "URL_NEON" < backup.sql
```
Sinon, la base démarre vide : le site affiche le contenu par défaut et tu remplis tout depuis `/admin/` une fois déployé.

> Neon gratuit met la base en veille après quelques minutes sans requête. Le premier appel suivant prend une à deux secondes de plus, c'est normal. Le code gère les connexions coupées pendant la veille.

---

## 2. LLM : OpenRouter

1. Compte sur **openrouter.ai** → **Keys** → **Create Key**. Copie la clé (`sk-or-v1-…`).
2. Le chat utilise par défaut `openrouter/free` : OpenRouter choisit un modèle gratuit disponible à chaque requête.
   Pour fixer un modèle précis, mets `OPENROUTER_MODEL` (par ex. un modèle se terminant par `:free`) dans Render.
3. Les modèles gratuits ont des quotas journaliers limités. Si le chat répond « The assistant is unavailable… », regarde l'onglet **Activity** de ton compte OpenRouter.

---

## 3. API : Render

1. **render.com** → **New** → **Blueprint** → connecte GitHub et choisis le dépôt.
   Render lit `render.yaml` et crée le service `portfolio-api` (Docker, plan Free, Frankfurt).
2. Render demande les variables marquées `sync: false` :

   | Variable | Valeur |
   |---|---|
   | `DATABASE_URL` | la connection string Neon de l'étape 1 |
   | `ADMIN_USERNAME` | ton identifiant admin |
   | `ADMIN_PASSWORD` | un mot de passe long et unique |
   | `OPENROUTER_API_KEY` | la clé de l'étape 2 |
   | `CORS_ORIGIN` | `https://ton-domaine.dev,https://www.ton-domaine.dev` |

   `SESSION_SECRET` est généré automatiquement, `OPENROUTER_MODEL` vaut `openrouter/free`.
3. Lance le déploiement. Quand il est vert, teste :
   ```
   https://portfolio-api.onrender.com/api/healthz      → {"status":"ok"}
   ```
   (Render peut ajouter un suffixe au nom ; l'URL exacte est en haut de la page du service.)
4. **Domaine de l'API** (recommandé) : service → **Settings** → **Custom Domains** → ajoute `api.ton-domaine.dev`.
   Chez ton registrar, ajoute l'enregistrement DNS que Render affiche :
   ```
   api   CNAME   portfolio-api.onrender.com
   ```
   Render émet le certificat HTTPS tout seul. Tu peux aussi sauter cette étape et utiliser directement l'URL `onrender.com`.

> **Plan gratuit Render** : le service s'endort après 15 minutes sans visite, et le premier appel suivant prend environ une minute. Pour l'éviter, un moniteur gratuit (UptimeRobot, cron-job.org…) peut appeler `https://api.ton-domaine.dev/api/healthz` toutes les 10 minutes. Un seul service allumé en permanence reste dans les heures gratuites mensuelles de Render.

---

## 4. Frontend : GitHub Pages

1. Dépôt GitHub → **Settings** → **Pages** → **Source : GitHub Actions**.
2. **Settings** → **Secrets and variables** → **Actions** → onglet **Variables** → **New repository variable** :

   | Variable | Valeur |
   |---|---|
   | `VITE_API_URL` | `https://api.ton-domaine.dev` (ou l'URL `onrender.com`), **sans** `/` final |
   | `PAGES_DOMAIN` | `ton-domaine.dev` |

3. Onglet **Actions** → **Deploy frontend to GitHub Pages** → **Run workflow**.
   Ensuite, chaque `git push` qui touche au frontend redéploie tout seul.
4. **Domaine** : **Settings** → **Pages** → **Custom domain** → `ton-domaine.dev` → **Save**.
   Chez ton registrar, ajoute :
   ```
   @     A      185.199.108.153
   @     A      185.199.109.153
   @     A      185.199.110.153
   @     A      185.199.111.153
   @     AAAA   2606:50c0:8000::153
   @     AAAA   2606:50c0:8001::153
   @     AAAA   2606:50c0:8002::153
   @     AAAA   2606:50c0:8003::153
   www   CNAME  TON-USER.github.io.
   ```
   Si ton DNS est chez Cloudflare, mets ces enregistrements en **DNS only** (nuage gris), sinon GitHub ne peut pas émettre le certificat.
5. Attends que GitHub valide le DNS (de quelques minutes à quelques heures), puis coche **Enforce HTTPS**.
   Avec un `.dev`, le navigateur refuse le site tant que le certificat n'est pas prêt : c'est normal pendant cette attente.
6. Conseillé : **Settings du compte GitHub** → **Pages** → **Add a domain** pour vérifier `ton-domaine.dev`. Cela empêche quelqu'un d'autre de l'utiliser sur GitHub Pages.

---

## 5. Vérifications finales

- `https://ton-domaine.dev` s'affiche, avec tes sections remplies.
- Le chat répond à « Qui est Patrick ? » et refuse une question hors sujet.
- Le formulaire de contact envoie un message, visible dans `/admin/` → Messages.
- `https://ton-domaine.dev/admin/` → connexion avec `ADMIN_USERNAME` / `ADMIN_PASSWORD`. Recharger une page admin (ex. `/admin/messages`) fonctionne.
- Le bouton CV télécharge le fichier et les images des projets s'affichent.

**En cas de problème**

| Symptôme | Cause probable |
|---|---|
| Console navigateur : erreur **CORS** | `CORS_ORIGIN` dans Render ne correspond pas exactement à l'adresse du site (https, www ou non, pas de `/` final). |
| Le site s'affiche mais aucune donnée | `VITE_API_URL` mal réglée dans GitHub (relance le workflow après correction), ou API endormie : attends une minute. |
| Chat : « Chat is not configured » | `OPENROUTER_API_KEY` absente dans Render. |
| Chat : « assistant is unavailable » | Quota gratuit OpenRouter atteint ou modèle indisponible : regarde les logs Render et l'activité OpenRouter. |
| Déploiement Render en échec au démarrage | `DATABASE_URL` incorrecte : le script de migration s'arrête et l'erreur est dans les logs Render. |

---

## Développement local

```bash
cp .env.example .env    # remplis au moins DATABASE_URL, SESSION_SECRET, ADMIN_*
./run.sh                # portfolio :5173, admin :5174, API :3000
```
Les frontends appellent `http://localhost:3000` (réglé dans `docker-compose.yml`).
