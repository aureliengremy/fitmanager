// MuscleWiki integration POC page (throwaway, mock-backed).
// Route: /poc/musclewiki — isolated, touches no existing table or hook.
//
// Goal: make the feasibility verdict *visible*:
//   1. Browse the (mock) MuscleWiki catalog with filters.
//   2. Open an exercise: see English-only steps + a demo video.
//   3. Read the Mapping Inspector: MuscleWiki field -> FitManager field, with
//      a warning for every lossy or unmappable translation.

import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getAllMockExercises, MODE } from './client';
import { mapExercise, type MappingWarning } from './mapper';
import type { MwExercise } from './types';

const SEVERITY_STYLES: Record<MappingWarning['severity'], string> = {
  info: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  lossy: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  unmappable: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
};

function WarningRow({ w }: { w: MappingWarning }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <span
        className={`rounded px-1.5 py-0.5 text-xs font-medium ${SEVERITY_STYLES[w.severity]}`}
      >
        {w.severity}
      </span>
      <span>
        <span className="font-mono text-xs text-muted-foreground">{w.field}</span> — {w.message}
      </span>
    </div>
  );
}

function MappingInspector({ exercise }: { exercise: MwExercise }) {
  const { mapped, warnings } = useMemo(() => mapExercise(exercise), [exercise]);

  const rows: { mw: string; mwValue: string; fm: string; fmValue: string }[] = [
    { mw: 'id (int)', mwValue: String(exercise.id), fm: 'external_id', fmValue: mapped.external_id },
    { mw: 'name', mwValue: exercise.name, fm: 'name_en', fmValue: mapped.name_en },
    { mw: '—', mwValue: '(none)', fm: 'name_fr', fmValue: mapped.name_fr ?? 'null ⚠️' },
    {
      mw: 'primary_muscles',
      mwValue: exercise.primary_muscles.join(', ') || '(none)',
      fm: 'muscle_group',
      fmValue: mapped.muscle_group,
    },
    { mw: 'difficulty', mwValue: exercise.difficulty, fm: 'difficulty', fmValue: mapped.difficulty },
    {
      mw: 'category',
      mwValue: exercise.category,
      fm: 'equipment',
      fmValue: mapped.equipment ?? 'null ⚠️',
    },
    {
      mw: 'steps[]',
      mwValue: `${exercise.steps.length} step(s)`,
      fm: 'description_en',
      fmValue: mapped.description_en ? `${mapped.description_en.length} chars` : 'null',
    },
    {
      mw: '—',
      mwValue: '(none)',
      fm: 'description_fr',
      fmValue: mapped.description_fr ?? 'null ⚠️',
    },
    {
      mw: 'videos[]',
      mwValue: `${exercise.videos.length} video(s)`,
      fm: 'video_url',
      fmValue: mapped.video_url ? 'streamed (proxy)' : 'null',
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Mapping inspector — MuscleWiki → FitManager</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-muted-foreground">
                <th className="py-1 pr-3 font-medium">MuscleWiki</th>
                <th className="py-1 pr-3 font-medium">valeur source</th>
                <th className="py-1 pr-3 font-medium">FitManager</th>
                <th className="py-1 font-medium">valeur mappée</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-dashed last:border-0">
                  <td className="py-1 pr-3 font-mono text-xs">{r.mw}</td>
                  <td className="py-1 pr-3">{r.mwValue}</td>
                  <td className="py-1 pr-3 font-mono text-xs">{r.fm}</td>
                  <td className="py-1 font-medium">{r.fmValue}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">
            Avertissements de mapping ({warnings.length})
          </p>
          <div className="space-y-1.5">
            {warnings.map((w, i) => (
              <WarningRow key={i} w={w} />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ExerciseDetail({ exercise }: { exercise: MwExercise }) {
  const video = exercise.videos.find((v) => v.gender === 'male' && v.angle === 'front') ?? exercise.videos[0];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>{exercise.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {exercise.primary_muscles.map((m) => (
              <Badge key={m} variant="secondary">
                {m}
              </Badge>
            ))}
            <Badge variant="outline">{exercise.category}</Badge>
            <Badge variant="outline">{exercise.difficulty}</Badge>
            {exercise.force && <Badge variant="outline">{exercise.force}</Badge>}
            {exercise.mechanic && <Badge variant="outline">{exercise.mechanic}</Badge>}
          </div>

          {video && (
            <video
              key={video.unbranded_url}
              src={video.unbranded_url}
              controls
              muted
              playsInline
              className="w-full max-w-md rounded-lg border"
            />
          )}

          <div>
            <p className="mb-1 text-sm font-medium">Steps (EN only)</p>
            <ol className="list-inside list-decimal space-y-1 text-sm text-muted-foreground">
              {exercise.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>

      <MappingInspector exercise={exercise} />
    </div>
  );
}

export default function MuscleWikiPoc() {
  const all = useMemo(() => getAllMockExercises(), []);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<number | null>(all[0]?.id ?? null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (q.length < 2) return all;
    return all.filter(
      (ex) =>
        ex.name.toLowerCase().includes(q) ||
        ex.steps.some((s) => s.toLowerCase().includes(q))
    );
  }, [all, search]);

  const selected = all.find((ex) => ex.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">MuscleWiki — POC d'intégration</h1>
        <p className="text-sm text-muted-foreground">
          Mode <span className="font-mono">{MODE}</span> · données simulées · aucune table touchée.
          Sélectionnez un exercice pour voir le mapping vers le schéma FitManager.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[280px_1fr]">
        {/* List */}
        <div className="space-y-3">
          <Input
            placeholder="Rechercher (≥ 2 caractères)…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="space-y-1">
            {filtered.map((ex) => (
              <Button
                key={ex.id}
                variant={ex.id === selectedId ? 'default' : 'ghost'}
                className="w-full justify-start"
                onClick={() => setSelectedId(ex.id)}
              >
                {ex.name}
              </Button>
            ))}
            {filtered.length === 0 && (
              <p className="px-2 text-sm text-muted-foreground">Aucun résultat.</p>
            )}
          </div>
        </div>

        {/* Detail + mapping */}
        <div>
          {selected ? (
            <ExerciseDetail exercise={selected} />
          ) : (
            <p className="text-sm text-muted-foreground">Sélectionnez un exercice.</p>
          )}
        </div>
      </div>
    </div>
  );
}
