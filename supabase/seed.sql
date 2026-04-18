-- Seed file for FitManager v2
-- Story 2.1: Seed Exercise Library Data
-- Populates the exercises table with 60+ bodyweight exercises

-- Clear existing exercises (for re-seeding)
TRUNCATE TABLE exercises CASCADE;

-- ============================================
-- CHEST EXERCISES (10)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Push-up', 'Pompe',
 'Classic push-up. Start in plank position, lower chest to ground, push back up. Keep core tight and body straight.',
 'Pompe classique. Partez en position de planche, descendez la poitrine vers le sol, remontez. Gardez les abdos contractés et le corps droit.',
 'chest', 'beginner'),

('Diamond Push-up', 'Pompe diamant',
 'Push-up with hands close together forming a diamond shape. Targets triceps and inner chest.',
 'Pompe avec les mains rapprochées formant un losange. Cible les triceps et l''intérieur des pectoraux.',
 'chest', 'intermediate'),

('Wide Push-up', 'Pompe large',
 'Push-up with hands placed wider than shoulder-width. Emphasizes chest stretch and outer pecs.',
 'Pompe avec les mains placées plus larges que les épaules. Accentue l''étirement et les pectoraux externes.',
 'chest', 'beginner'),

('Archer Push-up', 'Pompe archer',
 'Wide push-up where you shift weight to one arm while extending the other. Great for building one-arm push-up strength.',
 'Pompe large où vous transférez le poids sur un bras en étendant l''autre. Excellent pour développer la force vers la pompe à un bras.',
 'chest', 'advanced'),

('Decline Push-up', 'Pompe déclinée',
 'Push-up with feet elevated on a bench or step. Increases upper chest and shoulder activation.',
 'Pompe avec les pieds surélevés sur un banc ou une marche. Augmente l''activation du haut des pectoraux et des épaules.',
 'chest', 'intermediate'),

('Incline Push-up', 'Pompe inclinée',
 'Push-up with hands elevated on a bench or step. Easier variation, good for beginners.',
 'Pompe avec les mains surélevées sur un banc ou une marche. Variante plus facile, idéale pour les débutants.',
 'chest', 'beginner'),

('Clapping Push-up', 'Pompe claquée',
 'Explosive push-up where you push off the ground and clap hands before landing. Builds power.',
 'Pompe explosive où vous poussez du sol et claquez des mains avant d''atterrir. Développe la puissance.',
 'chest', 'advanced'),

('Pike Push-up', 'Pompe pike',
 'Push-up in an inverted V position. Targets shoulders and upper chest. Progression to handstand push-up.',
 'Pompe en position de V inversé. Cible les épaules et le haut des pectoraux. Progression vers la pompe en équilibre.',
 'chest', 'intermediate'),

('Pseudo Planche Push-up', 'Pompe pseudo planche',
 'Push-up with hands positioned near the hips, leaning forward. Advanced chest and shoulder exercise.',
 'Pompe avec les mains positionnées près des hanches, penché en avant. Exercice avancé pour poitrine et épaules.',
 'chest', 'advanced'),

('Staggered Push-up', 'Pompe décalée',
 'Push-up with one hand forward and one back. Works each side differently. Alternate sides.',
 'Pompe avec une main en avant et une en arrière. Travaille chaque côté différemment. Alternez les côtés.',
 'chest', 'intermediate');

-- ============================================
-- BACK EXERCISES (10)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Pull-up', 'Traction',
 'Hang from bar with overhand grip, pull chin above bar. The king of back exercises.',
 'Suspendez-vous à une barre en prise pronation, tirez le menton au-dessus de la barre. Le roi des exercices pour le dos.',
 'back', 'intermediate'),

('Chin-up', 'Traction supination',
 'Pull-up with underhand (supinated) grip. More bicep involvement, slightly easier than pull-ups.',
 'Traction en prise supination (paumes vers vous). Plus de biceps impliqués, légèrement plus facile que les tractions.',
 'back', 'intermediate'),

('Wide Grip Pull-up', 'Traction prise large',
 'Pull-up with hands placed wider than shoulders. Emphasizes lats and creates a wider back.',
 'Traction avec les mains plus larges que les épaules. Accentue les dorsaux et crée un dos plus large.',
 'back', 'intermediate'),

('Australian Pull-up', 'Rowing inversé',
 'Inverted row under a low bar. Feet on ground, pull chest to bar. Great for beginners.',
 'Rowing inversé sous une barre basse. Pieds au sol, tirez la poitrine vers la barre. Excellent pour les débutants.',
 'back', 'beginner'),

('Archer Pull-up', 'Traction archer',
 'Wide grip pull-up where you pull toward one hand while extending the other arm.',
 'Traction prise large où vous tirez vers une main en étendant l''autre bras.',
 'back', 'advanced'),

('Scapular Pull-up', 'Traction scapulaire',
 'Hang from bar and pull shoulders down without bending elbows. Activates lats and scapula.',
 'Suspendez-vous à la barre et tirez les épaules vers le bas sans plier les coudes. Active les dorsaux et les omoplates.',
 'back', 'beginner'),

('Negative Pull-up', 'Traction négative',
 'Jump to top position, slowly lower yourself down over 3-5 seconds. Builds pull-up strength.',
 'Sautez en position haute, descendez lentement en 3-5 secondes. Développe la force pour les tractions.',
 'back', 'beginner'),

('Commando Pull-up', 'Traction commando',
 'Pull-up with hands in line (one in front of other). Pull head to alternate sides of bar.',
 'Traction avec les mains alignées (une devant l''autre). Tirez la tête de chaque côté de la barre.',
 'back', 'intermediate'),

('L-Sit Pull-up', 'Traction en L',
 'Pull-up while holding legs straight out in front. Combines back and core work.',
 'Traction en maintenant les jambes droites devant vous. Combine travail du dos et des abdos.',
 'back', 'advanced'),

('Muscle-up', 'Muscle-up',
 'Explosive pull-up transitioning above the bar into a dip position. Ultimate upper body exercise.',
 'Traction explosive transitionnant au-dessus de la barre vers une position de dips. Exercice ultime du haut du corps.',
 'back', 'advanced');

-- ============================================
-- SHOULDERS EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Pike Push-up', 'Pompe pike',
 'Inverted V position push-up targeting shoulders. Progression toward handstand push-up.',
 'Pompe en position de V inversé ciblant les épaules. Progression vers la pompe en équilibre.',
 'shoulders', 'intermediate'),

('Wall Handstand Hold', 'Équilibre au mur',
 'Hold a handstand position against a wall. Builds shoulder strength and stability.',
 'Maintenez une position d''équilibre contre un mur. Développe la force et la stabilité des épaules.',
 'shoulders', 'intermediate'),

('Handstand Push-up', 'Pompe en équilibre',
 'Push-up in handstand position against wall. Advanced shoulder pressing movement.',
 'Pompe en position d''équilibre contre un mur. Mouvement avancé de poussée des épaules.',
 'shoulders', 'advanced'),

('Shoulder Tap', 'Toucher d''épaule',
 'In push-up position, lift one hand to tap opposite shoulder. Core and shoulder stability.',
 'En position de pompe, levez une main pour toucher l''épaule opposée. Stabilité du tronc et des épaules.',
 'shoulders', 'beginner'),

('Hindu Push-up', 'Pompe hindoue',
 'Flow from downward dog through push-up to upward dog. Dynamic shoulder and chest exercise.',
 'Enchaînez du chien tête en bas à travers la pompe vers le chien tête en haut. Exercice dynamique épaules et poitrine.',
 'shoulders', 'intermediate'),

('Wall Walk', 'Marche au mur',
 'Start in push-up position, walk feet up wall and hands toward wall. Build to handstand.',
 'Commencez en position de pompe, marchez les pieds sur le mur et les mains vers le mur. Progressez vers l''équilibre.',
 'shoulders', 'intermediate'),

('Prone Y Raise', 'Élévation Y au sol',
 'Lie face down, raise arms in Y shape. Targets rear deltoids and upper back.',
 'Allongé face au sol, levez les bras en forme de Y. Cible les deltoïdes arrière et le haut du dos.',
 'shoulders', 'beginner'),

('Arm Circles', 'Cercles de bras',
 'Extend arms and make circles. Great for shoulder warm-up and mobility.',
 'Étendez les bras et faites des cercles. Excellent pour l''échauffement et la mobilité des épaules.',
 'shoulders', 'beginner');

-- ============================================
-- ARMS EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Dips', 'Dips',
 'Lower and push body between parallel bars. Excellent tricep and chest builder.',
 'Descendez et poussez le corps entre des barres parallèles. Excellent pour triceps et pectoraux.',
 'arms', 'intermediate'),

('Bench Dips', 'Dips sur banc',
 'Dips with hands on bench behind you, feet on ground. Beginner tricep exercise.',
 'Dips avec les mains sur un banc derrière vous, pieds au sol. Exercice débutant pour les triceps.',
 'arms', 'beginner'),

('Korean Dips', 'Dips coréens',
 'Dips with bar behind you instead of at sides. Advanced variation.',
 'Dips avec la barre derrière vous au lieu de sur les côtés. Variante avancée.',
 'arms', 'advanced'),

('Close Grip Push-up', 'Pompe prise serrée',
 'Push-up with hands close together. Emphasizes triceps over chest.',
 'Pompe avec les mains rapprochées. Accentue les triceps plutôt que les pectoraux.',
 'arms', 'beginner'),

('Tricep Extension', 'Extension triceps',
 'From push-up position, lower forearms to ground and push back up. Isolates triceps.',
 'Depuis la position de pompe, descendez les avant-bras au sol et remontez. Isole les triceps.',
 'arms', 'intermediate'),

('Bodyweight Bicep Curl', 'Curl biceps poids du corps',
 'Using a low bar or TRX, curl body up by bending elbows. Bicep focused.',
 'Avec une barre basse ou TRX, tirez le corps en pliant les coudes. Centré sur les biceps.',
 'arms', 'intermediate'),

('Chin-up Hold', 'Maintien traction supination',
 'Hold the top position of a chin-up. Isometric bicep and back exercise.',
 'Maintenez la position haute d''une traction supination. Exercice isométrique biceps et dos.',
 'arms', 'beginner'),

('Ring Dips', 'Dips aux anneaux',
 'Dips performed on gymnastic rings. Adds instability for increased difficulty.',
 'Dips effectués sur des anneaux de gymnastique. L''instabilité augmente la difficulté.',
 'arms', 'advanced');

-- ============================================
-- CORE EXERCISES (12)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Plank', 'Planche',
 'Hold push-up position on forearms. Keep body straight. Core stability foundation.',
 'Maintenez la position de pompe sur les avant-bras. Gardez le corps droit. Base de stabilité du tronc.',
 'core', 'beginner'),

('Side Plank', 'Planche latérale',
 'Hold body sideways on one forearm. Works obliques and hip stability.',
 'Maintenez le corps sur le côté sur un avant-bras. Travaille les obliques et la stabilité des hanches.',
 'core', 'beginner'),

('Hollow Body Hold', 'Maintien corps creux',
 'Lie on back, lift shoulders and legs off ground, hold. Gymnastic core exercise.',
 'Allongé sur le dos, soulevez épaules et jambes du sol, maintenez. Exercice de gymnastique pour les abdos.',
 'core', 'intermediate'),

('Dead Bug', 'Insecte mort',
 'Lie on back, extend opposite arm and leg while keeping lower back flat.',
 'Allongé sur le dos, étendez bras et jambe opposés en gardant le bas du dos plat.',
 'core', 'beginner'),

('Sit-up', 'Relevé de buste',
 'Lie on back, knees bent, curl torso up to sitting position.',
 'Allongé sur le dos, genoux pliés, enroulez le torse jusqu''à la position assise.',
 'core', 'beginner'),

('Bicycle Crunch', 'Crunch bicyclette',
 'Lie on back, alternate touching elbow to opposite knee in cycling motion.',
 'Allongé sur le dos, alternez le toucher du coude au genou opposé en mouvement de vélo.',
 'core', 'beginner'),

('Leg Raise', 'Relevé de jambes',
 'Lie on back, raise straight legs to vertical, lower with control.',
 'Allongé sur le dos, levez les jambes tendues à la verticale, descendez avec contrôle.',
 'core', 'intermediate'),

('Hanging Leg Raise', 'Relevé de jambes suspendu',
 'Hang from bar, raise legs to horizontal or higher. Advanced core exercise.',
 'Suspendu à une barre, levez les jambes à l''horizontale ou plus haut. Exercice avancé pour les abdos.',
 'core', 'advanced'),

('L-Sit', 'L-Sit',
 'Support body on hands with legs extended horizontally. Intense core and hip flexor work.',
 'Soutenez le corps sur les mains avec les jambes étendues horizontalement. Travail intense des abdos et fléchisseurs.',
 'core', 'advanced'),

('Mountain Climber', 'Grimpeur',
 'From push-up position, alternate driving knees toward chest rapidly.',
 'Depuis la position de pompe, alternez en ramenant rapidement les genoux vers la poitrine.',
 'core', 'beginner'),

('Plank to Push-up', 'Planche vers pompe',
 'Transition from forearm plank to push-up position and back. Core and arm endurance.',
 'Passez de la planche sur avant-bras à la position de pompe et retour. Endurance des abdos et des bras.',
 'core', 'intermediate'),

('Dragon Flag', 'Drapeau dragon',
 'Lie on bench, hold behind head, raise entire body vertically. Elite core exercise.',
 'Allongé sur un banc, tenez derrière la tête, levez tout le corps verticalement. Exercice élite pour les abdos.',
 'core', 'advanced');

-- ============================================
-- LEGS EXERCISES (12)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Squat', 'Squat',
 'Stand, lower hips back and down as if sitting, stand back up. Fundamental leg exercise.',
 'Debout, descendez les hanches en arrière et vers le bas comme pour s''asseoir, remontez. Exercice fondamental des jambes.',
 'legs', 'beginner'),

('Jump Squat', 'Squat sauté',
 'Squat down then explosively jump up. Land softly and repeat.',
 'Descendez en squat puis sautez explosif. Atterrissez doucement et répétez.',
 'legs', 'intermediate'),

('Pistol Squat', 'Squat pistolet',
 'Single leg squat with other leg extended forward. Advanced balance and strength.',
 'Squat sur une jambe avec l''autre jambe étendue devant. Équilibre et force avancés.',
 'legs', 'advanced'),

('Lunge', 'Fente',
 'Step forward, lower back knee toward ground, push back to start.',
 'Faites un pas en avant, descendez le genou arrière vers le sol, revenez au départ.',
 'legs', 'beginner'),

('Walking Lunge', 'Fente marchée',
 'Lunge forward, bring back foot forward into next lunge. Walking pattern.',
 'Fente en avant, amenez le pied arrière vers l''avant pour la prochaine fente. Mouvement de marche.',
 'legs', 'beginner'),

('Bulgarian Split Squat', 'Squat bulgare',
 'Rear foot elevated on bench, lunge down on front leg. Single leg focus.',
 'Pied arrière surélevé sur un banc, descendez sur la jambe avant. Focus sur une jambe.',
 'legs', 'intermediate'),

('Calf Raise', 'Mollet debout',
 'Rise onto toes, lower with control. Can be done on edge of step for full range.',
 'Montez sur la pointe des pieds, descendez avec contrôle. Peut être fait sur le bord d''une marche pour l''amplitude complète.',
 'legs', 'beginner'),

('Single Leg Calf Raise', 'Mollet unipodal',
 'Calf raise on one leg. Increases difficulty and identifies imbalances.',
 'Mollet sur une jambe. Augmente la difficulté et identifie les déséquilibres.',
 'legs', 'intermediate'),

('Glute Bridge', 'Pont fessier',
 'Lie on back, feet flat, lift hips toward ceiling. Targets glutes and hamstrings.',
 'Allongé sur le dos, pieds à plat, levez les hanches vers le plafond. Cible les fessiers et ischio-jambiers.',
 'legs', 'beginner'),

('Single Leg Glute Bridge', 'Pont fessier unipodal',
 'Glute bridge with one leg extended. Increases glute activation.',
 'Pont fessier avec une jambe étendue. Augmente l''activation des fessiers.',
 'legs', 'intermediate'),

('Step-up', 'Step-up',
 'Step onto elevated surface, drive through heel, step down. Functional leg strength.',
 'Montez sur une surface surélevée, poussez sur le talon, redescendez. Force fonctionnelle des jambes.',
 'legs', 'beginner'),

('Shrimp Squat', 'Squat crevette',
 'Single leg squat holding rear foot behind. Advanced single leg exercise.',
 'Squat sur une jambe en tenant le pied arrière derrière. Exercice avancé sur une jambe.',
 'legs', 'advanced');

-- ============================================
-- FULL BODY EXERCISES (8)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Burpee', 'Burpee',
 'From standing, drop to push-up, perform push-up, jump feet to hands, jump up with arms overhead.',
 'Debout, descendez en pompe, faites une pompe, sautez les pieds vers les mains, sautez bras en l''air.',
 'full_body', 'intermediate'),

('Bear Crawl', 'Marche de l''ours',
 'Crawl forward on hands and feet with knees hovering. Full body coordination and endurance.',
 'Rampez en avant sur les mains et les pieds avec les genoux au-dessus du sol. Coordination et endurance de tout le corps.',
 'full_body', 'beginner'),

('Inchworm', 'Chenille',
 'From standing, walk hands out to push-up position, walk feet to hands, stand. Stretches hamstrings.',
 'Debout, marchez les mains jusqu''à la position de pompe, marchez les pieds vers les mains, levez-vous. Étire les ischio-jambiers.',
 'full_body', 'beginner'),

('Jumping Jack', 'Jumping Jack',
 'Jump feet wide while raising arms overhead, jump back to start. Classic cardio movement.',
 'Sautez les pieds écartés en levant les bras, revenez au départ. Mouvement cardio classique.',
 'full_body', 'beginner'),

('High Knees', 'Montées de genoux',
 'Run in place bringing knees high toward chest. Cardio and hip flexor engagement.',
 'Courez sur place en amenant les genoux haut vers la poitrine. Cardio et engagement des fléchisseurs.',
 'full_body', 'beginner'),

('Squat Thrust', 'Squat thrust',
 'From standing, squat down, jump feet back to plank, jump feet to hands, stand. Burpee without push-up and jump.',
 'Debout, descendez en squat, sautez les pieds en planche, sautez les pieds vers les mains, levez-vous. Burpee sans pompe ni saut.',
 'full_body', 'intermediate'),

('Turkish Get-up', 'Relevé turc',
 'Complex movement from lying to standing while holding weight overhead. Full body coordination.',
 'Mouvement complexe de couché à debout en tenant un poids au-dessus. Coordination de tout le corps.',
 'full_body', 'advanced'),

('Sprawl', 'Sprawl',
 'Similar to burpee but kick legs back explosively and don''t do push-up. Wrestling/MMA movement.',
 'Similaire au burpee mais lancez les jambes en arrière explosif sans pompe. Mouvement de lutte/MMA.',
 'full_body', 'intermediate');

-- ============================================
-- ADDITIONAL CORE EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Crunches', 'Crunchs',
 'Lie on back with knees bent, curl shoulders off the ground. Classic abdominal isolation.',
 'Allongé sur le dos, genoux pliés, enroulez les épaules du sol. Isolation classique des abdominaux.',
 'core', 'beginner'),

('Reverse Crunch', 'Crunch inversé',
 'Lie on back, bring knees toward chest lifting hips off the ground. Targets lower abs.',
 'Allongé sur le dos, amenez les genoux vers la poitrine en décollant les hanches. Cible le bas des abdos.',
 'core', 'beginner'),

('Russian Twist', 'Rotation russe',
 'Seated with feet off the ground, rotate torso side to side. Works obliques and rotational strength.',
 'Assis pieds décollés du sol, tournez le torse de gauche à droite. Travaille les obliques et la rotation.',
 'core', 'intermediate'),

('Oblique Crunches', 'Crunchs obliques',
 'Side-lying crunch targeting the oblique muscles. Alternate sides for balance.',
 'Crunch allongé sur le côté ciblant les obliques. Alternez les côtés pour l''équilibre.',
 'core', 'beginner'),

('Cross-Body Crunch', 'Crunch croisé',
 'Crunch bringing opposite elbow to knee. Targets obliques with a twisting motion.',
 'Crunch en amenant le coude opposé au genou. Cible les obliques avec un mouvement de torsion.',
 'core', 'beginner'),

('Hanging Pike', 'Pike suspendu',
 'Hang from bar, raise straight legs to touch the bar. Extreme core strength exercise.',
 'Suspendu à une barre, levez les jambes tendues jusqu''à toucher la barre. Exercice de force extrême des abdos.',
 'core', 'advanced'),

('Tuck Crunch', 'Crunch groupé',
 'Simultaneously bring knees and shoulders together in a tucking motion. Full ab engagement.',
 'Amenez simultanément genoux et épaules l''un vers l''autre. Engagement complet des abdos.',
 'core', 'beginner'),

('Leg Pull-In', 'Tirage de jambes',
 'Seated on bench edge, extend legs out and pull knees to chest. Lower ab focus.',
 'Assis au bord d''un banc, étendez les jambes et ramenez les genoux à la poitrine. Focus bas des abdos.',
 'core', 'beginner'),

('Spider Crawl', 'Rampement araignée',
 'From plank position, bring knee to elbow on the same side while crawling forward.',
 'En position de planche, amenez le genou au coude du même côté en rampant vers l''avant.',
 'core', 'beginner'),

('Bent-Knee Hip Raise', 'Relevé de hanches genoux pliés',
 'Lie on back, raise hips off ground by contracting lower abs with knees bent.',
 'Allongé sur le dos, soulevez les hanches en contractant le bas des abdos, genoux pliés.',
 'core', 'beginner');

-- ============================================
-- ADDITIONAL BACK EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('V-Bar Pull-up', 'Traction prise en V',
 'Pull-up using a V-bar attachment for a neutral close grip. Great for back thickness.',
 'Traction avec une prise en V neutre et serrée. Excellent pour l''épaisseur du dos.',
 'back', 'intermediate'),

('Superman', 'Superman',
 'Lie face down, simultaneously raise arms and legs off the ground. Strengthens lower back.',
 'Allongé face au sol, levez simultanément bras et jambes du sol. Renforce le bas du dos.',
 'back', 'beginner'),

('Hyperextension', 'Hyperextension',
 'Bend forward at the hips and raise torso back to straight. Lower back strengthening exercise.',
 'Penchez-vous en avant au niveau des hanches et relevez le torse. Exercice de renforcement du bas du dos.',
 'back', 'intermediate');

-- ============================================
-- ADDITIONAL LEGS EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Flutter Kicks', 'Battements de jambes',
 'Lie on back, alternate raising each leg in a small kicking motion. Works hip flexors and lower abs.',
 'Allongé sur le dos, alternez de petits battements de jambes. Travaille les fléchisseurs et le bas des abdos.',
 'legs', 'beginner'),

('Glute Kickback', 'Extension fessier',
 'On all fours, extend one leg straight back and up. Isolates the glutes.',
 'À quatre pattes, étendez une jambe droite vers l''arrière et le haut. Isole les fessiers.',
 'legs', 'beginner'),

('Natural Glute Ham Raise', 'Relevé fessier-ischio naturel',
 'Kneel with feet anchored, lower torso forward under control. Extreme hamstring exercise.',
 'À genoux pieds ancrés, descendez le torse vers l''avant sous contrôle. Exercice extrême pour les ischio-jambiers.',
 'legs', 'intermediate'),

('Knee Tuck Jump', 'Saut genoux poitrine',
 'Jump vertically and tuck knees to chest at peak height. Explosive power exercise.',
 'Sautez verticalement et ramenez les genoux à la poitrine en haut. Exercice de puissance explosive.',
 'legs', 'beginner'),

('Split Jump', 'Fente sautée',
 'From lunge position, jump and switch legs in the air. Plyometric leg power.',
 'Depuis une position de fente, sautez et changez de jambe en l''air. Puissance plyométrique des jambes.',
 'legs', 'intermediate'),

('Bench Jump', 'Saut sur banc',
 'Jump onto an elevated surface with both feet, step down and repeat. Lower body power.',
 'Sautez sur une surface surélevée à pieds joints, redescendez et répétez. Puissance du bas du corps.',
 'legs', 'intermediate'),

('Standing Long Jump', 'Saut en longueur debout',
 'Jump forward as far as possible from a standing position. Tests explosive leg power.',
 'Sautez le plus loin possible depuis la position debout. Teste la puissance explosive des jambes.',
 'legs', 'beginner'),

('Star Jump', 'Saut étoile',
 'Jump spreading arms and legs into a star shape at peak height.',
 'Sautez en écartant bras et jambes en forme d''étoile au point le plus haut.',
 'legs', 'beginner'),

('Lateral Bound', 'Bond latéral',
 'Jump sideways from one leg to the other. Builds lateral power and stability.',
 'Sautez latéralement d''une jambe à l''autre. Développe la puissance latérale et la stabilité.',
 'legs', 'beginner');

-- ============================================
-- ADDITIONAL ARMS EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Body Tricep Press', 'Extension triceps au sol',
 'From plank position, lower forearms to the ground and press back up. Bodyweight tricep isolation.',
 'En position de planche, descendez les avant-bras au sol et remontez. Isolation des triceps au poids du corps.',
 'arms', 'beginner'),

('Body-Up', 'Body-up',
 'From forearm plank, explosively push up to full arm plank. Tricep and shoulder power.',
 'De la planche sur avant-bras, poussez explosif vers la planche bras tendus. Puissance triceps et épaules.',
 'arms', 'intermediate');

-- ============================================
-- ADDITIONAL CHEST EXERCISES (from free-exercise-db)
-- ============================================

INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty) VALUES
('Clock Push-Up', 'Pompe horloge',
 'Perform push-ups moving hands around in a clock pattern. Hits chest from all angles.',
 'Faites des pompes en déplaçant les mains dans un mouvement d''horloge. Travaille la poitrine sous tous les angles.',
 'chest', 'intermediate'),

('Single-Arm Push-Up', 'Pompe à un bras',
 'Push-up performed on one arm. Requires extreme strength and stability.',
 'Pompe effectuée sur un seul bras. Demande une force et une stabilité extrêmes.',
 'chest', 'advanced'),

('Push-Up to Side Plank', 'Pompe vers planche latérale',
 'Perform a push-up then rotate into a side plank. Combines chest and core work.',
 'Faites une pompe puis tournez en planche latérale. Combine travail des pectoraux et des abdos.',
 'chest', 'intermediate');

-- ============================================
-- SUMMARY
-- ============================================
-- Total exercises: 95
-- Chest: 13
-- Back: 13
-- Shoulders: 8
-- Arms: 10
-- Core: 22
-- Legs: 21
-- Full Body: 8
-- (Additional 27 exercises from free-exercise-db, Unlicense)
