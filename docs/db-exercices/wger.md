# wger

- **Site** : https://wger.de — gestionnaire d'entraînement open-source.
- **API** : `https://wger.de/api/v2/` (REST, JSON, publique).
- **Type d'accès** : API ouverte sans clé, **ou** auto-hébergement Docker complet.

> Chiffres « live » interrogés sur `wger.de/api/v2/` le 2026-06-14.

## Chiffres clés

| | |
|---|---|
| Exercices | **852** (live) |
| Poids de corps | **231** (`equipment=7`, ~27 %) |
| Images | **357** total → la **majorité des exercices n'a PAS d'image** |
| Type d'image | **Photos/illustrations statiques** (PNG 242, JPG 62…), **5 GIF seulement**, ~32 IA-générées |
| Vidéos | 78 seulement (<10 % des exercices) |
| Langues | Interface 30 langues, **mais contenu FR ≈ 8 %** (voir ci-dessous) |
| Équipement | 11 types, dont `none (bodyweight exercise)` |

## Accès & tarifs

- **API publique gratuite**, sans clé. Endpoints exercices/muscles/équipement
  **non throttlés** (429 seulement sur auth/registration). Pagination 20/page.
- **Auto-hébergement** : `docker compose up -d` (stack complète, AGPL, gratuit).
- **Pas d'export SQL public** : la voie officielle est l'auto-hébergement +
  commandes de sync (`sync-exercises`, `download-exercise-images`) qui répliquent
  la base localement — on peut ensuite l'exporter soi-même.
- **Coût : 0 €** (open source ; on ne paie que sa propre infra si auto-hébergé).

## Support du français — important mais limité

Le « 30 langues » concerne **l'interface**, pas le contenu. Comptage live des
2 005 traductions d'exercices :

| Langue | Exercices traduits | Couverture |
|---|---|---|
| Anglais | 852 | 100 % |
| Espagnol | 264 | 31 % |
| Allemand | 213 | 25 % |
| Italien | 139 | 16 % |
| **Français** | **70** | **~8 %** |

Le français existant est de **bonne qualité** (vraies instructions en prose),
mais ne couvre que ~70 exercices (dont 56 avec description réelle). Les ~780
restants seraient à traduire soi-même.

## Licence & droits de stockage

- **Code = AGPL-3.0** : **ne vous concerne PAS si vous consommez seulement
  l'API** (l'AGPL s'attache à la distribution/au service du *logiciel wger*, pas
  au fait d'être un client). Vous pouvez consommer l'API librement.
- **Données = Creative Commons par entrée**, majoritairement **CC-BY-SA 3.0**
  (aussi CC-BY 4.0, CC0, ODbL).
  - **BY (attribution)** : créditer auteur + licence. wger expose tous les champs
    nécessaires (`license_author`, `license_object_url`…).
  - **SA (share-alike)** : si vous **modifiez/traduisez** une description, **cette
    description dérivée** doit rester en CC-BY-SA. ⚠️ **Le share-alike ne
    « contamine » PAS le code ni le contenu original de votre app** — la simple
    agrégation (afficher la donnée wger à côté de votre UI) n'est pas une œuvre
    dérivée.
- **Stockage permanent autorisé** (données + images), à condition de **préserver
  l'attribution** et de ne pas relicencier la donnée.

## Avantages (au regard du but)

- ✅ **100 % gratuit et open source**, API ouverte sans clé, sans rate limit
  gênant.
- ✅ **Auto-hébergeable** → **compatible offline PWA**, contrôle total.
- ✅ **Bonne couverture poids de corps** (231) avec taxonomie équipement/muscle
  propre.
- ✅ **Seule option avec du français natif** (même si partiel) + rôles
  coach/programmes dans l'outil d'origine.
- ✅ **Stockage permanent autorisé** (CC-BY-SA, avec attribution).

## Inconvénients (au regard du but)

- ❌ **Médias pauvres** : la plupart des exercices **sans image**, images
  **statiques** (quasi aucun animé), 78 vidéos seulement, ~9 % d'images IA.
- ❌ **Français à ~8 %** : il reste ~780 exercices à traduire.
- ⚠️ **Contrainte CC-BY-SA** : attribution à afficher + share-alike sur les
  descriptions éditées → garder la donnée wger **isolée** et attribuée
  (vérification juridique conseillée pour un produit commercial).
- ⚠️ **Qualité communautaire variable** : prévoir un travail de curation.

## Verdict pour FitManager

**Le meilleur compromis « libre + français + offline », mais média faible.**
C'est la seule source qui apporte du français natif et reste totalement gratuite
et auto-hébergeable. Le prix à payer : des **médias rares et statiques** (il
faudrait les compléter par une autre source) et la **gestion de l'attribution
CC-BY-SA**. Excellent comme **socle de métadonnées/français**, à coupler à une
source média plus riche (free-exercise-db pour les images, ou ExerciseDB pour
l'animé).

## Sources

- API live (2026-06-14) : `wger.de/api/v2/` (exercise, exerciseinfo,
  exerciseimage, video, equipment, language, exercise-translation, license)
- [Documentation API wger](https://wger.readthedocs.io/en/latest/api/api.html)
- [GitHub wger-project/wger](https://github.com/wger-project/wger)
- [CC-BY-SA 4.0](https://choosealicense.com/licenses/cc-by-sa-4.0/)
