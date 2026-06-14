# Comparatif des bases d'exercices — synthèse

Synthèse des 5 fiches, **au regard du but de FitManager** (poids de corps en
priorité + quelques équipements, bilingue FR/EN, **PWA offline**, coach/client,
budget indépendant). Détails et sources dans chaque fiche dédiée.

## Tableau comparatif

| Critère | [MuscleWiki](./musclewiki.md) | [ExerciseDB](./exercisedb.md) (dataset) | [wger](./wger.md) | [Free Exercise DB](./free-exercise-db.md) | [WorkoutX](./workoutx.md) |
|---|---|---|---|---|---|
| **Exercices** | 1 900+ | ~1 394 | 852 | 873 | ~1 300 |
| **Poids de corps** | présent (n.c.) | `body weight` (centaines est.) | **231** | 111 (+20 bands) | présent (n.c.) |
| **Média** | Vidéos multi-angles | **GIF animés** | Images statiques (rares) | 2 images statiques | **GIF animés** |
| **Qualité média** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐ (souvent absent) | ⭐⭐⭐ | ⭐⭐⭐ |
| **Stockage offline** | ❌ interdit | ✅ (dataset) | ✅ (attribution) | ✅ **sans condition** | ❓ non vérifié |
| **Licence** | Propriétaire | Propriétaire (achat) | CC-BY-SA | **Domaine public** | Propriétaire |
| **Français** | ❌ | ❌ | ⚠️ ~8 % natif | ❌ | ❌ |
| **Coût** | 10→199 $/mois | **~100–300 $ one-shot** | **Gratuit** | **Gratuit** | 0→25 $/mois |
| **Friction** | Proxy + clé + quota | Achat puis self-host | API ouverte / Docker | **Nulle (JSON)** | Clé directe |
| **Pérennité** | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ (open source) | ⭐⭐⭐⭐ | ⭐ (solo, VPS unique) |
| **Déjà intégré ?** | Non (POC) | Non | Non | ✅ **Oui** | Non |

## Score par critère décisif (du but de l'app)

Le critère n°1 (**stockage offline**) est éliminatoire : il disqualifie MuscleWiki
et met WorkoutX en suspens. Restent **3 candidats viables** : ExerciseDB (dataset),
wger, Free Exercise DB.

| | Offline | Licence | Poids de corps | Média | Français | Coût | **Bilan** |
|---|:---:|:---:|:---:|:---:|:---:|:---:|---|
| **Free Exercise DB** | ✅✅ | ✅✅ | 🟡 | 🟡 | ❌ | ✅✅ | **Socle par défaut** |
| **wger** | ✅ | 🟡 | ✅ | ❌ | 🟡 | ✅✅ | **Métadonnées + FR** |
| **ExerciseDB (dataset)** | ✅ | 🟡 | 🟡 | ✅✅ | ❌ | 🟡 | **Si média animé prioritaire** |
| MuscleWiki | ❌ | ❌ | 🟡 | ✅✅ | ❌ | ❌ | Disqualifié (offline) |
| WorkoutX | ❓ | ❓ | 🟡 | ✅ | ❌ | ✅ | En suspens (non vérifié) |

## Les arbitrages clés

1. **Animé vs statique** — La seule vraie raison de payer, c'est le **média animé**
   (GIF/vidéo) pour mieux démontrer le mouvement. Si l'image statique suffit,
   tout l'argent et la friction des options payantes disparaissent.
2. **Stockage offline** — Sépare nettement le terrain : MuscleWiki/WorkoutX
   (streaming, problématiques) vs free-exercise-db/wger/ExerciseDB-dataset
   (stockables). Pour une **PWA offline**, c'est non négociable.
3. **Français** — **Aucune source ne le résout vraiment** (wger ~8 %). Le FR sera
   **produit côté FitManager** (traduction one-shot via LLM) quelle que soit
   l'option → ce critère ne départage donc presque pas, sauf petit bonus wger.

## Recommandation

**Approche hybride, par couches, sans tout miser sur une seule source :**

1. **Socle = Free Exercise DB** *(déjà intégré, domaine public, offline sans
   condition, gratuit).* Reste la base du catalogue et des images.
2. **Français = passe de traduction maison** (LLM one-shot sur les
   noms + instructions), autorisée par la licence domaine public. Optionnellement
   récupérer les ~70 descriptions FR natives de **wger** pour les exercices
   couverts.
3. **Enrichissement média animé (optionnel, si besoin avéré)** = **dataset
   ExerciseDB** acheté (~100–300 $ one-shot) pour les exercices phares, GIF
   stockés en local → compatible offline. **À ne déclencher que si l'image
   statique se révèle insuffisante.**
4. **À écarter** : MuscleWiki (offline impossible, FR absent, coût récurrent) et
   WorkoutX (droits + pérennité non garantis) — sauf changement du but de l'app.

### En une phrase

> Garder **Free Exercise DB** comme socle libre et offline, **produire le français
> soi-même**, et n'acheter le **dataset ExerciseDB** que si le besoin de média
> animé se confirme. Ne pas dépendre d'une API en streaming (MuscleWiki/WorkoutX),
> incompatible avec l'offline qui est au cœur de l'app.

## Prochaines étapes suggérées

- [ ] Décider : image statique suffisante, ou média animé requis ?
- [ ] Si animé : confirmer le prix exact + la couverture poids de corps du dataset
      ExerciseDB avant achat.
- [ ] Cadrer la passe de traduction FR (volume ~873 exercices, coût LLM).
- [ ] Évaluer la récupération des descriptions FR natives de wger (+ attribution).
