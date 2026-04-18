# Prochaines étapes recommandées

- [x] **Sécurité** : `.env` ajouté au `.gitignore` (jamais commité dans l'historique)
- [x] **Tests** : Vitest + React Testing Library installés, 44 tests (debounce, query-keys, validators, weight-converter)
- [x] **ErrorBoundary** : composant ErrorBoundary global + scoped (CoachLayout, ClientLayout)
- [x] **Conversion d'unités** : logique kg/lbs implémentée (weight-converter, SetLogger, ActiveWorkout, migration SQL)
- [x] **Types auto-générés** : CLI Supabase installé, script `db:gen-types`, fix ClientStatus + preferred_unit
- [x] **ExerciseDB analysé** : AGPL-3.0 incompatible usage commercial → recommandation free-exercise-db (Unlicense)

## Prochaines étapes

- [x] **Client Settings** : brancher le UnitSwitcher fonctionnel côté client (page Settings)
- [x] **Exécuter migration SQL** : `00006_client_preferred_unit.sql` sur Supabase
- [x] **free-exercise-db** : importer les exercices "body weight", traduire en FR, injecter en seed
- [x] **CRUD exercices coach** : permettre aux coachs de créer leurs propres exercices
- [x] **Tests Phase 2+** : couvrir SetLogger, hooks complexes (use-session-exercises, use-performance-logs) — 92 tests
- [x] **SessionSummary** : afficher les poids dans l'unité préférée du client
- [x] **Coach Dashboard** : afficher les poids des clients dans l'unité du coach
- [x] **Équipements & exercices associés** : ajouter les équipements (kettlebell, barre de traction, élastique…) et les exercices correspondants
- [x] **Vidéos exercices** : migration DB, composant vidéo, planning technique (voir task/video-feature-plan.md)

## Migrations SQL à exécuter sur Supabase

- [ ] `00007_coach_custom_exercises.sql` — coach_id + RLS pour CRUD exercices
- [ ] `00008_equipment.sql` — colonne equipment + mise à jour exercices barre de traction
- [ ] `00009_exercise_videos.sql` — colonnes video_url + thumbnail_url
- [ ] `seed_equipment_exercises.sql` — 37 exercices kettlebell, barre, élastique
