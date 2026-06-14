# ExerciseDB

⚠️ **Deux produits distincts portent ce nom** — à ne pas confondre :

1. **ExerciseDB API** (`exercisedb.dev`, via RapidAPI) — API hébergée,
   désormais annoncée à **11 000+ exercices**.
2. **ExerciseDB.io / ExerciseDB Pro** (`exercisedb.io`, Gumroad) — **dataset
   téléchargeable et auto-hébergeable** (~1 394–1 500 exercices). **C'est cette
   version qui compte pour FitManager** (offline).

## Chiffres clés

| | API hébergée | Dataset acheté |
|---|---|---|
| Exercices | 11 000+ (inclut variantes H/F) | ~1 394 (mouvements distincts) |
| Médias | GIF + MP4 + PNG | **Fichiers GIF réels** (180p→1080p selon tier) |
| GIF animés | ✅ | ✅ |
| Poids de corps | catégorie `body weight` (filtrable) | idem |
| Langues | Anglais (multilingue annoncé sur la v2, absent du dataset classique) | **Anglais uniquement** |

## Accès & tarifs

- **API hébergée** : via RapidAPI **et** API directe (`exercisedb.dev`).
  - Free tier **~10 requêtes/jour** — inutilisable en prod.
  - Tiers payants ~**10–50 $/mois**.
  - Historique : les URLs de GIF du tier classique étaient **instables /
    expirantes** hors authentification RapidAPI (problème largement rapporté).
- **Dataset acheté** : **achat unique, licence perpétuelle** (Gumroad /
  exercisedb.io), 3 tiers par résolution. Fourchette publique observée
  **~100–300 $ one-shot** (à confirmer, pages en JS).

## Licence & droits de stockage

- **Dataset acheté — ✅ le bon chemin pour l'offline** : la licence autorise
  explicitement à *héberger le JSON et les GIF soi-même, les stocker en base,
  les servir depuis son propre CDN, ou les embarquer dans l'app*. Usage
  commercial inclus.
  - **Restriction** : interdit de **revendre/redistribuer le dataset brut** en
    tant que librairie autonome (sans objet pour une app de coaching).
- **API hébergée — ❌** : orientée streaming, URLs CDN non garanties permanentes
  → inadaptée à l'offline.
- ⚠️ Le **code serveur** sur GitHub est en **AGPL-3.0** (copyleft réseau fort) :
  ne pas forker leur serveur dans l'app. La *donnée* relève de la licence
  d'achat, pas de l'AGPL.

## Avantages (au regard du but)

- ✅ **GIF animés** = média dynamique idéal (parfait aussi pour partage WhatsApp).
- ✅ **Dataset auto-hébergeable** → **compatible offline PWA** (achat unique,
  stockage permanent autorisé).
- ✅ Coût **one-shot** (pas d'abonnement) pour la version dataset.
- ✅ Équipement taggé, dont `body weight` filtrable → couverture poids de corps
  exploitable (quelques centaines d'exercices estimés sur le set classique).
- ✅ Métadonnées riches (v2/dataset : difficulté, catégorie, variations,
  substitutions/progressions…).

## Inconvénients (au regard du but)

- ❌ **Anglais uniquement** dans le dataset → français à traduire intégralement.
- ❌ **API hébergée inutilisable** (free 10 req/jour, URLs expirantes) : il
  *faut* passer par l'achat du dataset pour un usage sérieux.
- ⚠️ **Prix exact à confirmer** (pages JS renvoyant 403/vides aux fetchs).
- ⚠️ **Count poids de corps non publié** : à vérifier via le filtre équipement
  avant achat.
- ⚠️ Comptage « 11 000 » gonflé par les variantes H/F : mouvements distincts
  bien moins nombreux.

## Verdict pour FitManager

**Meilleure option si le média animé est prioritaire.** Le **dataset acheté**
(et non l'API hébergée) coche la case décisive — stockage offline autorisé — avec
des GIF animés et un coût one-shot maîtrisé. Restent deux réserves : le
**français à produire** (comme partout sauf wger) et le **prix/couverture
poids-de-corps à confirmer** avant achat. À comparer directement à Free Exercise
DB : ExerciseDB = animé mais payant + anglais ; Free Exercise DB = statique mais
gratuit + déjà intégré.

## Sources

- [exercisedb.io — FAQ (licence, stockage, champs, 1 394 entrées)](https://exercisedb.io/faq)
- [exercisedb.dev — API hébergée](https://exercisedb.dev/)
- [GitHub ExerciseDB/exercisedb-api (README, LICENSE AGPL-3.0)](https://github.com/exercisedb/exercisedb-api)
- [exercisedbpro.com — dataset HD](https://exercisedbpro.com/)
- [Gumroad — dataset 1500+](https://exercisedb.gumroad.com/l/exercisedb)
