# Free Exercise DB (yuhonas/free-exercise-db)

- **Repo** : https://github.com/yuhonas/free-exercise-db
- **Type d'accès** : **JSON statique + images sur GitHub**, sans clé, sans API.
- **Statut dans le projet** : ⭐ **DÉJÀ INTÉGRÉE** — l'app référence les images
  via `exercise_db_id` (migration `00010_exercise_images.sql`).

> Chiffres calculés directement sur `dist/exercises.json` le 2026-06-14.

## Chiffres clés

| | |
|---|---|
| Exercices | **873** (tous les 11 champs présents partout) |
| Poids de corps | **111** (`equipment: "body only"`) |
| Images | **2 par exercice** (début/fin), 1 746 au total |
| Format image | JPEG **750×500**, ~30–40 Ko, **statiques** (photos d'un modèle) |
| Poids total images | ≈ **50–70 Mo** (embarquable pour l'offline) |
| Langues | **Anglais uniquement** |
| Maintenance | Actif (dernier push 2026-05-24, 1 466 ★, 5 issues ouvertes) |

## Accès & tarifs

- **JSON statique** : `raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json`
  (~1 Mo). Images : `…/exercises/<id>/0.jpg` et `/1.jpg`.
- **Aucune clé, aucun rate limit** (hors fair-use GitHub).
- **Tout téléchargeable en une fois** et hébergeable en permanence (git clone).
- **Coût : 0 €.**

## Licence & droits de stockage — ✅ idéal pour l'offline

- **The Unlicense → domaine public.** Vous pouvez **copier, modifier, traduire,
  vendre, distribuer**, pour tout usage commercial, **sans attribution**.
- Donc : stocker tout en local (base + Cache API du service worker), transformer,
  traduire en français, et livrer commercialement — **sans aucune condition**.
- ⚠️ **Une réserve** : [l'issue #2](https://github.com/yuhonas/free-exercise-db/issues/2)
  demande la provenance exacte des **photos** (royalty-free ?) et est restée sans
  réponse du mainteneur. Le texte (données) est sans ambiguïté public ; la
  provenance des images mérite une diligence si l'enjeu commercial est élevé.
  (À noter : l'app utilise déjà ces images — risque déjà accepté de fait.)

## Champs par exercice

`id`, `name`, `force` (null sur 29), `level` (beginner/intermediate/expert),
`mechanic` (null sur 87), `equipment` (null sur 77), `primaryMuscles`,
`secondaryMuscles`, `instructions[]` (EN), `category`, `images[2]`.

## Avantages (au regard du but)

- ✅ **Domaine public** : zéro friction licence, **stockage offline sans
  condition**, traduction FR autorisée.
- ✅ **Zéro coût, zéro clé, zéro rate limit** — JSON statique imbattable en
  simplicité.
- ✅ **Déjà intégrée** dans FitManager → coût d'adoption marginal.
- ✅ Données propres, schéma stable, projet maintenu et testé (CI, schema, e2e).
- ✅ Images embarquables (~50–70 Mo) → **parfait pour la PWA offline**.

## Inconvénients (au regard du but)

- ❌ **Images statiques** (2 photos), pas d'animation ni de vidéo → moins
  dynamique qu'un GIF/vidéo pour démontrer un mouvement.
- ❌ **Anglais uniquement** : ~873 noms + instructions à traduire en français.
- ⚠️ **Couverture poids de corps modeste** : 111 `body only` (+ 20 `bands`), et
  77 exercices à `equipment: null` à reclasser.
- ⚠️ **Provenance des photos non documentée** (issue #2).

## Verdict pour FitManager

**Le socle par défaut, et le plus sûr.** Domaine public + déjà intégrée + offline
sans condition = friction quasi nulle. Ses seules faiblesses (média statique,
anglais) sont communes à presque toutes les options gratuites. **Recommandée
comme base**, éventuellement enrichie par une source animée (ExerciseDB) pour les
exercices phares, et complétée par une passe de traduction FR (one-shot LLM,
autorisée par la licence).

## Sources

- [GitHub yuhonas/free-exercise-db](https://github.com/yuhonas/free-exercise-db)
- [Dataset live (873 enregistrements)](https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json)
- [Issue #2 — provenance des images](https://github.com/yuhonas/free-exercise-db/issues/2)
