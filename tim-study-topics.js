/* Révisions originales, sans données personnelles ni questions d'évaluations enregistrées.
 * Chaque thème comporte une méthode, un exemple travaillé et 12 questions non notées.
 */
window.TIM_STUDY_TOPICS=[
 {
  "subject": "Mathématiques",
  "match": "triangles? semblable|agrandissement|reduction|thales|geometrie",
  "title": "Triangles semblables, Thalès et échelles",
  "terms": [
   [
    "Côtés homologues",
    "Côtés occupant la même position par rapport aux angles correspondants."
   ],
   [
    "Rapport",
    "Quotient de deux grandeurs exprimées dans des unités compatibles."
   ],
   [
    "Échelle",
    "Rapport entre une longueur représentée et la longueur réelle, dans la même unité."
   ],
   [
    "Coefficient d'agrandissement",
    "Rapport de la longueur image à la longueur initiale."
   ],
   [
    "Angle correspondant",
    "Angle situé à un sommet homologue dans deux figures."
   ]
  ],
  "method": [
   "Identifier les angles égaux et les côtés homologues avant de calculer.",
   "Pour une similitude, écrire k = longueur image ÷ longueur initiale avec les mêmes unités.",
   "Multiplier les longueurs par k, les aires par k². Pour Thalès, vérifier les alignements et le parallélisme avant d'utiliser les rapports.",
   "Rédiger une phrase justifiant la propriété utilisée puis vérifier l'unité."
  ],
  "example": "Un triangle de côtés 5, 7 et 8 cm est agrandi avec k = 1,4. Les nouvelles longueurs valent 7 ; 9,8 ; 11,2 cm. Une aire de 15 cm² devient 15 × 1,4² = 29,4 cm² ; les angles ne changent pas.",
  "questions": [
   [
    "Un segment de 15 cm devient 9 cm. Calcule k.",
    "0,6",
    "On divise la longueur image par la longueur de départ : 9 ÷ 15 = 0,6. Comme k est inférieur à 1, c'est une réduction."
   ],
   [
    "Une aire de 32 cm² subit une réduction de coefficient 0,25. Quelle est la nouvelle aire ?",
    "2 cm²",
    "Le coefficient des aires est k² = 0,0625. Donc 32 × 0,0625 = 2 cm²."
   ],
   [
    "Les côtés de deux triangles mesurent 4, 6, 9 cm et 6, 9, 13,5 cm. Sont-ils semblables ?",
    "Oui",
    "Les trois rapports sont 6/4 = 9/6 = 13,5/9 = 1,5. Les côtés homologues sont proportionnels."
   ],
   [
    "Deux triangles ont chacun des angles de 37° et 68°. Calcule le troisième angle.",
    "75°",
    "Dans tout triangle, la somme des angles est 180°. On calcule 180 − 37 − 68 = 75°."
   ],
   [
    "Un plan à l'échelle 1/200 représente un mur par 3,5 cm. Longueur réelle ?",
    "7 m",
    "3,5 × 200 = 700 cm. On divise par 100 pour convertir en mètres : 7 m."
   ],
   [
    "Un volume de 3 cm³ est agrandi avec k = 2. Quel est le volume final ?",
    "24 cm³",
    "Les volumes sont multipliés par k³ = 8. Ainsi 3 × 8 = 24 cm³."
   ],
   [
    "A, M, B et A, N, C sont alignés dans cet ordre. AM=4, AB=10, AN=6, AC=15. Que conclure ?",
    "(MN) et (BC) sont parallèles.",
    "AM/AB = 4/10 = 0,4 ; AN/AC = 6/15 = 0,4. Les alignements sont dans le même ordre : réciproque de Thalès."
   ],
   [
    "Dans une configuration de Thalès avec (MN)//(BC), AM=3, AB=12, BC=20. Calcule MN.",
    "5",
    "MN/BC = AM/AB = 3/12 = 1/4. Donc MN = 20 ÷ 4 = 5, dans la même unité."
   ],
   [
    "Deux triangles ont une même aire. Sont-ils nécessairement semblables ?",
    "Non",
    "Des triangles de formes différentes peuvent avoir la même aire. Il faut établir l'égalité des angles ou la proportionnalité des trois côtés."
   ],
   [
    "Un angle mesure 112° dans la figure initiale. Que devient-il pour k = 0,8 ?",
    "112°",
    "Une similitude conserve les mesures des angles. Seules les longueurs sont multipliées par k."
   ],
   [
    "Un côté de 21 cm correspond à un côté initial de 14 cm. Un autre côté initial de 8 cm devient combien ?",
    "12 cm",
    "k = 21/14 = 1,5. Le côté homologue mesure 8 × 1,5 = 12 cm."
   ],
   [
    "Un carré de côté 4 cm devient un carré de côté 10 cm. Calcule le rapport des aires.",
    "6,25",
    "Le rapport des longueurs vaut 10/4 = 2,5. Celui des aires vaut 2,5² = 6,25."
   ]
  ]
 },
 {
  "subject": "Mathématiques",
  "match": "equation|calcul litteral|automatism|factoris|developp|puissance|fraction|programme.*calcul",
  "title": "Calcul littéral et automatismes",
  "terms": [
   [
    "Distributivité",
    "k(a+b) = ka+kb ; permet de développer un produit."
   ],
   [
    "Équations équivalentes",
    "Équations qui possèdent le même ensemble de solutions."
   ],
   [
    "Exposant",
    "Nombre qui indique la puissance à laquelle une base est élevée."
   ],
   [
    "Inverse",
    "Pour a non nul, son inverse est 1/a."
   ],
   [
    "Solution",
    "Valeur qui vérifie l'égalité de l'équation."
   ]
  ],
  "method": [
   "Effectuer d'abord les opérations prioritaires et simplifier les fractions.",
   "Pour développer, multiplier chaque terme de la parenthèse ; pour factoriser, repérer un facteur commun.",
   "Dans une équation, appliquer la même opération aux deux membres.",
   "Contrôler le signe, puis vérifier la solution en remplaçant l'inconnue."
  ],
  "example": "Résoudre 4x − 7 = 13 : on ajoute 7 aux deux membres, 4x = 20, puis on divise par 4, x = 5. Vérification : 4 × 5 − 7 = 13.",
  "questions": [
   [
    "Résous 5x + 8 = 33.",
    "x = 5",
    "On soustrait 8 : 5x = 25. On divise par 5 : x = 5. Vérification : 25 + 8 = 33."
   ],
   [
    "Résous 7 − 2x = 15.",
    "x = −4",
    "On retire 7 aux deux membres : −2x = 8. La division par −2 donne x = −4."
   ],
   [
    "Développe 3(2x − 5).",
    "6x − 15",
    "On distribue 3 aux deux termes : 3 × 2x = 6x et 3 × (−5) = −15."
   ],
   [
    "Factorise 12x + 18.",
    "6(2x + 3)",
    "6 est un facteur commun : 12x = 6 × 2x et 18 = 6 × 3."
   ],
   [
    "Réduis 8a − 3 + 2a + 9.",
    "10a + 6",
    "On regroupe les termes de même nature : 8a + 2a = 10a et −3 + 9 = 6."
   ],
   [
    "Calcule (−3/5) × (10/9).",
    "−2/3",
    "Les signes donnent un produit négatif. On simplifie 10/5 = 2 et 3/9 = 1/3."
   ],
   [
    "Calcule 7/12 + 5/18.",
    "31/36",
    "Le dénominateur commun 36 donne 21/36 + 10/36 = 31/36."
   ],
   [
    "Calcule 10³ × 10⁻⁵.",
    "10⁻²",
    "Pour des puissances de même base, les exposants s'additionnent : 3 − 5 = −2."
   ],
   [
    "Calcule 2⁵ ÷ 2².",
    "8",
    "Les exposants se soustraient : 2³ = 8."
   ],
   [
    "Développe (x + 4)².",
    "x² + 8x + 16",
    "On applique (a+b)² = a²+2ab+b². Le terme double vaut 2 × x × 4."
   ],
   [
    "Un prix p augmente de 12 %. Donne le nouveau prix en fonction de p.",
    "1,12p",
    "Une hausse de 12 % ajoute 0,12p au prix initial : p + 0,12p = 1,12p."
   ],
   [
    "Le programme prend x, le multiplie par 3 puis retire 4. Quel résultat pour x=−2 ?",
    "−10",
    "Le programme correspond à 3x−4. On remplace x : 3×(−2)−4 = −6−4 = −10."
   ]
  ]
 },
 {
  "subject": "Anglais",
  "match": "superlatif|comparatif|comparaison|comparative|superlative|compare|beatles|présenter.*artiste",
  "title": "Comparer et employer le superlatif",
  "terms": [
   [
    "Comparative",
    "Comparatif : compare deux éléments (taller than, more interesting than)."
   ],
   [
    "Superlative",
    "Superlatif : situe un élément au degré le plus élevé ou le plus faible d'un ensemble."
   ],
   [
    "Than",
    "Que, dans une comparaison."
   ],
   [
    "The most",
    "Le plus, avec de nombreux adjectifs longs."
   ],
   [
    "Better / best",
    "Comparatif et superlatif irréguliers de good."
   ]
  ],
  "method": [
   "Déterminer s'il s'agit d'une comparaison entre deux éléments ou d'un élément dans un groupe.",
   "Adjectif court : -er + than ; superlatif : the + -est. Adjectif long : more ... than ; the most ...",
   "Pour certains adjectifs terminés par -y, transformer y en i : happy → happier → happiest.",
   "Vérifier les irréguliers : good → better → the best ; bad → worse → the worst."
  ],
  "example": "This song is shorter than that song. (Cette chanson est plus courte que cette chanson-là.) It is the shortest song on the album. (C'est la chanson la plus courte de l'album.)",
  "questions": [
   [
    "Complete: This track is ___ than the other one (long). / Complète avec « plus longue ».",
    "longer",
    "Long est court : on ajoute -er, puis than introduit le deuxième élément."
   ],
   [
    "Complete: It is ___ song on the album (short). / C'est la chanson la plus courte.",
    "the shortest",
    "On compare une chanson à toutes les autres du groupe : the + short + est."
   ],
   [
    "Translate: She is more confident than me. / Traduis la phrase.",
    "Elle est plus sûre d'elle que moi.",
    "More + confident marque le comparatif de supériorité ; than signifie que."
   ],
   [
    "Complete: This film is ___ than that one (interesting). / Plus intéressant.",
    "more interesting",
    "Interesting est un adjectif long : on emploie more, et non le suffixe -er."
   ],
   [
    "Complete: He is ___ player in the team (good). / Le meilleur joueur.",
    "the best",
    "Good est irrégulier : better au comparatif, the best au superlatif."
   ],
   [
    "Complete: Today is ___ than yesterday (bad). / Pire qu'hier.",
    "worse",
    "Le comparatif irrégulier de bad est worse, suivi de than."
   ],
   [
    "Write the superlative of happy. / Écris le superlatif de happy.",
    "the happiest",
    "On remplace y par i, puis ajoute -est et l'article the."
   ],
   [
    "Translate: This is the most difficult exercise. / Traduis.",
    "C'est l'exercice le plus difficile.",
    "The most + adjectif long exprime le superlatif ; difficult signifie difficile."
   ],
   [
    "Complete: My room is ___ as yours (big). / Aussi grande.",
    "as big",
    "L'égalité se construit as + adjectif + as : as big as."
   ],
   [
    "Correct: She is more tall than Tom. / Corrige le comparatif.",
    "She is taller than Tom.",
    "Tall est court : taller, pas more tall. Than introduit Tom."
   ],
   [
    "Translate: He is the youngest musician in the group. / Traduis.",
    "Il est le plus jeune musicien du groupe.",
    "Young est un adjectif court ; youngest est son superlatif."
   ],
   [
    "Complete: This song is ___ popular than the first one. / Moins populaire.",
    "less",
    "Less + adjectif + than exprime une comparaison d'infériorité."
   ]
  ]
 },
 {
  "subject": "Anglais",
  "match": "biograph|preterit|simple past|past tense|artist|career|presenter.*artiste",
  "title": "Biographie et prétérit",
  "terms": [
   [
    "Was born",
    "Est né(e), construction avec be au passé."
   ],
   [
    "Grew up",
    "A grandi ; prétérit de grow up."
   ],
   [
    "Became",
    "Est devenu(e) ; prétérit de become."
   ],
   [
    "Released",
    "A sorti ou publié (un album, par exemple)."
   ],
   [
    "Career",
    "Carrière professionnelle."
   ],
   [
    "Afterwards",
    "Par la suite, connecteur chronologique."
   ]
  ],
  "method": [
   "Relever les dates et classer les événements dans l'ordre.",
   "Utiliser le prétérit pour les actions terminées ; apprendre les formes irrégulières.",
   "Questions : did + sujet + base verbale ; négations : did not + base verbale. Be suit ses propres formes was/were.",
   "Construire des phrases complètes avec un connecteur de temps."
  ],
  "example": "In 2004, the fictional singer started piano lessons. Later, she wrote her first song. Did she play the guitar? No, she didn't. On raconte des événements fictifs achevés ; après did, on remet play à sa base.",
  "questions": [
   [
    "Complete: The singer ___ her first album in 2010 (release). / Complète au passé.",
    "released",
    "Release est régulier : le prétérit prend -d puisque le verbe se termine déjà par e."
   ],
   [
    "Complete: He ___ his first song at sixteen (write). / Il a écrit.",
    "wrote",
    "Write est irrégulier, write–wrote–written. Le prétérit est wrote."
   ],
   [
    "Translate: She grew up in a small town. / Traduis.",
    "Elle a grandi dans une petite ville.",
    "Grew up est le passé de grow up (grandir) ; small town signifie petite ville."
   ],
   [
    "Ask a question: He started in 2001. / Demande en quelle année il a commencé.",
    "When did he start?",
    "L'auxiliaire did porte le passé ; le verbe principal redevient start, sans -ed."
   ],
   [
    "Make negative: They played in London. / Mets à la forme négative.",
    "They didn't play in London.",
    "Did not/didn't porte le passé. Play reste à la base verbale."
   ],
   [
    "Complete: The musicians ___ tired after the concert (be). / Étaient fatigués.",
    "were",
    "Au prétérit de be, les sujets pluriels prennent were."
   ],
   [
    "Translate: Later, she became a producer. / Traduis.",
    "Plus tard, elle est devenue productrice.",
    "Later ordonne la biographie. Became est la forme passée irrégulière de become."
   ],
   [
    "Complete: He ___ two awards in 2018 (win). / A remporté.",
    "won",
    "Win est irrégulier : win–won–won. L'année précise situe le fait dans le passé."
   ],
   [
    "Correct: Did she wrote the song? / Corrige.",
    "Did she write the song?",
    "Après did, le verbe principal doit être à la base : write, pas wrote."
   ],
   [
    "Complete: In 1990, the band ___ in a small club (perform). / A joué.",
    "performed",
    "Perform est régulier, donc on ajoute -ed pour un événement achevé."
   ],
   [
    "Translate: At the beginning of his career. / Traduis.",
    "Au début de sa carrière.",
    "Beginning signifie début ; career signifie carrière ; his indique « sa » pour un possesseur masculin."
   ],
   [
    "Complete: She ___ born in 1992. / Elle est née en 1992.",
    "was",
    "Be born au passé avec she donne was born. On n'emploie pas did dans cette construction affirmative."
   ]
  ]
 },
 {
  "subject": "Anglais",
  "match": "musique|music|protest|reggae|rap|exposes|groups|chanson",
  "title": "Musique : comprendre et présenter un morceau",
  "terms": [
   [
    "Band",
    "Groupe de musiciens."
   ],
   [
    "Songwriter",
    "Auteur ou autrice de chansons."
   ],
   [
    "Chorus",
    "Refrain d'une chanson."
   ],
   [
    "Verse",
    "Couplet, dans le contexte d'une chanson."
   ],
   [
    "Message",
    "Idée exprimée par l'œuvre."
   ],
   [
    "Audience",
    "Public qui écoute ou regarde une performance."
   ]
  ],
  "method": [
   "Identifier le titre, le genre et l'artiste seulement si le support les indique.",
   "Distinguer ce que la chanson dit explicitement de ce que tu interprètes.",
   "Présenter le thème avec This song is about…, puis citer un indice du document.",
   "Expliquer le message avec The artist wants to… et relire sujet, verbe et complément."
  ],
  "example": "Exemple fictif : a song called Clean Water parle de pollution. This song is about water pollution. The artist wants to raise awareness. Ces phrases sont un modèle, pas le contenu d'un exposé absent.",
  "questions": [
   [
    "Translate: The band released a new song. / Traduis.",
    "Le groupe a sorti une nouvelle chanson.",
    "Band désigne le groupe musical ; released est au prétérit de release."
   ],
   [
    "What does chorus mean in a song? / Que signifie chorus ?",
    "Refrain",
    "Le chorus est la partie répétée, contrairement au verse, le couplet."
   ],
   [
    "Complete: This song is ___ friendship. / Cette chanson parle d'amitié.",
    "about",
    "La construction be about introduit le sujet de la chanson."
   ],
   [
    "Translate: The artist wants to raise awareness. / Traduis.",
    "L'artiste veut sensibiliser.",
    "Raise awareness est une expression qui signifie faire prendre conscience d'un problème."
   ],
   [
    "What does audience mean? / Que signifie audience ?",
    "Le public",
    "En anglais, audience désigne les personnes qui assistent à un spectacle ou écoutent."
   ],
   [
    "Complete: The singer ___ a song yesterday (write). / A écrit.",
    "wrote",
    "Write est irrégulier au prétérit : wrote. Yesterday indique un passé terminé."
   ],
   [
    "Translate: The lyrics describe a journey. / Traduis.",
    "Les paroles décrivent un voyage.",
    "Lyrics désigne les paroles ; journey signifie voyage ou parcours."
   ],
   [
    "Give two rhyming English words. / Donne deux mots anglais qui riment.",
    "night / light (exemple)",
    "Les sons finaux /aɪt/ sont identiques, ce qui produit une rime."
   ],
   [
    "Complete: The musicians were playing when the lights ___ out (go). / Les lumières se sont éteintes.",
    "went",
    "Went est un événement ponctuel au prétérit ; were playing décrit l'action en cours."
   ],
   [
    "Translate: The song criticizes violence. / Traduis.",
    "La chanson critique la violence.",
    "Criticize signifie critiquer ; avec the song au présent, on ajoute -s au verbe."
   ],
   [
    "What does songwriter mean? / Que signifie songwriter ?",
    "Auteur ou autrice de chansons",
    "Song + writer désigne la personne qui écrit les chansons."
   ],
   [
    "How do you say « Je pense que le message est important »? / Traduis en anglais.",
    "I think the message is important.",
    "I think introduit l'opinion ; le sujet the message est suivi de is et de l'adjectif important."
   ]
  ]
 },
 {
  "subject": "Espagnol",
  "match": "frida|kahlo|autorretrato|pintura|biograph|accident|tableau",
  "title": "Présenter une artiste et une œuvre",
  "terms": [
   [
    "La búsqueda",
    "La recherche."
   ],
   [
    "Entregar",
    "Remettre un travail."
   ],
   [
    "La puesta en común",
    "Mise en commun des réponses."
   ],
   [
    "El accidente",
    "L'accident."
   ],
   [
    "La obra",
    "L'œuvre."
   ],
   [
    "Después",
    "Après, ensuite."
   ],
   [
    "El retrato",
    "Le portrait."
   ],
   [
    "La exposición",
    "L'exposition ou l'exposé selon le contexte."
   ]
  ],
  "method": [
   "Identifier les informations présentes : identité, lieu, date, événements et œuvre.",
   "Employer nació pour la naissance et des verbes au passé pour raconter un événement achevé.",
   "Utiliser primero, después, más tarde pour organiser une biographie.",
   "Décrire l'image avec veo…, puis distinguer observation et interprétation."
  ],
  "example": "Exemple fictif : La pintora nació en 1980. Después, estudió arte. En el cuadro veo una casa azul. Cela signifie : la peintre est née en 1980, puis elle a étudié l'art ; dans le tableau je vois une maison bleue.",
  "questions": [
   [
    "Traduce: La pintora estudió arte. / Traduis.",
    "La peintre a étudié l'art.",
    "Pintora est le féminin de pintor. Estudió est le passé simple à la troisième personne."
   ],
   [
    "Completa: Ella ___ en 1990 (nacer). / Elle est née.",
    "nació",
    "Nacer se conjugue nació au passé simple, troisième personne du singulier."
   ],
   [
    "¿Qué significa entregar un trabajo? / Que signifie cette expression ?",
    "Remettre un travail",
    "Entregar exprime la remise à quelqu'un, par exemple au professeur."
   ],
   [
    "Traduce: En el cuadro veo flores. / Traduis.",
    "Dans le tableau, je vois des fleurs.",
    "Cuadro désigne une peinture ; veo est la première personne du présent de ver."
   ],
   [
    "¿Qué significa después? / Que signifie después ?",
    "Ensuite / après",
    "Ce connecteur indique qu'un événement arrive après un autre."
   ],
   [
    "Completa: El artista ___ un retrato (pintar, pasado). / L'artiste a peint.",
    "pintó",
    "Pintar est régulier en -ar ; la troisième personne au passé simple se termine par -ó."
   ],
   [
    "Traduce: un autorretrato. / Traduis.",
    "Un autoportrait",
    "Auto- renvoie à soi-même ; retrato signifie portrait."
   ],
   [
    "¿Qué significa la puesta en común? / Traduis.",
    "La mise en commun",
    "Poner en común signifie partager les informations et les résultats."
   ],
   [
    "Completa: La obra ___ interesante (ser, presente). / L'œuvre est intéressante.",
    "es",
    "Ser s'emploie pour une caractéristique ; la troisième personne est es."
   ],
   [
    "Traduce: ¿Dónde nació la artista? / Traduis.",
    "Où l'artiste est-elle née ?",
    "Dónde interroge sur le lieu et prend un accent ; nació renvoie à la naissance."
   ],
   [
    "¿Qué significa el accidente? / Traduis.",
    "L'accident",
    "Accidente est un nom masculin et son sens est proche du mot français."
   ],
   [
    "Traduce: Primero leo y después escribo. / Traduis.",
    "D'abord je lis et ensuite j'écris.",
    "Primero et después organisent les actions ; leo et escribo sont au présent."
   ]
  ]
 },
 {
  "subject": "Espagnol",
  "match": "conjugaison|verbes? irregulier|expression ecrite|interrogat|chica popular|present|adjectif",
  "title": "Conjugaison et expression écrite",
  "terms": [
   [
    "Yo",
    "Je, pronom de première personne."
   ],
   [
    "Tú",
    "Tu, pronom de deuxième personne."
   ],
   [
    "Tu",
    "Ton/ta, déterminant possessif sans accent."
   ],
   [
    "Vosotros",
    "Vous, au pluriel familier en Espagne."
   ],
   [
    "Vengo",
    "Je viens, présent irrégulier de venir."
   ],
   [
    "Pido",
    "Je demande, présent de pedir."
   ],
   [
    "Pongo",
    "Je mets, présent de poner."
   ]
  ],
  "method": [
   "Identifier le sujet, même si le pronom est omis.",
   "Choisir la terminaison selon le groupe du verbe et contrôler les changements de radical.",
   "Pour les questions, utiliser les mots interrogatifs accentués et les deux signes ¿ ?.",
   "Relire les accords du nom, de l'adjectif et du verbe."
  ],
  "example": "¿Dónde vives? Vivo en una ciudad pequeña. Le verbe vivir est conjugué à la deuxième personne dans la question et à la première dans la réponse. Ciudad est féminin : pequeña.",
  "questions": [
   [
    "Completa: Yo ___ a casa (venir). / Je viens à la maison.",
    "vengo",
    "Venir est irrégulier à la première personne : vengo, pas vieno."
   ],
   [
    "Completa: Nosotros ___ ayuda (pedir). / Nous demandons de l'aide.",
    "pedimos",
    "Au présent de pedir, le changement e→i ne touche pas nosotros."
   ],
   [
    "Completa: Tú ___ un libro (tener). / Tu as un livre.",
    "tienes",
    "Tener présente une diphtongue e→ie à tú : tienes."
   ],
   [
    "Completa: Yo ___ la mesa (poner). / Je mets la table.",
    "pongo",
    "Poner a une première personne irrégulière : pongo."
   ],
   [
    "Traduce: ¿Quién habla? / Traduis.",
    "Qui parle ?",
    "Quién est interrogatif et porte un accent. Habla est la troisième personne du présent de hablar."
   ],
   [
    "Completa: ___ tienes ___ cuaderno. / Tu as ton cahier.",
    "Tú tienes tu cuaderno.",
    "Tú avec accent est le pronom sujet, tu sans accent est le possessif."
   ],
   [
    "Completa: Ella ___ música (escuchar). / Elle écoute de la musique.",
    "escucha",
    "Les verbes réguliers en -ar prennent -a à la troisième personne du présent."
   ],
   [
    "Traduce: Somos amigos. / Traduis.",
    "Nous sommes amis.",
    "Somos est la première personne du pluriel de ser, utilisé ici pour l'identité."
   ],
   [
    "Completa: Me ___ los deportes (gustar). / J'aime les sports.",
    "gustan",
    "Avec gustar, le sujet grammatical est los deportes, au pluriel ; le verbe devient gustan."
   ],
   [
    "Corrige: una chica alto. / Corrige l'accord.",
    "una chica alta",
    "Chica est un nom féminin singulier. L'adjectif alto devient alta."
   ],
   [
    "Completa: ¿___ te llamas? / Comment t'appelles-tu ?",
    "Cómo",
    "Cómo demande la manière ou, ici, le prénom ; le mot interrogatif porte un accent."
   ],
   [
    "Completa: Yo ___ el libro (conocer). / Je connais le livre.",
    "conozco",
    "Conocer prend -zco à la première personne du présent : conozco."
   ]
  ]
 },
 {
  "subject": "Français",
  "match": "phrase complexe|subordonn|participe passe|accords pp|grammaire|plus.que.parfait|subjonctif",
  "title": "Phrase complexe et accords verbaux",
  "terms": [
   [
    "Verbe conjugué",
    "Verbe portant les marques de mode, temps et personne."
   ],
   [
    "Proposition principale",
    "Proposition à laquelle une subordonnée est rattachée."
   ],
   [
    "Subordonnée relative",
    "Proposition introduite par un pronom relatif qui complète un antécédent."
   ],
   [
    "Subordonnée conjonctive",
    "Proposition introduite par une conjonction de subordination."
   ],
   [
    "COD",
    "Complément d'objet direct, construit sans préposition dans son emploi habituel."
   ],
   [
    "Auxiliaire",
    "Verbe avoir ou être employé pour former un temps composé."
   ]
  ],
  "method": [
   "Souligner les verbes conjugués et délimiter leurs propositions.",
   "Repérer le mot de liaison : pronom relatif, conjonction ou simple ponctuation.",
   "Pour le participe passé, identifier l'auxiliaire : avec être, généralement accord avec le sujet ; avec avoir, accord avec le COD placé avant.",
   "Justifier l'analyse avec un exemple et vérifier les cas particuliers."
  ],
  "example": "Les lettres que j'ai écrites sont longues. La relative « que j'ai écrites » complète « les lettres ». Le COD que renvoie aux lettres et précède le participe employé avec avoir : écrites.",
  "questions": [
   [
    "Dans « Je lis pendant que tu écris », identifie les verbes conjugués.",
    "lis et écris",
    "Chaque verbe conjugué appartient ici à une proposition : Je lis / pendant que tu écris."
   ],
   [
    "Dans « Le livre que tu lis est passionnant », relève la relative.",
    "que tu lis",
    "Que introduit une relative qui complète l'antécédent le livre."
   ],
   [
    "Dans « Il pleut, je reste », quel est le lien entre les propositions ?",
    "Juxtaposition",
    "La virgule relie les deux propositions sans conjonction."
   ],
   [
    "Dans « Je rentre car il est tard », quel est le lien ?",
    "Coordination",
    "Car est une conjonction de coordination exprimant une cause."
   ],
   [
    "Accorde : « Les filles sont parti... »",
    "parties",
    "Avec être, le participe passé s'accorde ici avec le sujet féminin pluriel les filles."
   ],
   [
    "Accorde : « Les pommes que j'ai mangé... »",
    "mangées",
    "Le COD que renvoie aux pommes et précède le participe passé employé avec avoir."
   ],
   [
    "Accorde : « J'ai mangé... des pommes. »",
    "mangé",
    "Le COD des pommes suit le verbe. Avec avoir, on n'accorde pas dans ce cas."
   ],
   [
    "Identifie le temps : « Nous avions fini. »",
    "Plus-que-parfait",
    "Avions est l'auxiliaire avoir à l'imparfait ; fini est le participe passé."
   ],
   [
    "Réunis avec une subordonnée de cause : « Je travaille. Je veux réussir. »",
    "Je travaille parce que je veux réussir.",
    "Parce que introduit une proposition subordonnée circonstancielle de cause."
   ],
   [
    "Conjugue : « Il faut que tu (être) prudent. »",
    "sois",
    "Il faut que exprime une nécessité et appelle le subjonctif présent de être : sois."
   ],
   [
    "Identifie le COD : « Elle regarde les étoiles. »",
    "les étoiles",
    "Elle regarde quoi ? Les étoiles. Le complément est directement construit avec le verbe."
   ],
   [
    "Réécris au plus-que-parfait : « Ils arrivent. »",
    "Ils étaient arrivés.",
    "Arriver se conjugue avec être ; étaient à l'imparfait + arrivés accordé au sujet masculin pluriel."
   ]
  ]
 },
 {
  "subject": "Français",
  "match": "argument|ironie|montesquieu|image|these|persuad",
  "title": "Argumentation et ironie",
  "terms": [
   [
    "Ironie",
    "Procédé qui fait entendre une intention différente du sens littéral, souvent pour critiquer."
   ],
   [
    "Antiphrase",
    "Expression du contraire de ce que l'on veut faire comprendre, dans un contexte qui révèle l'intention."
   ],
   [
    "Convaincre",
    "Faire adhérer par des raisons et des preuves."
   ],
   [
    "Persuader",
    "Faire adhérer en mobilisant aussi les émotions et la sensibilité."
   ],
   [
    "Cible de la critique",
    "Personne, comportement ou idée que l'auteur remet en question."
   ]
  ],
  "method": [
   "Identifier le thème puis la thèse soutenue ou critiquée.",
   "Repérer les arguments et distinguer l'exemple qui illustre une idée.",
   "Pour l'ironie, comparer sens littéral, contexte et intention ; ne pas supposer que toute phrase est ironique.",
   "Dans une image, décrire les éléments visibles avant d'interpréter le message."
  ],
  "example": "Exemple inventé : devant une cour jonchée de déchets, quelqu'un dit « Quelle propreté exemplaire ! ». Le contexte contredit le compliment ; l'antiphrase critique le manque de propreté.",
  "questions": [
   [
    "Dans « Il faut protéger les forêts car elles abritent des espèces », quelle est la thèse ?",
    "Il faut protéger les forêts.",
    "La thèse est la position défendue. La proposition introduite par car apporte une raison."
   ],
   [
    "Dans la même phrase, quel est l'argument ?",
    "Les forêts abritent des espèces.",
    "L'argument justifie pourquoi il faut protéger les forêts."
   ],
   [
    "Un élève dit « Bravo ! » à quelqu'un qui vient de casser volontairement une vitre. Quel procédé peut être utilisé ?",
    "L'ironie / l'antiphrase",
    "Le contexte contredit le sens littéral du compliment ; la parole peut exprimer un reproche."
   ],
   [
    "Différencie thème et thèse.",
    "Le thème est le sujet ; la thèse est l'opinion défendue.",
    "Une argumentation peut traiter du même thème tout en défendant des thèses opposées."
   ],
   [
    "Donne un connecteur de conséquence.",
    "Donc / par conséquent",
    "Ces connecteurs introduisent un résultat qui découle d'une idée précédente."
   ],
   [
    "« Par exemple, un trajet à vélo évite certains déplacements en voiture. » Quel rôle ?",
    "Illustrer un argument",
    "Un exemple est un cas concret qui rend une idée générale plus compréhensible."
   ],
   [
    "Une image montre un robinet qui fuit et un réservoir vide. Que faut-il faire avant d'interpréter ?",
    "Décrire les éléments visibles.",
    "La description fournit des indices vérifiables ; l'interprétation doit s'appuyer sur eux."
   ],
   [
    "Donne un argument en faveur de la lecture.",
    "La lecture enrichit le vocabulaire (exemple).",
    "Une raison justifie la thèse ; elle peut être renforcée par un exemple de mots découverts dans un livre."
   ],
   [
    "Donne un connecteur d'opposition.",
    "Mais / cependant",
    "Ces mots introduisent une idée opposée ou une nuance."
   ],
   [
    "Pourquoi l'ironie est-elle parfois difficile à comprendre ?",
    "Le sens voulu diffère du sens littéral.",
    "Il faut tenir compte du contexte, du ton et des indices du texte."
   ],
   [
    "Quelle différence entre convaincre et persuader ?",
    "Convaincre utilise des raisons ; persuader mobilise aussi les émotions.",
    "Les deux cherchent l'adhésion, mais leurs moyens peuvent différer."
   ],
   [
    "Rédige une phrase qui réfute l'idée « Lire est inutile ».",
    "Lire développe notamment le vocabulaire et la compréhension.",
    "Une réfutation doit répondre à la thèse contestée avec un argument pertinent, pas seulement dire non."
   ]
  ]
 },
 {
  "subject": "Français",
  "match": "kafka|joueur d.echecs|rhinoceros|metamorphose|recit|narrateur|point de vue|echecs",
  "title": "Lire un récit et justifier une interprétation",
  "terms": [
   [
    "Focalisation interne",
    "Le récit donne accès aux perceptions ou pensées d'un personnage."
   ],
   [
    "Focalisation externe",
    "Le récit rapporte ce qui est observable, sans accès direct aux pensées."
   ],
   [
    "Focalisation zéro",
    "Le narrateur dispose d'informations dépassant celles d'un personnage particulier."
   ],
   [
    "Transformation",
    "Changement d'état ou de forme d'un personnage ou d'une situation."
   ],
   [
    "Indice textuel",
    "Élément précis du texte permettant de justifier une analyse."
   ]
  ],
  "method": [
   "Identifier qui raconte et de qui il est question.",
   "Repérer les informations auxquelles le lecteur a accès : gestes, perceptions ou pensées.",
   "Distinguer la description du passage de son interprétation.",
   "Citer un indice du texte disponible ; ne jamais inventer une citation d'une œuvre."
  ],
  "example": "Extrait fictif : « Lina entendit un bruit. Elle se demanda si la porte était ouverte. » Le narrateur est à la troisième personne ; le lecteur a accès à la perception et à la pensée de Lina, ce qui indique une focalisation interne sur elle.",
  "questions": [
   [
    "Dans « Je traversai le jardin », à quelle personne le récit est-il raconté ?",
    "Première personne",
    "Le pronom je désigne celui qui raconte et accomplit l'action."
   ],
   [
    "Dans « Il se demandait s'il était seul », à quoi le lecteur a-t-il accès ?",
    "À la pensée du personnage.",
    "Le verbe se demandait donne accès à son questionnement intérieur."
   ],
   [
    "Différencie auteur et narrateur.",
    "L'auteur écrit l'œuvre ; le narrateur raconte l'histoire.",
    "Un narrateur peut être inventé et ne représente pas nécessairement l'auteur."
   ],
   [
    "Dans « Elle ferma la porte et sortit », quel indice renseigne le lecteur ?",
    "Ses actions visibles.",
    "Les verbes ferma et sortit décrivent des gestes, sans révéler ses pensées."
   ],
   [
    "Que signifie focalisation interne ?",
    "Perceptions ou pensées d'un personnage accessibles au lecteur.",
    "Le lecteur découvre la situation à travers ce que le personnage perçoit ou sait."
   ],
   [
    "Pourquoi une citation doit-elle être exacte ?",
    "Pour justifier l'analyse à partir du texte réel.",
    "Une citation inventée ne constitue pas un indice textuel valable."
   ],
   [
    "Dans « Paul tremblait de peur », quel sentiment est exprimé ?",
    "La peur",
    "L'expression de peur nomme directement le sentiment ; tremblait en décrit un signe."
   ],
   [
    "Une phrase à la troisième personne donne-t-elle toujours une focalisation externe ?",
    "Non",
    "Un narrateur à la troisième personne peut avoir accès aux pensées d'un personnage."
   ],
   [
    "Que signifie métamorphose ?",
    "Transformation importante de la forme ou de l'état.",
    "Le terme désigne un changement profond, réel ou fictif selon le contexte."
   ],
   [
    "Donne un exemple fictif de perception.",
    "Elle aperçut une lumière derrière la fenêtre.",
    "Aperçut est un verbe de perception visuelle."
   ],
   [
    "Quel est le rôle d'un indice textuel ?",
    "Appuyer une interprétation.",
    "Il permet de relier une affirmation à un élément vérifiable du passage."
   ],
   [
    "Que faire si le texte intégral d'une œuvre n'est pas disponible ?",
    "S'appuyer sur l'extrait accessible et signaler la limite.",
    "Il faut distinguer le texte effectivement lu des connaissances générales ou hypothèses."
   ]
  ]
 },
 {
  "subject": "Histoire-géographie",
  "match": "espace.*productif|espaces.*productifs|filiere|laitiere|industri|agricol|secteur|services",
  "title": "Les espaces productifs et les filières",
  "terms": [
   [
    "Filière",
    "Ensemble des activités et acteurs liés à un produit, de la ressource à la commercialisation."
   ],
   [
    "Acteur économique",
    "Personne ou organisation participant à la production, aux échanges ou à la consommation."
   ],
   [
    "Flux",
    "Déplacement de personnes, marchandises, capitaux ou informations."
   ],
   [
    "Infrastructure",
    "Équipement permettant une activité, par exemple une route, un port ou un réseau."
   ],
   [
    "Aménagement",
    "Transformation ou équipement d'un territoire pour répondre à des besoins."
   ]
  ],
  "method": [
   "Localiser l'espace étudié et identifier son activité principale.",
   "Classer les activités : ressources, transformation ou services.",
   "Relier les acteurs aux aménagements et aux flux.",
   "Expliquer les effets économiques et environnementaux en donnant un exemple."
  ],
  "example": "Une filière de jus de pomme relie le verger (primaire), l'usine de transformation (secondaire), le transport et la vente (tertiaire). Des routes relient ces activités ; la consommation d'eau et l'énergie constituent des enjeux.",
  "questions": [
   [
    "Un verger qui produit des pommes relève de quel secteur ?",
    "Primaire",
    "Il exploite directement une ressource agricole, avant transformation."
   ],
   [
    "Une usine de fabrication de bouteilles relève de quel secteur ?",
    "Secondaire",
    "Elle transforme des matières premières en biens manufacturés."
   ],
   [
    "Un entrepôt de distribution fournit surtout quel type d'activité ?",
    "Tertiaire",
    "La logistique est une activité de service, liée à la distribution des marchandises."
   ],
   [
    "Pourquoi des entreprises se regroupent-elles dans une zone industrielle ?",
    "Pour bénéficier d'infrastructures et de connexions communes.",
    "La proximité des axes, services et fournisseurs facilite l'organisation de la production."
   ],
   [
    "Donne trois étapes d'une filière de pain.",
    "Culture du blé, transformation en farine/pain, distribution.",
    "La filière relie production agricole, transformation et commercialisation."
   ],
   [
    "Quel flux circule sur une route entre un port et une usine ?",
    "Des marchandises, par exemple.",
    "Un flux décrit un déplacement ; ici, les camions transportent des biens."
   ],
   [
    "Donne un exemple d'acteur public d'un espace productif.",
    "Une commune ou une région.",
    "Une collectivité peut aménager une zone d'activité ou financer des infrastructures."
   ],
   [
    "Quel aménagement permet de transporter de gros volumes de marchandises par mer ?",
    "Un port.",
    "Un port accueille les navires et organise le chargement, le déchargement et la connexion terrestre."
   ],
   [
    "Pourquoi une entreprise cherche-t-elle à être proche de ses fournisseurs ?",
    "Pour réduire certains délais et coûts de transport.",
    "La distance influence les flux de marchandises et l'organisation logistique."
   ],
   [
    "Donne un enjeu environnemental lié à l'agriculture.",
    "Préservation de l'eau ou des sols.",
    "La production peut consommer des ressources et modifier les milieux ; il faut gérer ces effets."
   ],
   [
    "Quelle différence entre un bien et un service ?",
    "Un bien est un produit ; un service est une prestation.",
    "Une machine est un bien matériel ; le transport d'une personne est une prestation de service."
   ],
   [
    "Explique pourquoi une filière peut associer les trois secteurs.",
    "Elle relie ressource, transformation et prestations de distribution.",
    "Chaque activité participe à la production finale, mais intervient à une étape différente."
   ]
  ]
 },
 {
  "subject": "Histoire-géographie",
  "match": "nazie|nazisme|entre.deux.guerres|totalitaire|front populaire|matignon|stalin|antisemit|193[3-9]",
  "title": "L'entre-deux-guerres : régimes et France des années 1930",
  "terms": [
   [
    "Dictature",
    "Régime concentrant le pouvoir, sans véritable pluralisme ni garanties démocratiques."
   ],
   [
    "Parti unique",
    "Parti qui monopolise légalement ou de fait le pouvoir politique."
   ],
   [
    "Culte de la personnalité",
    "Valorisation organisée et excessive d'un dirigeant."
   ],
   [
    "Grève",
    "Arrêt collectif du travail pour défendre des revendications."
   ],
   [
    "Congés payés",
    "Périodes de vacances durant lesquelles le salaire est maintenu."
   ],
   [
    "Crise économique",
    "Période de forte perturbation de l'activité économique."
   ]
  ],
  "method": [
   "Dater les faits et distinguer les pays et les régimes.",
   "Définir les notions : démocratie, dictature, propagande, antisémitisme.",
   "Relier événements, acteurs et conséquences ; ne pas confondre les accords de Matignon et les lois sociales.",
   "Construire un paragraphe avec une idée, un exemple historique et une justification."
  ],
  "example": "En France, la victoire électorale du Front populaire en 1936 est suivie de grèves. Les accords de Matignon concernent notamment les salaires et les droits syndicaux ; les lois sociales de juin 1936 instaurent notamment les congés payés et la semaine de 40 heures.",
  "questions": [
   [
    "En quelle année le Front populaire gagne-t-il les élections législatives françaises ?",
    "1936",
    "La coalition remporte les élections d'avril-mai 1936, avant les grèves et les réformes sociales."
   ],
   [
    "Quelle différence entre une démocratie pluraliste et un régime totalitaire ?",
    "Libertés et pluralisme contre contrôle de la société et suppression des oppositions.",
    "Le régime totalitaire cherche à contrôler l'ensemble de la société, au-delà du seul pouvoir politique."
   ],
   [
    "À quoi sert la propagande dans un régime autoritaire ?",
    "À influencer l'opinion et soutenir le régime.",
    "Elle utilise les médias et les représentations publiques pour imposer un message."
   ],
   [
    "Que signifie antisémitisme ?",
    "Hostilité ou discrimination envers les personnes juives.",
    "C'est une forme de préjugé et de haine, dont les régimes antisémites peuvent faire une politique."
   ],
   [
    "Quel événement économique mondial débute en 1929 ?",
    "Le krach boursier de Wall Street, suivi de la Grande Dépression.",
    "Le krach de 1929 précède une crise économique majeure qui touche de nombreux pays."
   ],
   [
    "Donne un exemple de réforme sociale française de juin 1936.",
    "Deux semaines de congés payés ou la semaine de 40 heures.",
    "Ces réformes sont introduites par des lois du Front populaire, distinctes des accords de Matignon."
   ],
   [
    "Que désigne le pluralisme politique ?",
    "La possibilité d'existence et de compétition de plusieurs courants et partis.",
    "Le pluralisme permet l'expression de désaccords politiques dans un cadre démocratique."
   ],
   [
    "En quelle année Hitler est-il nommé chancelier allemand ?",
    "1933",
    "La nomination intervient le 30 janvier 1933 ; les nazis mettent ensuite en place une dictature."
   ],
   [
    "À quoi correspondent les lois de Nuremberg de 1935 ?",
    "À des lois antisémites qui excluent notamment les Juifs de la citoyenneté allemande et interdisent certains mariages.",
    "Ces lois institutionnalisent la discrimination raciale antisémite dans l'Allemagne nazie."
   ],
   [
    "Pourquoi une grève peut-elle mener à une négociation ?",
    "Elle exprime des revendications collectives et exerce une pression sur les employeurs.",
    "Les représentants des travailleurs et des employeurs peuvent alors discuter de leurs conditions."
   ],
   [
    "Qu'est-ce qu'un culte de la personnalité ?",
    "La glorification organisée d'un dirigeant.",
    "Il vise à renforcer l'autorité du chef et à présenter son pouvoir comme incontestable."
   ],
   [
    "Quelle différence entre cause et conséquence dans une analyse historique ?",
    "La cause explique pourquoi un fait se produit ; la conséquence en est un effet.",
    "Il faut établir le lien à partir d'éléments historiques précis et ne pas inverser leur ordre."
   ]
  ]
 },
 {
  "subject": "EMC",
  "match": "emc|citoyen|laicite|liberte|democratie|discrimination|egalite",
  "title": "Citoyenneté, droits et principes républicains",
  "terms": [
   [
    "Droit",
    "Possibilité ou garantie reconnue par une règle juridique."
   ],
   [
    "Devoir",
    "Obligation liée aux règles de la vie collective."
   ],
   [
    "Liberté de conscience",
    "Liberté d'avoir ou non une conviction philosophique ou religieuse."
   ],
   [
    "Neutralité de l'État",
    "Principe selon lequel les autorités publiques ne favorisent aucune conviction religieuse."
   ],
   [
    "Respect d'autrui",
    "Reconnaissance de la dignité et des droits des autres."
   ]
  ],
  "method": [
   "Identifier le principe ou le droit concerné par la situation.",
   "Distinguer les opinions personnelles des règles communes.",
   "Examiner les droits de chacun et les limites prévues par la loi.",
   "Justifier sa réponse sans jugement sur les personnes."
  ],
  "example": "Deux élèves ont des convictions différentes. La liberté de conscience protège le choix de chacun ; le respect d'autrui implique de ne pas discriminer l'autre. Les règles communes s'appliquent à tous.",
  "questions": [
   [
    "Que signifie la liberté de conscience ?",
    "Le droit d'avoir ou non des convictions.",
    "Elle protège les choix de conscience, qu'ils soient religieux ou non."
   ],
   [
    "Quel principe exige que l'État ne privilégie aucune religion ?",
    "La laïcité / neutralité de l'État.",
    "La laïcité garantit la liberté de conscience et la neutralité publique."
   ],
   [
    "Donne un exemple de devoir citoyen.",
    "Respecter la loi (exemple).",
    "Les règles communes permettent la coexistence des droits et libertés."
   ],
   [
    "Pourquoi la discrimination est-elle contraire à l'égalité ?",
    "Elle traite défavorablement une personne selon un critère interdit.",
    "L'égalité des droits interdit ce type de distinction injustifiée."
   ],
   [
    "Que signifie fraternité ?",
    "Solidarité et entraide entre les personnes.",
    "Ce principe fait partie de la devise de la République française."
   ],
   [
    "La liberté d'expression signifie-t-elle que tout propos est autorisé ?",
    "Non.",
    "La liberté d'expression est protégée mais comporte des limites fixées par la loi, notamment pour certains propos portant atteinte aux droits d'autrui."
   ],
   [
    "Donne la devise de la République française.",
    "Liberté, Égalité, Fraternité.",
    "Ces trois principes expriment des valeurs républicaines."
   ],
   [
    "Pourquoi faut-il respecter une opinion différente ?",
    "Parce que chacun bénéficie notamment de la liberté de conscience et d'expression.",
    "Le désaccord n'autorise pas les insultes ou les discriminations."
   ],
   [
    "Que signifie démocratie représentative ?",
    "Les citoyens élisent des représentants chargés d'exercer des responsabilités politiques.",
    "L'élection est un moyen de participation et de représentation politique."
   ],
   [
    "Un droit peut-il être limité par la loi pour protéger autrui ?",
    "Oui, dans des conditions prévues par le droit.",
    "L'exercice des libertés doit être concilié avec d'autres droits et l'intérêt général."
   ],
   [
    "Que faut-il distinguer entre un fait et une opinion ?",
    "Un fait est vérifiable ; une opinion exprime un jugement.",
    "La distinction permet d'argumenter en s'appuyant sur des éléments contrôlables."
   ],
   [
    "Quel comportement favorise un débat démocratique ?",
    "Écouter, argumenter et respecter les interlocuteurs.",
    "Un échange contradictoire repose sur le pluralisme et le respect des personnes."
   ]
  ]
 },
 {
  "subject": "Physique-chimie",
  "match": "acidite|ph|equation.*reaction|transformation chimique|reaction|atome|molecule|ion",
  "title": "Atomes, ions, pH et transformations chimiques",
  "terms": [
   [
    "Charge électrique",
    "Grandeur pouvant être positive, négative ou nulle."
   ],
   [
    "Indice chimique",
    "Petit nombre après un symbole : il indique le nombre d'atomes dans la formule."
   ],
   [
    "Solution aqueuse",
    "Mélange homogène dont le solvant est l'eau."
   ],
   [
    "Neutralité électrique",
    "État où la somme des charges est nulle."
   ],
   [
    "Conservation des atomes",
    "Les atomes se réorganisent au cours d'une transformation chimique sans être créés ni détruits."
   ]
  ],
  "method": [
   "Lire chaque formule en distinguant indice et coefficient.",
   "Identifier les réactifs à gauche et les produits à droite.",
   "Équilibrer uniquement les coefficients et compter les atomes de chaque élément.",
   "Pour un ion, relier la charge au gain ou à la perte d'électrons ; pour le pH, situer la valeur par rapport à 7."
  ],
  "example": "Équilibrer CH₄ + O₂ → CO₂ + H₂O : C est déjà équilibré ; 4 H imposent 2 H₂O. À droite il y a alors 4 O, donc 2 O₂ à gauche. Résultat : CH₄ + 2 O₂ → CO₂ + 2 H₂O.",
  "questions": [
   [
    "Une solution a un pH de 2,5. Est-elle acide, neutre ou basique ?",
    "Acide",
    "À température ambiante, une solution aqueuse de pH inférieur à 7 est acide."
   ],
   [
    "Combien d'atomes d'oxygène dans 3 molécules de CO₂ ?",
    "6",
    "Chaque CO₂ contient 2 O. Le coefficient 3 multiplie la formule entière : 3×2 = 6."
   ],
   [
    "Un atome neutre gagne un électron. Quelle est la charge de l'ion ?",
    "Négative, −1 charge élémentaire.",
    "Un électron porte une charge négative ; le gain rend l'ion négatif."
   ],
   [
    "Équilibre N₂ + H₂ → NH₃.",
    "N₂ + 3 H₂ → 2 NH₃",
    "À gauche et à droite : 2 N et 6 H. On ajuste les coefficients sans changer les indices."
   ],
   [
    "Équilibre Mg + O₂ → MgO.",
    "2 Mg + O₂ → 2 MgO",
    "O₂ possède 2 O ; 2 MgO donnent 2 O et nécessitent 2 Mg."
   ],
   [
    "Combien d'atomes d'hydrogène dans 2 H₂SO₄ ?",
    "4",
    "Une formule H₂SO₄ contient deux H. Le coefficient 2 multiplie ce nombre par 2."
   ],
   [
    "Une solution de pH 10 est-elle basique ?",
    "Oui",
    "À température ambiante, le pH est supérieur à 7."
   ],
   [
    "Que représente un coefficient devant H₂O ?",
    "Le nombre relatif de molécules ou de moles de H₂O.",
    "Le coefficient multiplie la formule entière ; il ne modifie pas la composition de la molécule."
   ],
   [
    "Quelle différence entre réactif et produit ?",
    "Le réactif est consommé ; le produit se forme.",
    "Dans une équation, les réactifs sont à gauche et les produits à droite."
   ],
   [
    "Un atome perd deux électrons. Quel est son ion ?",
    "Un cation de charge +2.",
    "La perte de deux charges négatives donne un excès de deux charges positives."
   ],
   [
    "Un système fermé contient 25 g de réactifs. Quelle masse totale après réaction ?",
    "25 g",
    "La masse se conserve dans un système fermé au cours d'une réaction chimique."
   ],
   [
    "Équilibre CO + O₂ → CO₂.",
    "2 CO + O₂ → 2 CO₂",
    "Le bilan est 2 C et 4 O de chaque côté ; les coefficients sont 2, 1, 2."
   ]
  ]
 },
 {
  "subject": "SVT",
  "match": "microbe|microbiote|infection|contamination|immun|phagocyt|lymphocyte|sang|antibiotique|barriere",
  "title": "Micro-organismes et défenses immunitaires",
  "terms": [
   [
    "Barrière naturelle",
    "Structure ou mécanisme de protection, par exemple peau ou muqueuses."
   ],
   [
    "Cellule sentinelle",
    "Cellule immunitaire capable de détecter certains signaux d'infection ou de lésion."
   ],
   [
    "Phagocyte",
    "Cellule qui peut englober des éléments par phagocytose."
   ],
   [
    "Plasmocyte",
    "Cellule issue de lymphocytes B activés, sécrétant des anticorps."
   ],
   [
    "Vaccination",
    "Préparation du système immunitaire à reconnaître un antigène pour favoriser une réponse protectrice."
   ]
  ],
  "method": [
   "Distinguer contamination (entrée) et infection (multiplication).",
   "Repérer les barrières puis les cellules de défense mobilisées.",
   "Distinguer réponse rapide innée et réponse adaptative ciblée.",
   "Justifier une conclusion scientifique en reliant observation, connaissance et déduction."
  ],
  "example": "Exemple fictif : une blessure devient rouge et gonflée. Je constate ces signes. Or je sais qu'ils peuvent accompagner une inflammation. J'en déduis qu'une réponse immunitaire locale est probablement en cours.",
  "questions": [
   [
    "Quelle différence entre contamination et infection ?",
    "Entrée des micro-organismes puis multiplication de ceux-ci.",
    "La contamination franchit les barrières ; l'infection correspond à leur multiplication dans l'organisme."
   ],
   [
    "Quel rôle joue la peau intacte ?",
    "Barrière physique.",
    "Elle limite l'entrée de micro-organismes dans le milieu intérieur."
   ],
   [
    "Les antibiotiques agissent-ils contre les virus ?",
    "Non",
    "Ils ciblent certaines bactéries, pas les virus. Le choix du traitement relève d'un professionnel de santé."
   ],
   [
    "Donne deux signes possibles d'inflammation.",
    "Rougeur et gonflement (exemple).",
    "La réponse inflammatoire peut aussi s'accompagner de chaleur et de douleur."
   ],
   [
    "Que fait un phagocyte ?",
    "Il englobe et peut dégrader des éléments étrangers.",
    "Ce processus cellulaire est la phagocytose."
   ],
   [
    "Que signifie anticorps spécifique ?",
    "Anticorps reconnaissant certains antigènes.",
    "Il se lie à une structure particulière et contribue à la réponse immunitaire."
   ],
   [
    "Quelle cellule sécrète de grandes quantités d'anticorps ?",
    "Le plasmocyte.",
    "Les lymphocytes B activés peuvent se différencier en plasmocytes."
   ],
   [
    "Quel est le rôle d'un lymphocyte T cytotoxique ?",
    "Reconnaître et détruire certaines cellules infectées.",
    "Il intervient dans la réponse immunitaire adaptative à médiation cellulaire."
   ],
   [
    "Pourquoi le microbiote n'est-il pas toujours pathogène ?",
    "De nombreux micro-organismes sont utiles ou sans effet nocif.",
    "Le microbiote contribue notamment au fonctionnement normal de certains milieux de l'organisme."
   ],
   [
    "Quel est le rôle des hématies ?",
    "Transporter principalement le dioxygène.",
    "Les globules rouges contiennent de l'hémoglobine qui fixe l'oxygène."
   ],
   [
    "Que permet la mémoire immunitaire ?",
    "Une réponse plus rapide et efficace lors d'une nouvelle rencontre avec un antigène.",
    "Des cellules mémoires participent à cette réponse adaptative."
   ],
   [
    "Pourquoi une observation scientifique doit-elle être distinguée d'une interprétation ?",
    "L'observation décrit les faits ; l'interprétation les explique à l'aide de connaissances.",
    "Cette distinction évite de conclure sans indice ou preuve suffisante."
   ]
  ]
 }
];
