# FitManager v2 — Suivi

## Terminé

- [x] **Sécurité** : `.env` dans `.gitignore`
- [x] **Tests** : Vitest + RTL, 92 tests (SetLogger, hooks, validators, weight-converter)
- [x] **ErrorBoundary** : global + scoped (CoachLayout, ClientLayout)
- [x] **Conversion d'unités** : kg/lbs (weight-converter, SetLogger, ActiveWorkout, migration)
- [x] **Types auto-générés** : CLI Supabase, script `db:gen-types`
- [x] **free-exercise-db** : 95 exercices body weight + 37 équipement, bilingue EN/FR
- [x] **Client Settings** : UnitSwitcher fonctionnel
- [x] **CRUD exercices coach** : créer/éditer/supprimer ses exercices custom
- [x] **SessionSummary** : poids dans l'unité préférée du client
- [x] **Coach Dashboard** : poids dans l'unité du coach
- [x] **Équipements** : 12 types (kettlebell, barre, élastique…), filtre UI, 37 exercices
- [x] **Images exercices** : animation flip-book depuis free-exercise-db (82 exercices mappés)
- [x] **Signalement exercices** : bouton report avec catégories (illustration, nom, description…)
- [x] **Vidéos** : schema DB prêt (video_url, thumbnail_url), composant lecteur, planning technique

## Migrations SQL exécutées

- [x] `00006_client_preferred_unit.sql`
- [x] `00007_coach_custom_exercises.sql`
- [x] `00008_equipment.sql`
- [x] `00009_exercise_videos.sql`
- [x] `00010_exercise_images.sql`
- [x] `00011_exercise_reports.sql`
- [x] `seed.sql` (95 exercices) + `seed_equipment_exercises.sql` (37 exercices)

## À faire

- [ ] **Exécuter migration** : `00012_exercise_images_extended.sql` (+22 mappings d'images)
- [ ] **Exécuter migration** : `00013_invitation_token_unique.sql` (unique partial index on invitation_token)
- [ ] **Vidéos exercices** : uploader des vidéos réelles (Supabase Storage ou CDN)
- [ ] **Images manquantes** : 50 exercices restants sans illustration (pas d'équivalent fidèle dans free-exercise-db — nécessiterait une source d'images dédiée)
- [ ] **Tests Phase 3** : couverture des nouveaux composants (ExerciseFormDialog, ReportDialog, EquipmentFilter)
