-- Seed: Equipment-based exercises
-- Adds exercises for kettlebell, resistance_band, and additional pull_up_bar exercises
-- All bilingual (EN/FR)

-- ============================================================
-- KETTLEBELL EXERCISES (~15)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Kettlebell Swing', 'Swing kettlebell',
 'Explosive hip hinge swinging the kettlebell to shoulder height. Builds posterior chain power.',
 'Extension explosive des hanches en balançant le kettlebell à hauteur d''épaules. Développe la puissance de la chaîne postérieure.',
 'legs', 'beginner', 'kettlebell'),

('Goblet Squat', 'Squat goblet',
 'Squat holding a kettlebell at chest level. Great for learning squat form and building leg strength.',
 'Squat en tenant un kettlebell au niveau de la poitrine. Excellent pour apprendre la technique du squat et développer la force des jambes.',
 'legs', 'beginner', 'kettlebell'),

('Turkish Get-up', 'Relevé turc',
 'Rise from lying to standing while holding a kettlebell overhead. Full-body stability and mobility exercise.',
 'Passage de la position allongée à debout en tenant un kettlebell au-dessus de la tête. Exercice complet de stabilité et mobilité.',
 'full_body', 'advanced', 'kettlebell'),

('Kettlebell Clean & Press', 'Épaulé-jeté kettlebell',
 'Clean the kettlebell to rack position then press overhead. Combines power and pressing strength.',
 'Amenez le kettlebell en position rack puis poussez au-dessus de la tête. Combine puissance et force de poussée.',
 'shoulders', 'intermediate', 'kettlebell'),

('Kettlebell Snatch', 'Arraché kettlebell',
 'Swing the kettlebell from between the legs directly overhead in one motion. Explosive full-body exercise.',
 'Balancez le kettlebell entre les jambes directement au-dessus de la tête en un mouvement. Exercice explosif complet.',
 'full_body', 'advanced', 'kettlebell'),

('Kettlebell Windmill', 'Moulin kettlebell',
 'Hold kettlebell overhead while bending sideways to touch the floor. Improves shoulder stability and hip flexibility.',
 'Tenez le kettlebell au-dessus de la tête en vous penchant latéralement pour toucher le sol. Améliore la stabilité de l''épaule et la souplesse des hanches.',
 'core', 'intermediate', 'kettlebell'),

('Kettlebell Halo', 'Halo kettlebell',
 'Circle the kettlebell around your head. Excellent shoulder mobility and stability exercise.',
 'Faites tourner le kettlebell autour de votre tête. Excellent exercice de mobilité et stabilité des épaules.',
 'shoulders', 'beginner', 'kettlebell'),

('Kettlebell Figure 8', 'Figure 8 kettlebell',
 'Pass the kettlebell in a figure-8 pattern between and around the legs. Improves coordination and grip.',
 'Passez le kettlebell en dessinant un 8 entre et autour des jambes. Améliore la coordination et la prise.',
 'core', 'beginner', 'kettlebell'),

('Kettlebell Row', 'Rowing kettlebell',
 'Bent-over single-arm row with a kettlebell. Builds back thickness and grip strength.',
 'Rowing un bras penché en avant avec un kettlebell. Développe l''épaisseur du dos et la force de prise.',
 'back', 'beginner', 'kettlebell'),

('Kettlebell Goblet Lunge', 'Fente goblet kettlebell',
 'Forward or reverse lunge holding a kettlebell at chest level. Builds single-leg strength and balance.',
 'Fente avant ou arrière en tenant un kettlebell au niveau de la poitrine. Développe la force unilatérale et l''équilibre.',
 'legs', 'beginner', 'kettlebell'),

('Kettlebell Deadlift', 'Soulevé de terre kettlebell',
 'Hip hinge to lift one or two kettlebells from the floor. Fundamental posterior chain exercise.',
 'Flexion de hanches pour soulever un ou deux kettlebells du sol. Exercice fondamental de la chaîne postérieure.',
 'legs', 'beginner', 'kettlebell'),

('Kettlebell Thruster', 'Thruster kettlebell',
 'Combine a goblet squat with an overhead press in one fluid motion. High-intensity full-body exercise.',
 'Combinez un squat goblet avec un développé au-dessus de la tête en un mouvement fluide. Exercice complet haute intensité.',
 'full_body', 'intermediate', 'kettlebell'),

('Kettlebell Floor Press', 'Développé au sol kettlebell',
 'Press kettlebells from a lying position on the floor. Limits range of motion for shoulder-safe pressing.',
 'Poussez les kettlebells depuis une position allongée au sol. Limite l''amplitude pour un travail d''épaule sécuritaire.',
 'chest', 'beginner', 'kettlebell'),

('Kettlebell Renegade Row', 'Rowing renégat kettlebell',
 'In plank position on two kettlebells, row one at a time. Combines core stability with back work.',
 'En position de planche sur deux kettlebells, tirez un bras à la fois. Combine gainage et travail du dos.',
 'back', 'intermediate', 'kettlebell'),

('Kettlebell Farmers Walk', 'Marche du fermier kettlebell',
 'Walk while holding heavy kettlebells at your sides. Builds grip, core stability, and overall conditioning.',
 'Marchez en tenant des kettlebells lourds à vos côtés. Développe la prise, le gainage et le conditionnement général.',
 'full_body', 'beginner', 'kettlebell');


-- ============================================================
-- PULL-UP BAR EXERCISES (additional, beyond the ones updated from body_only)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Hanging Knee Raise', 'Relevé de genoux suspendu',
 'Hang from bar and raise knees to chest. Excellent lower ab exercise with grip work.',
 'Suspendez-vous à la barre et montez les genoux vers la poitrine. Excellent exercice pour les abdos inférieurs avec travail de prise.',
 'core', 'beginner', 'pull_up_bar'),

('Toes to Bar', 'Orteils à la barre',
 'Hang from bar and raise straight legs until toes touch the bar. Advanced core exercise.',
 'Suspendez-vous à la barre et montez les jambes tendues jusqu''à toucher la barre avec les orteils. Exercice abdominal avancé.',
 'core', 'advanced', 'pull_up_bar'),

('Skin the Cat', 'Tour du monde',
 'Hang from bar, tuck and rotate backwards through arms to full extension behind. Extreme shoulder mobility.',
 'Suspendez-vous, groupez-vous et tournez en arrière à travers les bras jusqu''à extension complète derrière. Mobilité extrême des épaules.',
 'shoulders', 'advanced', 'pull_up_bar'),

('Hanging Leg Raise', 'Relevé de jambes suspendu',
 'Hang from bar and raise straight legs to 90 degrees. Builds core strength and hip flexor endurance.',
 'Suspendez-vous à la barre et montez les jambes tendues à 90 degrés. Développe la force abdominale et l''endurance des fléchisseurs de hanches.',
 'core', 'intermediate', 'pull_up_bar'),

('Windshield Wiper', 'Essuie-glace suspendu',
 'Hang from bar with legs raised, rotate legs side to side like a windshield wiper. Advanced oblique work.',
 'Suspendu à la barre jambes levées, tournez les jambes de gauche à droite comme un essuie-glace. Travail avancé des obliques.',
 'core', 'advanced', 'pull_up_bar'),

('Dead Hang', 'Suspension passive',
 'Simply hang from the bar with straight arms. Builds grip endurance and decompresses the spine.',
 'Suspendez-vous simplement à la barre bras tendus. Développe l''endurance de prise et décompresse la colonne.',
 'back', 'beginner', 'pull_up_bar'),

('Active Hang', 'Suspension active',
 'Hang from bar and engage shoulders by pulling scapulae down and back. Builds scapular strength.',
 'Suspendez-vous à la barre et engagez les épaules en tirant les omoplates vers le bas et l''arrière. Développe la force scapulaire.',
 'back', 'beginner', 'pull_up_bar'),

('Typewriter Pull-up', 'Traction machine à écrire',
 'At the top of a pull-up, shift your body from side to side. Builds unilateral pulling strength.',
 'En haut d''une traction, déplacez votre corps de gauche à droite. Développe la force de traction unilatérale.',
 'back', 'advanced', 'pull_up_bar'),

('Hanging Oblique Knee Raise', 'Relevé de genoux oblique suspendu',
 'Hang from bar and raise knees to alternate sides. Targets obliques with hanging core work.',
 'Suspendez-vous à la barre et montez les genoux alternativement de chaque côté. Cible les obliques en suspension.',
 'core', 'intermediate', 'pull_up_bar'),

('Bar Muscle-up', 'Muscle-up à la barre',
 'Explosive pull-up transitioning above the bar into a straight bar dip. Ultimate calisthenics skill.',
 'Traction explosive transitionnant au-dessus de la barre vers un dips barre droite. Compétence ultime de callisthénie.',
 'full_body', 'advanced', 'pull_up_bar');


-- ============================================================
-- RESISTANCE BAND EXERCISES (~12)
-- ============================================================
INSERT INTO exercises (name_en, name_fr, description_en, description_fr, muscle_group, difficulty, equipment) VALUES

('Band Pull-apart', 'Écarté élastique',
 'Hold band at shoulder width and pull apart horizontally. Excellent for rear delts and posture.',
 'Tenez l''élastique à largeur d''épaules et écartez horizontalement. Excellent pour les deltoïdes postérieurs et la posture.',
 'shoulders', 'beginner', 'resistance_band'),

('Banded Squat', 'Squat avec élastique',
 'Squat with a resistance band around thighs or under feet. Adds resistance throughout the movement.',
 'Squat avec un élastique autour des cuisses ou sous les pieds. Ajoute de la résistance tout au long du mouvement.',
 'legs', 'beginner', 'resistance_band'),

('Band-Assisted Pull-up', 'Traction assistée élastique',
 'Loop band over pull-up bar and place foot in it for assistance. Helps build toward unassisted pull-ups.',
 'Accrochez l''élastique à la barre de traction et placez le pied dedans pour l''assistance. Aide à progresser vers les tractions sans aide.',
 'back', 'beginner', 'resistance_band'),

('Banded Push-up', 'Pompe avec élastique',
 'Perform push-ups with a band across the back for added resistance at the top.',
 'Effectuez des pompes avec un élastique dans le dos pour ajouter de la résistance en haut du mouvement.',
 'chest', 'intermediate', 'resistance_band'),

('Band Face Pull', 'Face pull élastique',
 'Pull band toward face with elbows high. Targets rear delts and external rotators for shoulder health.',
 'Tirez l''élastique vers le visage coudes hauts. Cible les deltoïdes postérieurs et les rotateurs externes pour la santé des épaules.',
 'shoulders', 'beginner', 'resistance_band'),

('Banded Lateral Walk', 'Marche latérale avec élastique',
 'Place band around ankles or knees and step sideways. Activates glute medius for hip stability.',
 'Placez l''élastique autour des chevilles ou des genoux et faites des pas latéraux. Active le moyen fessier pour la stabilité des hanches.',
 'legs', 'beginner', 'resistance_band'),

('Banded Good Morning', 'Good morning avec élastique',
 'Stand on band and loop behind neck, hinge at hips. Strengthens lower back and hamstrings.',
 'Tenez-vous sur l''élastique, passez-le derrière la nuque, fléchissez les hanches. Renforce le bas du dos et les ischio-jambiers.',
 'legs', 'beginner', 'resistance_band'),

('Banded Pallof Press', 'Pallof press avec élastique',
 'Anchor band at chest height, press out and resist rotation. Anti-rotation core exercise.',
 'Ancrez l''élastique à hauteur de poitrine, poussez devant vous et résistez à la rotation. Exercice anti-rotation du tronc.',
 'core', 'beginner', 'resistance_band'),

('Banded Bicep Curl', 'Curl biceps avec élastique',
 'Stand on band and curl handles up. Provides increasing resistance through the range of motion.',
 'Tenez-vous sur l''élastique et fléchissez les bras. Fournit une résistance croissante tout au long du mouvement.',
 'arms', 'beginner', 'resistance_band'),

('Banded Tricep Pushdown', 'Extension triceps avec élastique',
 'Anchor band overhead and push down to extend arms. Isolates triceps with constant tension.',
 'Ancrez l''élastique en hauteur et poussez vers le bas pour étendre les bras. Isole les triceps avec une tension constante.',
 'arms', 'beginner', 'resistance_band'),

('Banded Chest Fly', 'Écarté pectoral avec élastique',
 'Anchor band behind you and perform a fly motion. Targets chest with constant band tension.',
 'Ancrez l''élastique derrière vous et effectuez un mouvement d''écarté. Cible les pectoraux avec une tension constante.',
 'chest', 'beginner', 'resistance_band'),

('Banded Overhead Press', 'Développé militaire avec élastique',
 'Stand on band and press overhead. Progressive resistance through the pressing range.',
 'Tenez-vous sur l''élastique et poussez au-dessus de la tête. Résistance progressive tout au long de l''amplitude.',
 'shoulders', 'beginner', 'resistance_band');
