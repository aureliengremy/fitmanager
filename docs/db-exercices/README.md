# Bases de données d'exercices — analyse comparative

Évaluation des sources de données d'exercices (catalogue + médias de démonstration)
candidates pour FitManager v2. Chaque option fait l'objet d'une fiche dédiée ;
le verdict global est dans [comparatif.md](./comparatif.md).

## Le but de l'application (grille de lecture)

Toute l'analyse est faite **au regard du but de FitManager**, pas dans l'absolu :

- **Poids de corps en priorité.** L'usage principal est l'entraînement au poids
  du corps ; certains équipements (haltères, kettlebell, élastiques, barre de
  traction, anneaux…) peuvent être pris en compte, mais ne sont pas le cœur.
- **Bilingue FR/EN.** L'app stocke `name_fr` / `name_en` /
  `description_fr` / `description_en`. Le français n'est pas une option.
- **PWA offline.** L'app met en cache la prochaine séance (médias inclus) pour
  un usage hors-ligne en salle. → **Le droit de stocker les médias localement
  est un critère décisif**, pas un détail.
- **Coach / client.** Le coach construit des programmes, le client les exécute.
- **Existant.** Stack React 19 + Vite + Supabase. ~132 exercices maison +
  images issues de **free-exercise-db** (`exercise_db_id`, migration `00010`) +
  colonne `video_url`. Une des options évaluées est donc **déjà en place**.
- **Budget indépendant.** Un abonnement à 10/29/79 $/mois ou un achat one-shot
  se justifie, mais doit être proportionné.

## Critères d'évaluation (par ordre d'importance pour ce projet)

1. **Droit de stockage permanent des médias** (condition de l'offline PWA).
2. **Licence** : usage commercial + permissivité (attribution ? share-alike ?).
3. **Couverture poids de corps** (nombre d'exercices sans matériel).
4. **Type de média** : animé (GIF/vidéo) vs image statique.
5. **Support du français.**
6. **Friction d'intégration** (clé RapidAPI, auto-hébergement, proxy serveur…).
7. **Coût.**
8. **Pérennité / fiabilité** du fournisseur.

## Les fiches

| Fiche | Accès | Média | Licence | Stockage offline |
|---|---|---|---|---|
| [MuscleWiki](./musclewiki.md) | API (clé, payant) | Vidéos | Propriétaire | ❌ interdit |
| [ExerciseDB](./exercisedb.md) | API ou dataset acheté | GIF animés | Propriétaire | ✅ via dataset acheté |
| [wger](./wger.md) | API ouverte / auto-hébergé | Images (rares) | CC-BY-SA | ✅ (avec attribution) |
| [Free Exercise DB](./free-exercise-db.md) | JSON statique GitHub | Images statiques | Domaine public | ✅ sans condition |
| [WorkoutX](./workoutx.md) | API directe (clé) | GIF animés | Propriétaire | ❓ non vérifié |

> Données collectées le 2026-06-14. Les chiffres marqués « live » proviennent
> d'une interrogation directe des API. À revérifier avant toute décision
> d'achat (les tarifs évoluent).
