# MuscleWiki API

- **Site / doc** : https://api.musclewiki.com/documentation
- **Type d'accès** : API REST authentifiée (`X-API-Key`), payante.
- **Conditions** : https://musclewiki.com/api-terms
- **Statut dans le projet** : POC réalisé sur la branche `feature/musclewiki-poc`
  (voir `src/poc/musclewiki/`). Verdict de faisabilité ci-dessous.

## Chiffres clés

| | |
|---|---|
| Exercices | 1 900+ |
| Vidéos | 7 500+ (homme/femme, vues face + côté) |
| Groupes musculaires | 45 (granulaires) |
| Médias | **Vidéos** (MP4 streamées) + body maps anatomiques |
| Poids de corps | Catégorie `body_only` présente (count exact non publié) |
| Langues | **Anglais uniquement** |

## Accès & tarifs

| Tier | Prix | Quota/mois | Accès |
|---|---|---|---|
| BASIC | Gratuit | 500 | **Playground web uniquement** — pas de clé directe |
| TESTING | 10 $/mois | 1 000 | Clé directe, exercices + vidéos |
| PRO | 29 $/mois | 20 000 | Production, exercices + vidéos |
| ULTRA | 79 $/mois | 100 000 | + routines, workouts, body maps |
| MEGA | 199 $/mois | 300 000 | Tout + support prioritaire |

> ⚠️ **Testé le 2026-06-14 avec une clé gratuite** : `/health` répond (200) mais
> `/exercises`, `/muscles`, `/categories` renvoient **403** avec le message
> *« BASIC tier is restricted to playground access only »*. Impossible de tester
> l'API depuis le code sans au moins le tier TESTING (10 $).

## Licence & droits de stockage — ❌ le point bloquant

Les CGU **interdisent le stockage permanent / la mise en cache longue durée des
médias**, ainsi que le téléchargement et la redistribution. Les médias **doivent
être streamés** depuis leurs endpoints authentifiés. Seuls `/categories`,
`/muscles`, `/filters` sont cachables. MuscleWiki se réserve aussi le droit de
**retirer un exercice à tout moment** (clause IP).

## Avantages (au regard du but)

- ✅ **Vidéos de haute qualité** multi-angles (face + côté) homme/femme — le
  média le plus pédagogique pour démontrer un mouvement.
- ✅ Catalogue large (1 900+) et métadonnées riches (`force`, `mechanic`,
  `grips`, `steps`).
- ✅ Usage commercial inclus dans les tiers payants.

## Inconvénients (au regard du but)

- ❌ **Incompatible avec l'offline PWA** : interdiction de stocker les médias →
  conflit frontal avec une feature centrale de l'app.
- ❌ **Anglais uniquement** : zéro français, ni noms ni instructions → casse le
  bilingue (à traduire systématiquement).
- ❌ **Clé API impossible côté client** (les vars `VITE_*` sont publiques) →
  impose un **proxy serveur** (Supabase Edge Function) à construire.
- ❌ **Coût récurrent + quota** : chaque vue de vidéo = appel décompté. Une
  séance consomme plusieurs appels → tier PRO/ULTRA nécessaire en prod.
- ❌ **Dépendance fragile** : un exercice retiré côté MuscleWiki casse les
  programmes clients qui le référencent (`session_exercises` en `RESTRICT`).
- ⚠️ **Mapping lossy** (voir POC) : 45 muscles → 7 groupes FitManager,
  équipements partiellement chevauchants.

## Verdict du POC (mapping MuscleWiki → FitManager)

Le POC (`src/poc/musclewiki/mapper.ts`) a chiffré la friction de mapping :

- 🔵 difficulté `novice → beginner` : trivial.
- 🔴 équipement : `cable`, `machine`, `smith` **sans équivalent** dans l'enum
  FitManager (et inversement `rings`/`trx`/`parallettes` absents de MuscleWiki).
- 🟠 muscles : effondrement 45 → 7 groupes (perte d'information).
- 🟠 français : à générer intégralement.

## Verdict pour FitManager

**Inadapté en l'état.** Les deux atouts (vidéos, catalogue) ne compensent pas les
deux bloquants structurels : **interdiction de stockage** (incompatible offline)
et **absence de français**. S'ajoutent un coût récurrent, un proxy à construire
et une dépendance fragile. À ne reconsidérer que si l'offline et le français
devenaient secondaires — ce qui n'est pas le but actuel de l'app.

## Sources

- [Documentation API](https://api.musclewiki.com/documentation)
- [Conditions d'utilisation API](https://musclewiki.com/api-terms)
- Test direct de la clé (2026-06-14) — voir `src/poc/musclewiki/`
