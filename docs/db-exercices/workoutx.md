# WorkoutX

- **Site** : https://workoutxapp.com — API d'exercices avec GIF animés, en
  **accès direct (sans RapidAPI)**.

> ⚠️ **Fiabilité des infos limitée** : le site était **injoignable** lors de la
> recherche (erreur TLS, VPS Hostinger unique). Les éléments ci-dessous viennent
> de **snippets de recherche + 2 articles tiers**, pas d'une lecture directe de
> la doc/des CGU. Plusieurs points décisifs n'ont **pas pu être vérifiés**.

## Chiffres clés

| | | Vérifié ? |
|---|---|---|
| Exercices | ~1 300–1 400 | ✅ (cohérent) |
| Médias | **GIF animés** (`gifUrl`, 1 par exercice) | ✅ |
| Résolution GIF | inconnue (tier HD évoqué) | ❌ |
| Poids de corps | présent, count inconnu | ⚠️ |
| Langues | probablement anglais uniquement | ❌ |

## Accès & tarifs

- **API REST directe**, **sans RapidAPI** (argument central vs ExerciseDB).
- **Auth par clé API**, inscription self-service, **sans carte bancaire**.
- ~11 endpoints, doc OpenAPI/Swagger, dont `/v1/exercises/:id/alternatives`
  (substitutions par équipement).

| Tier | Prix | Quota |
|---|---|---|
| Free | 0 $ | 500 req/mois (30/min) |
| — | 9,99 $/mois | 3 000 req |
| — | 15,99 $/mois | 10 000 req |
| — | 24,99 $/mois | 35 000 req |

## Licence & droits de stockage — ❓ NON VÉRIFIÉ (point critique)

**Aucun texte de licence/CGU lisible trouvé** sur le droit de stocker exercices
et GIF en base/CDN, ni sur le caractère hot-link ou téléchargeable des médias.
**C'est l'inconnue décisive pour l'offline PWA.** Les GIF étant servis depuis leur
propre VPS, un modèle hot-link-only est plausible (et serait un problème offline
+ un risque de fiabilité). → **À confirmer par écrit auprès de l'éditeur avant
tout engagement.**

## Avantages (au regard du but)

- ✅ **GIF animés** = média dynamique (bon pour la démonstration et le partage).
- ✅ **API directe sans RapidAPI**, clé gratuite sans CB → faible friction
  d'essai.
- ✅ **Free tier exploitable** (500 req/mois, vs 10/jour chez ExerciseDB).
- ✅ Fonction « alternatives par équipement » potentiellement utile.

## Inconvénients (au regard du but)

- ❓ **Droit de stockage des médias non vérifié** → **offline PWA en suspens**
  (bloquant tant que non confirmé).
- ❌ **Risque de pérennité élevé** : service **récent, solo, VPS unique**, sans
  SLA ni support identifié, site injoignable pendant le test → bus-factor réel
  pour une app de production.
- ❌ **Français probablement absent** (à confirmer).
- ⚠️ Beaucoup d'infos non vérifiables (résolution média, licence commerciale,
  couverture poids de corps).

## Verdict pour FitManager

**À écarter en l'état, faute de garanties.** Le concept (GIF animés + API directe
+ free tier généreux) est séduisant, mais les **trois questions décisives**
— stockage offline, licence commerciale, pérennité — restent **sans réponse
fiable**. Pour de l'animé auto-hébergeable, **ExerciseDB (dataset acheté)** offre
les mêmes bénéfices avec des droits explicites et un produit plus établi. Ne
reconsidérer WorkoutX qu'après confirmation écrite des droits de stockage et une
évaluation du risque fournisseur.

## Sources

- [WorkoutX — accueil](https://workoutxapp.com/) *(injoignable au test)*
- [WorkoutX vs ExerciseDB vs wger](https://workoutxapp.com/blog/workoutx-vs-exercisedb.html)
- [DEV.to — « I Built a Free ExerciseDB Alternative » (auteur apparent)](https://dev.to/furkanuruk/i-built-a-free-exercisedb-alternative-1300-exercises-with-gif-animations-5868)
