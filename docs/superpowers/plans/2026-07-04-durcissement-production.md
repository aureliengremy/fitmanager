# Durcissement production FitManager v2 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corriger les failles prioritaires révélées par l'audit du 2026-07-04 (CI absente, expiration d'invitation non appliquée côté serveur, bundle surdimensionné, erreurs silencieuses) sans changer le comportement fonctionnel de l'app.

**Architecture:** Chaque tâche est indépendante et livrable seule. On touche : l'infra CI (`.github/`), une migration SQL additive (`00013`), trois hooks (`use-invitation`, `use-programs`), un module de constantes partagées, la page `ActiveWorkout`, et `vite.config.ts` (chunks + PWA). Aucune modification de schéma destructive, aucune nouvelle dépendance.

**Tech Stack:** React 19 + TypeScript 5.9 strict + Vite 7 + Vitest 4 + Supabase (PostgREST + RLS) + vite-plugin-pwa (Workbox) + sonner (toasts) + i18next.

## Global Constraints

- TypeScript strict : le build est `tsc -b && vite build` — toute erreur de type casse le build.
- Toute chaîne visible par l'utilisateur passe par i18next (`t('...')`), clés à ajouter dans `src/locales/fr/common.json` **et** `src/locales/en/common.json`.
- Migrations SQL : fichiers numérotés `supabase/migrations/00013_*.sql`, additifs uniquement (pas de DROP de colonnes existantes).
- Vérification après chaque tâche : `npm run lint && npm run build && npx vitest run` doivent passer (103 tests existants + les nouveaux).
- Travailler sur la branche `feature/production-hardening` créée depuis `main` (ou depuis `feature/musclewiki-poc` si non fusionnée — vérifier avec l'utilisateur au démarrage).
- Commits fréquents : un commit par tâche minimum, préfixes `feat:`/`fix:`/`chore:`/`perf:`.
- Répertoire de travail : `/Users/aureliengremy/Documents/CODE/fitmanager-v2-app`.

---

### Task 1: CI GitHub Actions + version Node épinglée

**Files:**
- Create: `.github/workflows/ci.yml`
- Create: `.nvmrc`

**Interfaces:**
- Consumes: scripts npm existants (`lint`, `build`, `test` via vitest).
- Produces: un workflow `CI` que GitHub exécute sur chaque push/PR — les tâches suivantes s'appuient dessus pour la non-régression.

- [ ] **Step 1: Créer `.nvmrc`**

```
22
```

- [ ] **Step 2: Créer `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Typecheck + build
        run: npm run build

      - name: Tests
        run: npx vitest run
```

- [ ] **Step 3: Vérifier localement que les trois commandes passent**

Run: `npm run lint && npm run build && npx vitest run`
Expected: lint 0 erreur, build OK, `Tests  103 passed` (ou plus).

- [ ] **Step 4: Commit**

```bash
git add .github/workflows/ci.yml .nvmrc
git commit -m "chore: add GitHub Actions CI (lint + typecheck + build + tests)"
```

- [ ] **Step 5: Push et vérifier l'exécution du workflow**

Run: `git push -u origin HEAD` puis vérifier sur GitHub (onglet Actions) que le run `CI` passe au vert. Si `gh` n'est pas installé sur la machine, demander à l'utilisateur de vérifier dans le navigateur.

---

### Task 2: Contrainte d'unicité sur le token d'invitation

**Files:**
- Create: `supabase/migrations/00013_invitation_token_unique.sql`
- Modify: `supabase/all_migrations.sql` (ajouter le contenu de la 00013 à la fin, même convention que les migrations précédentes)

**Interfaces:**
- Consumes: table `clients` (colonne `invitation_token` créée dans `00003_clients_performance.sql`).
- Produces: index unique `idx_clients_invitation_token_unique` — garantit qu'un token ne peut jamais désigner deux clients (prérequis de la Task 3).

- [ ] **Step 1: Écrire la migration**

```sql
-- Migration: 00013_invitation_token_unique
-- Description: Enforce uniqueness of invitation tokens at the database level.
-- A partial unique index: NULL tokens (already-accepted invitations) are exempt.

CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_invitation_token_unique
  ON clients(invitation_token)
  WHERE invitation_token IS NOT NULL;
```

- [ ] **Step 2: Reporter la migration dans le bundle**

Ajouter le même bloc SQL à la fin de `supabase/all_migrations.sql`, précédé du même en-tête de section que les migrations précédentes du fichier (respecter le format existant du fichier).

- [ ] **Step 3: Vérifier la syntaxe SQL**

Run: `npx supabase db lint 2>/dev/null || echo "supabase CLI non configuré localement — vérification visuelle du SQL"`
Expected: pas d'erreur de syntaxe signalée (ou fallback visuel si le CLI n'est pas initialisé — c'est le cas connu de ce repo).

- [ ] **Step 4: Commit**

```bash
git add supabase/migrations/00013_invitation_token_unique.sql supabase/all_migrations.sql
git commit -m "fix(db): unique partial index on clients.invitation_token"
```

**Note post-exécution :** la migration doit être exécutée sur l'instance Supabase (dashboard SQL editor ou CLI) — l'ajouter à la liste des migrations en attente dans `task/task-list.md` si ce fichier suit ce genre d'action.

---

### Task 3: Expiration d'invitation appliquée côté serveur

**Files:**
- Modify: `src/hooks/use-invitation.ts:93-116` (mutation `useAcceptInvitation`)
- Test: `src/__tests__/hooks/use-invitation.test.ts` (nouveau)

**Interfaces:**
- Consumes: `supabase` client (`src/lib/supabase.ts`), type `AcceptInvitationInput` (`src/lib/validators/invitation.ts`).
- Produces: `useAcceptInvitation` jette `new Error('INVITATION_EXPIRED')` quand l'UPDATE ne matche aucune ligne (token expiré/invalide). La page `src/pages/auth/Invite.tsx` consomme déjà les erreurs de cette mutation par message — vérifier qu'elle affiche un message générique pour ce nouveau code (voir Step 5).

Contexte : aujourd'hui l'expiration n'est vérifiée **que** côté client (`isExpired` dans `useInvitation`). Un token expiré passé directement à la mutation est accepté. Le correctif fait porter la condition d'expiration par la clause WHERE de l'UPDATE : si le token est expiré, 0 ligne modifiée → erreur.

- [ ] **Step 1: Écrire le test qui échoue**

```typescript
// src/__tests__/hooks/use-invitation.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted: vi.mock factories are hoisted above const declarations,
// so shared mock state must be created via vi.hoisted to avoid a TDZ error.
const { state, chain, signOut } = vi.hoisted(() => {
  const state: { result: { data: unknown; error: unknown } } = {
    result: { data: [], error: null },
  };
  const chain = {
    update: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    gt: vi.fn(() => chain),
    // arrow evaluates state.result at call time, so tests can swap it
    select: vi.fn(() => Promise.resolve(state.result)),
  };
  const signOut = vi.fn();
  return { state, chain, signOut };
});

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => chain),
    auth: {
      signUp: vi.fn(() =>
        Promise.resolve({ data: { user: { id: 'user-1' } }, error: null })
      ),
      signOut: (...args: unknown[]) => signOut(...args),
    },
  },
}));

import { acceptInvitation } from '@/hooks/use-invitation';

const input = {
  token: 'tok-123',
  clientId: 'client-1',
  email: 'client@example.com',
  data: { name: 'Client Test', password: 'Password1!', confirmPassword: 'Password1!' },
};

describe('acceptInvitation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.result = { data: [], error: null };
  });

  it('throws INVITATION_EXPIRED and signs out when no row is updated', async () => {
    state.result = { data: [], error: null }; // WHERE matched nothing
    await expect(acceptInvitation(input)).rejects.toThrow('INVITATION_EXPIRED');
    expect(signOut).toHaveBeenCalled();
  });

  it('filters the update on expiry with gt(invitation_expires_at)', async () => {
    state.result = { data: [{ id: 'client-1' }], error: null };
    await acceptInvitation(input);
    expect(chain.gt).toHaveBeenCalledWith(
      'invitation_expires_at',
      expect.any(String)
    );
  });

  it('resolves when exactly one row is updated', async () => {
    state.result = { data: [{ id: 'client-1' }], error: null };
    await expect(acceptInvitation(input)).resolves.toBeTruthy();
  });
});
```

- [ ] **Step 2: Lancer le test — il doit échouer**

Run: `npx vitest run src/__tests__/hooks/use-invitation.test.ts`
Expected: FAIL — `acceptInvitation` n'est pas exporté (la logique vit anonymement dans le `mutationFn`).

- [ ] **Step 3: Extraire et corriger la mutation dans `use-invitation.ts`**

Remplacer le bloc `export function useAcceptInvitation()` (lignes 57–119) par :

```typescript
interface AcceptInvitationParams {
  token: string;
  clientId: string;
  email: string;
  data: AcceptInvitationInput;
}

// Exported for testing. The expiry condition lives in the UPDATE's WHERE
// clause so it is enforced server-side: an expired or already-consumed token
// matches zero rows.
export async function acceptInvitation({
  token,
  clientId,
  email,
  data,
}: AcceptInvitationParams) {
  // 1. Create Supabase Auth user
  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email,
    password: data.password,
    options: {
      data: {
        name: data.name,
        role: 'client',
      },
    },
  });

  if (signUpError) {
    if (signUpError.message.includes('already registered')) {
      throw new Error('EMAIL_EXISTS');
    }
    throw signUpError;
  }

  if (!authData.user) {
    throw new Error('SIGNUP_FAILED');
  }

  // 2. Update client record: link user_id, set active, clear token.
  // The WHERE clause requires a non-expired token — this is the server-side
  // expiry enforcement (the client-side isExpired check is cosmetic only).
  const { data: updated, error: updateError } = await supabase
    .from('clients')
    .update({
      user_id: authData.user.id,
      name: data.name,
      status: 'active',
      invitation_token: null,
      invitation_expires_at: null,
    })
    .eq('id', clientId)
    .eq('invitation_token', token)
    .gt('invitation_expires_at', new Date().toISOString())
    .select('id');

  // 3. Rollback path: sign out to avoid a half-linked session.
  // (Full orphan cleanup needs an Edge Function with admin rights — see
  // docs/superpowers/plans backlog.)
  if (updateError) {
    await supabase.auth.signOut();
    throw new Error('ACCOUNT_LINK_FAILED');
  }

  if (!updated || updated.length === 0) {
    await supabase.auth.signOut();
    throw new Error('INVITATION_EXPIRED');
  }

  return authData;
}

export function useAcceptInvitation() {
  return useMutation({
    mutationFn: acceptInvitation,
  });
}
```

- [ ] **Step 4: Lancer les tests — ils doivent passer**

Run: `npx vitest run src/__tests__/hooks/use-invitation.test.ts`
Expected: PASS (3 tests).

- [ ] **Step 5: Vérifier la gestion du nouveau code d'erreur dans la page Invite**

Lire `src/pages/auth/Invite.tsx` : repérer le mapping des erreurs de mutation (recherche de `EMAIL_EXISTS` / `ACCOUNT_LINK_FAILED`). Ajouter la branche `INVITATION_EXPIRED` sur le même modèle, en réutilisant la clé i18n d'expiration déjà utilisée pour l'état `isExpired` de la page (chercher `expired` dans `src/locales/fr/auth.json` — la clé existe car la page affiche déjà un état « invitation expirée » côté lecture). Si aucun mapping par code n'existe (erreur affichée générique), ne rien changer — le comportement par défaut est acceptable.

- [ ] **Step 6: Suite complète + commit**

Run: `npm run build && npx vitest run`
Expected: build OK, tous les tests passent.

```bash
git add src/hooks/use-invitation.ts src/__tests__/hooks/use-invitation.test.ts src/pages/auth/Invite.tsx
git commit -m "fix(security): enforce invitation expiry server-side in accept flow"
```

- [ ] **Step 7: Vérification manuelle du flux (non-régression RLS)**

L'ajout de `.select('id')` après l'UPDATE suppose que la policy RLS permet le retour de la ligne modifiée. Tester le flux réel : générer une invitation depuis le compte coach de test (`TEST_ACCOUNTS.md`), ouvrir `/invite/<token>`, créer le compte. Si l'acceptation échoue avec `INVITATION_EXPIRED` alors que le token est valide, la policy SELECT bloque le retour → remplacer `.select('id')` par `.select('id', { count: 'exact' })` et tester `count === 0`, ou en dernier recours vérifier via une lecture séparée du statut. Documenter le résultat dans le message de commit de correction.

---

### Task 4: Défense en profondeur — `coach_id` sur la mise à jour de programme

**Files:**
- Modify: `src/hooks/use-programs.ts:126-146` (`useUpdateProgram`)
- Test: `src/__tests__/hooks/use-programs.test.ts` (nouveau)

**Interfaces:**
- Consumes: `useAuth()` (déjà importé dans ce fichier — utilisé par `useDuplicateProgram` ligne 156), `queryKeys.programs`.
- Produces: `useUpdateProgram(programId)` inchangé côté signature ; la mutation exporte désormais sa logique testable `updateProgramForCoach(programId, coachId, data)`.

Contexte : la RLS protège déjà, mais le hook ne filtre pas sur `coach_id` alors que les autres mutations du projet le font (`use-clients.ts:59`, `use-exercise-crud.ts:60`). On aligne le pattern (défense en profondeur + cohérence).

- [ ] **Step 1: Écrire le test qui échoue**

```typescript
// src/__tests__/hooks/use-programs.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted required: vi.mock factories are hoisted above const declarations.
const { state, chain } = vi.hoisted(() => {
  const state: { result: { data: unknown; error: unknown } } = {
    result: { data: { id: 'prog-1', name: 'Updated' }, error: null },
  };
  const chain = {
    update: vi.fn(() => chain),
    eq: vi.fn(() => chain),
    select: vi.fn(() => chain),
    single: vi.fn(() => Promise.resolve(state.result)),
  };
  return { state, chain };
});

vi.mock('@/lib/supabase', () => ({
  supabase: { from: vi.fn(() => chain) },
}));

import { updateProgramForCoach } from '@/hooks/use-programs';

describe('updateProgramForCoach', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.result = { data: { id: 'prog-1', name: 'Updated' }, error: null };
  });

  it('scopes the update to both program id and coach id', async () => {
    await updateProgramForCoach('prog-1', 'coach-9', { name: 'Updated' });
    expect(chain.eq).toHaveBeenCalledWith('id', 'prog-1');
    expect(chain.eq).toHaveBeenCalledWith('coach_id', 'coach-9');
  });

  it('returns the updated program', async () => {
    const program = await updateProgramForCoach('prog-1', 'coach-9', { name: 'Updated' });
    expect(program).toEqual({ id: 'prog-1', name: 'Updated' });
  });
});
```

- [ ] **Step 2: Lancer le test — il doit échouer**

Run: `npx vitest run src/__tests__/hooks/use-programs.test.ts`
Expected: FAIL — `updateProgramForCoach` n'existe pas.

- [ ] **Step 3: Modifier `useUpdateProgram` dans `use-programs.ts`**

Remplacer le bloc lignes 126–146 par :

```typescript
// Exported for testing — scoped on coach_id as defense-in-depth on top of RLS.
export async function updateProgramForCoach(
  programId: string,
  coachId: string,
  data: UpdateProgramInput
) {
  const { data: program, error } = await supabase
    .from('programs')
    .update(data)
    .eq('id', programId)
    .eq('coach_id', coachId)
    .select()
    .single();

  if (error) throw error;
  return program;
}

export function useUpdateProgram(programId: string) {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (data: UpdateProgramInput) => {
      if (!user?.id) throw new Error('NOT_AUTHENTICATED');
      return updateProgramForCoach(programId, user.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.detail(programId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.programs.all });
    },
  });
}
```

**Ne PAS toucher `useProgram` / `fetchProgram` (lignes 87–118)** : la lecture est potentiellement partagée coach/client et la RLS est la bonne frontière côté lecture. Ajouter seulement ce commentaire au-dessus de `fetchProgram` :

```typescript
// Read path intentionally has no coach_id filter: clients may read programs
// assigned to them. RLS is the authorization boundary for reads.
```

- [ ] **Step 4: Lancer les tests — ils doivent passer**

Run: `npx vitest run src/__tests__/hooks/use-programs.test.ts`
Expected: PASS (2 tests).

- [ ] **Step 5: Suite complète + commit**

Run: `npm run build && npx vitest run`
Expected: tout vert.

```bash
git add src/hooks/use-programs.ts src/__tests__/hooks/use-programs.test.ts
git commit -m "fix(security): scope program updates on coach_id (defense-in-depth)"
```

---

### Task 5: Constantes d'exercice partagées (dé-duplication)

**Files:**
- Create: `src/lib/exercise-constants.ts`
- Modify: `src/components/features/exercise/ExerciseCard.tsx:15-17`
- Modify: `src/components/features/exercise/ExerciseDetailDialog.tsx:29-31`
- Modify: `src/components/features/exercise/ExerciseFormDialog.tsx:23-24`
- Test: `src/__tests__/lib/exercise-constants.test.ts` (nouveau)

**Interfaces:**
- Produces: `MUSCLE_GROUPS`, `DIFFICULTIES`, `EQUIPMENT_SLUGS` (tableaux `as const`) + types `MuscleGroup`, `Difficulty`, `EquipmentSlug`. Le nom `EQUIPMENT_SLUGS` (et non `EQUIPMENT`) évite la collision avec le type `Equipment` de `src/types/database.ts` utilisé dans `Exercises.tsx`.

- [ ] **Step 1: Écrire le test qui échoue**

```typescript
// src/__tests__/lib/exercise-constants.test.ts
import { describe, it, expect } from 'vitest';
import {
  MUSCLE_GROUPS,
  DIFFICULTIES,
  EQUIPMENT_SLUGS,
} from '@/lib/exercise-constants';

describe('exercise constants (single source of truth)', () => {
  it('matches the DB muscle_group values', () => {
    expect(MUSCLE_GROUPS).toEqual([
      'chest', 'back', 'shoulders', 'arms', 'core', 'legs', 'full_body',
    ]);
  });

  it('matches the DB difficulty values', () => {
    expect(DIFFICULTIES).toEqual(['beginner', 'intermediate', 'advanced']);
  });

  it('matches the DB equipment values (migration 00008)', () => {
    expect(EQUIPMENT_SLUGS).toEqual([
      'body_only', 'kettlebell', 'pull_up_bar', 'resistance_band',
      'dumbbell', 'barbell', 'bench', 'rings', 'parallettes',
      'jump_rope', 'medicine_ball', 'trx',
    ]);
  });

  it('has no duplicates', () => {
    for (const list of [MUSCLE_GROUPS, DIFFICULTIES, EQUIPMENT_SLUGS]) {
      expect(new Set(list).size).toBe(list.length);
    }
  });
});
```

- [ ] **Step 2: Lancer le test — il doit échouer**

Run: `npx vitest run src/__tests__/lib/exercise-constants.test.ts`
Expected: FAIL — module inexistant.

- [ ] **Step 3: Créer `src/lib/exercise-constants.ts`**

```typescript
// Single source of truth for exercise enum values.
// These mirror the DB CHECK constraints (migrations 00001 & 00008) —
// keep in sync if a migration adds a value.

export const MUSCLE_GROUPS = [
  'chest',
  'back',
  'shoulders',
  'arms',
  'core',
  'legs',
  'full_body',
] as const;

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'] as const;

export const EQUIPMENT_SLUGS = [
  'body_only',
  'kettlebell',
  'pull_up_bar',
  'resistance_band',
  'dumbbell',
  'barbell',
  'bench',
  'rings',
  'parallettes',
  'jump_rope',
  'medicine_ball',
  'trx',
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];
export type Difficulty = (typeof DIFFICULTIES)[number];
export type EquipmentSlug = (typeof EQUIPMENT_SLUGS)[number];
```

- [ ] **Step 4: Remplacer les définitions locales dans les 3 composants**

Dans `ExerciseCard.tsx` (lignes 15–17) et `ExerciseDetailDialog.tsx` (lignes 29–31), supprimer les constantes locales `VALID_MUSCLE_GROUPS` / `VALID_DIFFICULTIES` / `VALID_EQUIPMENT` et ajouter :

```typescript
import {
  MUSCLE_GROUPS as VALID_MUSCLE_GROUPS,
  DIFFICULTIES as VALID_DIFFICULTIES,
  EQUIPMENT_SLUGS as VALID_EQUIPMENT,
} from '@/lib/exercise-constants';
```

(L'alias d'import évite de renommer toutes les occurrences dans le corps des composants.)

Dans `ExerciseFormDialog.tsx` (lignes 23–24), supprimer les constantes locales `MUSCLE_GROUPS` / `DIFFICULTIES` et ajouter :

```typescript
import { MUSCLE_GROUPS, DIFFICULTIES } from '@/lib/exercise-constants';
```

(`z.enum(MUSCLE_GROUPS, ...)` accepte le tableau `as const` importé — aucune autre modification du schéma Zod.)

- [ ] **Step 5: Lancer les tests + build — tout doit passer**

Run: `npm run build && npx vitest run`
Expected: build OK (le typecheck valide les remplacements), tests PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/exercise-constants.ts src/__tests__/lib/exercise-constants.test.ts src/components/features/exercise/
git commit -m "refactor: single source of truth for exercise enum constants"
```

---

### Task 6: Erreurs visibles dans ActiveWorkout (toasts au lieu de console)

**Files:**
- Modify: `src/pages/client/ActiveWorkout.tsx:151-153,174-176,186-188`
- Modify: `src/locales/fr/common.json` (objet `activeWorkout`)
- Modify: `src/locales/en/common.json` (objet `activeWorkout`)

**Interfaces:**
- Consumes: `toast` de `sonner` (déjà une dépendance du projet), `t` (le composant utilise déjà `useTranslation`).
- Produces: trois clés i18n `activeWorkout.errors.logFailed` / `updateFailed` / `deleteFailed`.

Contexte : les trois `catch` de la page loguent en console sans feedback — l'utilisateur en pleine séance croit que sa série est enregistrée alors qu'elle ne l'est pas.

- [ ] **Step 1: Ajouter les clés i18n**

Dans `src/locales/fr/common.json`, à l'intérieur de l'objet `"activeWorkout"` existant, ajouter :

```json
"errors": {
  "logFailed": "Impossible d'enregistrer la série. Vérifiez votre connexion et réessayez.",
  "updateFailed": "Impossible de modifier la série. Réessayez.",
  "deleteFailed": "Impossible de supprimer la série. Réessayez."
}
```

Dans `src/locales/en/common.json`, même emplacement :

```json
"errors": {
  "logFailed": "Could not save the set. Check your connection and try again.",
  "updateFailed": "Could not update the set. Please try again.",
  "deleteFailed": "Could not delete the set. Please try again."
}
```

- [ ] **Step 2: Remplacer les trois catch dans `ActiveWorkout.tsx`**

Ajouter l'import en tête de fichier (s'il n'y est pas déjà) :

```typescript
import { toast } from 'sonner';
```

Ligne ~151 :

```typescript
    } catch (error) {
      console.error('Failed to log set:', error);
      toast.error(t('activeWorkout.errors.logFailed'));
    }
```

Ligne ~174 :

```typescript
    } catch (error) {
      console.error('Failed to update log:', error);
      toast.error(t('activeWorkout.errors.updateFailed'));
    }
```

Ligne ~186 :

```typescript
    } catch (error) {
      console.error('Failed to delete log:', error);
      toast.error(t('activeWorkout.errors.deleteFailed'));
    }
```

(On garde le `console.error` : c'est le log de debug ; le toast est le feedback utilisateur.)

- [ ] **Step 3: Vérifier build + tests**

Run: `npm run build && npx vitest run`
Expected: tout vert. Vérifier aussi qu'aucun test de snapshot i18n ne casse (le mock i18n des tests renvoie la clé brute).

- [ ] **Step 4: Commit**

```bash
git add src/pages/client/ActiveWorkout.tsx src/locales/fr/common.json src/locales/en/common.json
git commit -m "fix(ux): surface set logging errors as toasts in ActiveWorkout"
```

---

### Task 7: Bundle — prototypes lazy + vendor chunks + precache allégé

**Files:**
- Modify: `src/pages/Prototypes.tsx:4-17`
- Modify: `vite.config.ts` (ajout `build.rollupOptions` + `workbox.globIgnores`)

**Interfaces:**
- Consumes: rien de nouveau.
- Produces: chunks `vendor-react` et `vendor-data` ; les pages prototypes et le POC sortent du precache PWA.

Mesure de départ (build du 2026-07-04) : chunk principal **717,55 kB** (217,92 kB gzip), precache **68 entrées / 1 121,82 kB**. Les prototypes (~37 kB) sont dans le bundle car importés en dur dans `Prototypes.tsx` malgré le `lazy()` du router.

- [ ] **Step 1: Rendre les prototypes réellement lazy dans `Prototypes.tsx`**

Remplacer les lignes 4–17 par :

```tsx
import { lazy, Suspense, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LoadingSpinner } from '@/components/ui/loading-spinner';

// Lazy so the design prototypes never enter the main bundle.
const DashboardPro = lazy(() => import('./prototypes/DashboardPro'));
const DarkCharcoal = lazy(() => import('./prototypes/DarkCharcoal'));

export default function Prototypes() {
  const [activeTab, setActiveTab] = useState('1');

  const prototypes = [
    { id: '1', name: 'Light Mode (Orange)', component: DashboardPro },
    { id: '2', name: 'Dark Mode (Charcoal)', component: DarkCharcoal },
  ];
```

Et envelopper le rendu du composant (ligne ~41) :

```tsx
              <div className="border rounded-lg min-h-[600px] bg-background">
                <Suspense fallback={<LoadingSpinner />}>
                  <p.component />
                </Suspense>
              </div>
```

- [ ] **Step 2: Ajouter le split vendor et alléger le precache dans `vite.config.ts`**

Dans l'objet `workbox` existant (lignes 44–48), ajouter `globIgnores` :

```typescript
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        // Design prototypes & POC pages: reachable on demand, never precached.
        globIgnores: [
          '**/Prototypes-*.js',
          '**/DashboardPro-*.js',
          '**/DarkCharcoal-*.js',
          '**/MuscleWikiPoc-*.js',
        ],
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [/^\/api/],
      },
```

Et au niveau racine de la config (après `resolve`), ajouter :

```typescript
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-data': ['@supabase/supabase-js', '@tanstack/react-query'],
        },
      },
    },
  },
```

- [ ] **Step 3: Builder et mesurer**

Run: `npm run build 2>&1 | tail -20 && ls -la dist/assets/*.js | sort -k5 -n -r | head -8`
Expected:
- chunks `vendor-react-*.js` et `vendor-data-*.js` présents ;
- le chunk `index-*.js` principal **nettement sous 500 kB** (l'avertissement « larger than 500 kB » disparaît ou ne concerne plus le chunk applicatif) ;
- le récapitulatif PWA affiche un precache **réduit d'au moins ~60 kB** et sans les entrées Prototypes/POC.

Noter les tailles mesurées dans le message de commit.

- [ ] **Step 4: Vérifier que la route /prototypes fonctionne toujours**

Run: `npx vitest run` (non-régression) puis vérification navigateur via le serveur de preview : ouvrir `/prototypes`, confirmer que les deux onglets se chargent (avec spinner bref).

- [ ] **Step 5: Commit**

```bash
git add src/pages/Prototypes.tsx vite.config.ts
git commit -m "perf: vendor chunk split, lazy prototypes, slim PWA precache"
```

---

### Task 8: Cache runtime Workbox — images d'exercices et API Supabase

**Files:**
- Modify: `vite.config.ts` (objet `workbox`, ajout `runtimeCaching`)

**Interfaces:**
- Consumes: la config `workbox` de la Task 7 (exécuter la Task 7 d'abord ; sinon, appliquer sur l'objet `workbox` actuel — le bloc est additif).
- Produces: deux caches nommés `exercise-images` et `supabase-api-get`.

Contexte : l'audit a montré que l'offline actuel est **visuel uniquement** (indicateur de connexion) — aucune donnée ni image n'est disponible hors-ligne. Ce bloc est le premier pas concret : images d'exercices en Cache-First, lectures API en Network-First avec repli cache.

- [ ] **Step 1: Ajouter `runtimeCaching` dans l'objet `workbox` de `vite.config.ts`**

```typescript
        runtimeCaching: [
          {
            // free-exercise-db demonstration images (static, immutable)
            urlPattern: /^https:\/\/raw\.githubusercontent\.com\/.*\.(?:jpg|jpeg|png|gif)$/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-images',
              expiration: {
                maxEntries: 300,
                maxAgeSeconds: 60 * 60 * 24 * 90, // 90 days
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Supabase REST reads: network first, cache fallback when offline
            urlPattern: /^https:\/\/[a-z0-9-]+\.supabase\.co\/rest\/v1\/.*/i,
            method: 'GET',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'supabase-api-get',
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24, // 24 h
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
```

⚠️ Ne PAS mettre en cache `auth/v1` (tokens) ni les requêtes non-GET — le pattern ci-dessus s'y limite déjà (`method: 'GET'`, chemin `/rest/v1/`).

- [ ] **Step 2: Builder et vérifier la génération du service worker**

Run: `npm run build 2>&1 | tail -8 && grep -c "exercise-images\|supabase-api-get" dist/sw.js`
Expected: build OK, `grep` retourne ≥ 2 (les deux caches sont dans le SW généré).

- [ ] **Step 3: Vérification manuelle offline (preview)**

Servir le build (`npm run preview`), charger l'app connectée en tant que client de test, naviguer sur la séance du jour (les images se chargent), puis passer le navigateur en offline (DevTools → Network → Offline) et recharger : la page doit s'afficher avec les données de la dernière visite et les images d'exercices déjà vues.

- [ ] **Step 4: Commit**

```bash
git add vite.config.ts
git commit -m "feat(pwa): runtime caching for exercise images and Supabase reads"
```

---

## Hors périmètre — plans séparés recommandés

Conformément au scope check : ces chantiers sont des sous-systèmes à part entière, chacun mérite son propre plan (à écrire au moment de s'y attaquer) :

1. **Tests d'intégration critiques** — auth (login/signup/invite), guards `RequireAuth`/`RequireRole`, flux client complet (Today → ActiveWorkout → complétion). C'est le plus gros trou de couverture (audit : 0 test d'intégration pour 103 tests unitaires).
2. **Offline réel** — persistance de la séance en IndexedDB + file de synchronisation des `performance_logs` saisis hors-ligne (la Task 8 ne couvre que la lecture).
3. **Modèle de données exercices** — soft-delete des exercices custom (`is_deleted`, FK `ON DELETE RESTRICT` → comportement de retrait), policies UPDATE/lecture coach sur `exercise_reports`.
4. **Nettoyage d'orphelins d'invitation** — Edge Function admin pour supprimer l'utilisateur auth créé quand la liaison client échoue (le sign-out de la Task 3 est un palliatif).
5. **Adoption d'une DB d'exercices enrichie** — suivant la décision sur `docs/db-exercices/comparatif.md` (traduction FR du catalogue, éventuel dataset ExerciseDB).
