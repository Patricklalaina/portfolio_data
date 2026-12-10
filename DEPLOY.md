# Déploiement : Render (site + API) + Neon + OpenRouter

```
Visiteur ──► https://patrick-ai-portfolio.onrender.com     (Render, site statique : portfolio + /admin/)
                 │  appels API (CORS)
                 ▼
             https://portfolio-api.onrender.com     (Render, API Express en Docker)
                 │                 │
                 ▼                 ▼
               Neon            OpenRouter
           (PostgreSQL)     (chat, openrouter/free)
```

Les deux services Render sont décrits dans `render.yaml` et se créent en une seule fois.
Dans ce guide, remplace `TON-USER` par ton identifiant GitHub.

---

## 1. Base de données : Neon

1. Sur **neon.tech**, clique **New Project** et choisis la région **AWS Europe Central 1 (Frankfurt)**, la même que Render.
2. Dans l'onglet **Connect**, **désactive « Connection pooling »**, puis copie la *connection string*. L'hôte ne doit pas contenir `-pooler`. Garde `?sslmode=require` à la fin :
   ```
   postgresql://neondb_owner:xxxx@ep-xxxx.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
   L'API tourne en continu sur Render et n'a pas besoin du pooler. La connexion directe évite aussi que des réglages de session (comme ceux d'un import `pg_dump`) se propagent aux autres connexions.
3. Les tables sont créées **automatiquement** au démarrage de l'API.

**Si tu as déjà du contenu dans une ancienne base**, recopie-le dans Neon :
```bash
pg_dump --no-owner --no-acl "ANCIENNE_DATABASE_URL" > backup.sql
psql "URL_NEON" < backup.sql
```
Sinon, tu rempliras tout depuis `/admin/` une fois le site en ligne.

---

## 2. Clé OpenRouter

Sur **openrouter.ai**, va dans **Keys**, clique **Create Key** et copie la clé `sk-or-v1-…`.
Le chat utilise `openrouter/free` : OpenRouter choisit un modèle gratuit à chaque question. C'est déjà réglé dans `render.yaml`.

---

## 3. Code sur GitHub

Crée un dépôt GitHub vide (public ou privé, Render accepte les deux), puis dans le dossier du projet :
```bash
git init && git add . && git commit -m "Deploy on Render"
git branch -M main
git remote add origin https://github.com/TON-USER/portfolio.git
git push -u origin main
```

---

## 4. Déployer sur Render

1. Sur **render.com**, clique **New**, puis **Blueprint**. Connecte GitHub et choisis le dépôt.
2. Render affiche les deux services (`portfolio-api` et `patrick-ai-portfolio`) et demande ces valeurs :

   | Service | Variable | Valeur |
   |---|---|---|
   | portfolio-api | `DATABASE_URL` | la connection string Neon |
   | portfolio-api | `ADMIN_USERNAME` | ton identifiant admin |
   | portfolio-api | `ADMIN_PASSWORD` | un mot de passe long et unique |
   | portfolio-api | `OPENROUTER_API_KEY` | ta clé OpenRouter |
   | portfolio-api | `CORS_ORIGIN` | `https://patrick-ai-portfolio.onrender.com` |
   | patrick-ai-portfolio | `VITE_API_URL` | `https://portfolio-api.onrender.com` |

   Les deux adresses `onrender.com` découlent des noms des services. `SESSION_SECRET` est généré tout seul.
3. Clique **Apply**. Le premier déploiement prend quelques minutes.
4. **Vérifie les adresses réelles**, affichées en haut de la page de chaque service. Si un nom était déjà pris, Render ajoute un suffixe (ex. `patrick-ai-portfolio-ab12.onrender.com`). Dans ce cas :
   - corrige `CORS_ORIGIN` dans **portfolio-api**, onglet **Environment** ;
   - corrige `VITE_API_URL` dans **patrick-ai-portfolio**, onglet **Environment**, puis lance **Manual Deploy**, puis **Deploy latest commit**. Cette adresse est intégrée au moment du build, donc il faut reconstruire le site.
5. Teste :
   - `https://portfolio-api.onrender.com/api/healthz` doit afficher `{"status":"ok"}` ;
   - `https://patrick-ai-portfolio.onrender.com` doit afficher le portfolio.

Ensuite, chaque `git push` sur `main` redéploie automatiquement : l'API seulement si le backend change, le site seulement si le frontend change.

> **Plan gratuit** : le site statique ne s'endort jamais. L'API, elle, s'endort après 15 minutes sans visite, et le premier appel suivant prend environ une minute (le site affiche ses données et le chat répond avec ce délai). Pour l'éviter, un moniteur gratuit (UptimeRobot, cron-job.org…) peut appeler `/api/healthz` toutes les 10 minutes.

---

## 5. Plus tard : ton domaine `.dev`

Quand tu auras `patrick-randriamanambola.dev` (par exemple via le GitHub Student Pack et Name.com) :

1. Dans **patrick-ai-portfolio**, va dans **Settings**, puis **Custom Domains**, et ajoute `patrick-randriamanambola.dev`. Render ajoute aussi `www` automatiquement.
2. Ajoute chez Name.com les enregistrements DNS que Render affiche : un pour le domaine racine et un `CNAME` pour `www`. Render émet ensuite le certificat HTTPS tout seul.
3. *(Optionnel)* Pour l'API, ajoute `api.patrick-randriamanambola.dev` dans **portfolio-api**, puis **Custom Domains**, avec le `CNAME` indiqué. Mets ensuite `VITE_API_URL` à `https://api.patrick-randriamanambola.dev` et redéploie le site.
4. Dans **portfolio-api**, mets à jour `CORS_ORIGIN` avec toutes les adresses du site :
   ```
   https://patrick-randriamanambola.dev,https://www.patrick-randriamanambola.dev,https://patrick-ai-portfolio.onrender.com
   ```

---

## 6. Vérifications finales

- Le portfolio s'affiche avec ton contenu.
- Le chat répond à « Qui est Patrick ? » et refuse une question hors sujet. Le modèle utilisé apparaît dans **Activity** sur openrouter.ai, avec un coût de 0 $.
- Le formulaire de contact fonctionne, et le message apparaît dans `/admin/`, rubrique Messages.
- `/admin/` : la connexion fonctionne, et recharger une page comme `/admin/messages` aussi.
- Le bouton CV et les images des projets fonctionnent.

| Symptôme | Cause probable |
|---|---|
| Erreur **CORS** dans la console du navigateur | `CORS_ORIGIN` ne correspond pas exactement à l'adresse du site (https, www, pas de `/` final). |
| Le site s'affiche mais sans données | `VITE_API_URL` est fausse (corrige-la puis redéploie le site), ou l'API est endormie : attends une minute. |
| Le build du site échoue avec « VITE_API_URL is not set » | La variable est vide dans **patrick-ai-portfolio**, onglet **Environment**. |
| Chat : « Chat is not configured » | `OPENROUTER_API_KEY` est absente de **portfolio-api**. |
| Chat : « assistant is unavailable » | Quota gratuit OpenRouter atteint : regarde les logs de **portfolio-api** et l'activité OpenRouter. |
| L'API ne démarre pas | `DATABASE_URL` est fausse : l'erreur de migration est dans les logs de **portfolio-api**. |
| `Migration failed: no schema has been selected to create in` | `search_path` vide sur Neon : utilise l'URL **sans** `-pooler`, puis dans le SQL Editor de Neon lance `ALTER ROLE neondb_owner RESET search_path;`. |

---

## Développement local

```bash
cp .env.example .env    # remplis au moins DATABASE_URL, SESSION_SECRET, ADMIN_*
./run.sh                # portfolio :5173, admin :5174, API :3000
```
