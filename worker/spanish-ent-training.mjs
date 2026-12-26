import {answerVariants,explainSpanishResponse} from './spanish-pedagogy.mjs';
/* Questions et corrections côté serveur uniquement ; ne pas servir comme asset.
   13 leçons, 3 exercices de 10 questions chacune. Aucune donnée personnelle. */
const BANK={"L01":{"id":"10099~6400501","title":"Se présenter","vocab":[["ficha de datos","fiche de renseignements"],["mi nombre","mon prénom"],["mi apellido","mon nom de famille"],["mi edad","mon âge"],["mi fecha de nacimiento","ma date de naissance"],["mi dirección","mon adresse"],["mi lugar de nacimiento","mon lieu de naissance"],["mi nacionalidad","ma nationalité"],["mis gustos","mes goûts"],["¿Cómo te llamas?","comment t’appelles-tu ?"],["¿Cuántos años tienes?","quel âge as-tu ?"],["¿Dónde vives?","où habites-tu ?"],["me llamo","je m’appelle"],["tengo quince años","j’ai quinze ans"],["soy francés","je suis français"],["voy al colegio","je vais au collège"],["me gusta el fútbol","j’aime le football"]],"examples":[["Me llamo Alex.","Je m’appelle Alex."],["Tengo quince años.","J’ai quinze ans."],["Vivo en Francia.","J’habite en France."],["Soy francés.","Je suis français."],["Voy al colegio.","Je vais au collège."],["Me gusta el fútbol.","J’aime le football."],["¿Cómo te llamas?","Comment t’appelles-tu ?"]],"conjugations":["llamarse","ser","ir"]},"L02":{"id":"10099~6400551","title":"17 septembre — Parler de son sport préféré","goal":"Dire son sport préféré et comprendre les phrases du cahier.","steps":["Commence par la question « ¿Cuál es tu deporte favorito? » : quel est ton sport préféré ?","Pour citer un seul sport, utilise « Me gusta el… » ou « Mi deporte favorito es el… ».","Pour dire que tu n’en as pas : « No tengo deporte favorito ».","À l’oral, prépare une réponse courte, claire et complète."],"learn":["Reconnaître les noms de sports notés par la professeure.","Savoir répondre à la question sur son sport préféré.","Comprendre « me gusta » et « no me gusta »."],"examples":[["¿Cuál es tu deporte favorito?","Quel est ton sport préféré ?"],["Mi deporte favorito es el baloncesto.","Mon sport préféré est le basket-ball."],["Me gusta el fútbol.","J’aime le football."],["No tengo deporte favorito.","Je n’ai pas de sport préféré."],["No me gusta nada.","Je n’aime rien."]],"vocab":[["cuál","quel / lequel"],["tu","ton / ta"],["deporte","sport"],["favorito","préféré"],["mi","mon / ma"],["me gusta","j’aime"],["no me gusta","je n’aime pas"],["no tengo","je n’ai pas"],["nada","rien"],["el baile","la danse"],["la gimnasia","la gymnastique"],["el boxeo","la boxe"],["el tenis","le tennis"],["el fútbol","le football"],["el ciclismo","le cyclisme"],["la equitación","l’équitation"],["el baloncesto","le basket-ball"],["el balonmano","le handball"],["el rugbi","le rugby"],["la carrera","la course"],["el voleibol","le volley-ball"],["la natación","la natation"],["el yudo","le judo"]]},"L03":{"id":"10099~6400534","title":"22 septembre — Écrire à un correspondant","goal":"Comprendre comment rédiger la lettre d’expression écrite notée sur 20.","steps":["La lettre s’adresse à un correspondant qui ne te connaît pas encore.","Présente-toi : prénom, nom, âge, lieu, nationalité et date de naissance.","Ajoute ce que tu aimes et n’aimes pas ; distingue « me gusta » et « me gustan ».","Parle du sport, de l’animal totem et invite le correspondant à ton anniversaire.","Le barème ENT donne des points pour ces différentes informations : chacune compte."],"learn":["Suivre l’ordre d’une lettre : salutation, présentation, goûts, invitation, formule finale.","Employer « me gustan » pour plusieurs choses au pluriel.","Écrire une invitation avec « Te invito a mi cumpleaños ».","Ne pas confondre le modèle de lettre formelle du PDF avec une lettre amicale personnelle."],"examples":[["¡Hola! Me llamo Ana.","Salut ! Je m’appelle Ana."],["Tengo quince años y vivo en Francia.","J’ai quinze ans et j’habite en France."],["Me gustan las matemáticas.","J’aime les mathématiques."],["No me gusta el rugby.","Je n’aime pas le rugby."],["Te invito a mi cumpleaños.","Je t’invite à mon anniversaire."],["¡Hasta pronto!","À bientôt !"]],"vocab":[["correspondiente","correspondant"],["carta","lettre"],["expresión escrita","expression écrite"],["redactar","rédiger"],["nombre","prénom / nom selon la fiche"],["apellido","nom de famille"],["dirección","adresse"],["edad","âge"],["fecha de nacimiento","date de naissance"],["nacionalidad","nationalité"],["me gustan","j’aime (pluriel)"],["no me gustan","je n’aime pas (pluriel)"],["la comida","la nourriture"],["las asignaturas","les matières scolaires"],["el cumpleaños","l’anniversaire"],["te invito","je t’invite"],["porque","parce que"]]},"L04":{"id":"10099~6400502","title":"23 septembre — L’animal totem et la lettre","goal":"Comprendre la phrase à construire sur l’animal totem et son lien avec la lettre.","steps":["L’« animal tótem » est un animal choisi pour ce qu’il représente.","La consigne donne une structure : « El animal tótem que más me gusta es… porque… ».","Après « porque » (« parce que »), donne une raison avec un adjectif.","Cette phrase vient compléter la lettre au correspondant étudiée le 22 septembre."],"learn":["Savoir expliquer « que más me gusta » : que j’aime le plus.","Utiliser « porque » pour justifier.","Décrire une qualité de l’animal avec « es + adjectif »."],"examples":[["El animal tótem que más me gusta es el lobo.","L’animal totem que je préfère est le loup."],["Porque es inteligente.","Parce qu’il est intelligent."],["Me gusta el gato porque es tranquilo.","J’aime le chat parce qu’il est calme."],["Te invito a mi cumpleaños.","Je t’invite à mon anniversaire."]],"vocab":[["el animal","l’animal"],["tótem","totem"],["que","que"],["más","plus / davantage"],["me gusta","j’aime"],["el lobo","le loup"],["el gato","le chat"],["porque","parce que"],["es","il / elle est"],["inteligente","intelligent"],["tranquilo","calme"],["la carta","la lettre"],["cumpleaños","anniversaire"],["invitar","inviter"]]},"L05":{"id":"10099~6400485","title":"24 septembre — Horoscope, date et caractère","goal":"Comprendre l’horoscope, les dates de naissance et les adjectifs de caractère.","steps":["Lis la date de naissance : « Nací el… » veut dire « Je suis né(e) le… ».","Le signe astrologique se dit avec « Soy… » et le nom du signe.","Pour décrire ton caractère, utilise « Soy + adjectif ».","Si l’adjectif change selon le féminin/masculin, adapte sa terminaison.","« Según el horóscopo » signifie « Selon l’horoscope » : c’est une description, pas une vérité sur la personne."],"learn":["Connaître la structure « Nací el… », « Soy… » et « Según el horóscopo… ».","Reconnaître les douze signes du zodiaque en espagnol.","Faire la différence entre « creativo » et « creativa ».","Dire si l’on est d’accord : « Estoy de acuerdo »."],"examples":[["¿De qué signo eres?","De quel signe es-tu ?"],["Nací el veinte de mayo.","Je suis né(e) le 20 mai."],["Soy Tauro.","Je suis Taureau."],["Según el horóscopo, soy paciente.","Selon l’horoscope, je suis patient(e)."],["Estoy de acuerdo.","Je suis d’accord."],["No estoy de acuerdo.","Je ne suis pas d’accord."]],"vocab":[["horóscopo","horoscope"],["signo","signe"],["fecha","date"],["nací","je suis né(e)"],["según","selon"],["carácter","caractère"],["paciente","patient(e)"],["creativo","créatif"],["creativa","créative"],["de acuerdo","d’accord"],["Aries","Bélier"],["Tauro","Taureau"],["Géminis","Gémeaux"],["Cáncer","Cancer"],["Leo","Lion"],["Virgo","Vierge"],["Libra","Balance"],["Escorpio","Scorpion"],["Sagitario","Sagittaire"],["Capricornio","Capricorne"],["Acuario","Verseau"],["Piscis","Poissons"]]},"L06":{"id":"10099~6400552","title":"1er octobre — Genre, nombre et trois verbes","goal":"Comprendre comment accorder les adjectifs et réviser llamarse, ir, traer.","steps":["Le genre indique masculin ou féminin : « chico » / « chica ».","Le nombre indique singulier ou pluriel : « chico » / « chicos ».","L’adjectif s’accorde souvent avec le nom : « simpático, simpática, simpáticos, simpáticas ».","Les trois verbes demandés se conjuguent différemment ; ouvre un tableau par verbe pour les apprendre.","L’oral sur l’horoscope demande aussi une date de naissance, un signe et des mots de caractère."],"learn":["Savoir passer un adjectif du masculin au féminin et au pluriel.","Retenir le sens et les formes de llamarse, ir et traer au présent.","Ne pas confondre « traigo » (j’apporte) et « voy » (je vais)."],"examples":[["El chico es simpático.","Le garçon est sympathique."],["La chica es simpática.","La fille est sympathique."],["Los chicos son simpáticos.","Les garçons sont sympathiques."],["Las chicas son simpáticas.","Les filles sont sympathiques."],["Yo traigo mi cuaderno.","J’apporte mon cahier."]],"vocab":[["género","genre"],["número","nombre (singulier/pluriel)"],["masculino","masculin"],["femenino","féminin"],["singular","singulier"],["plural","pluriel"],["el chico","le garçon"],["la chica","la fille"],["simpático","sympathique (masculin)"],["simpática","sympathique (féminin)"],["simpáticos","sympathiques (masculin pluriel)"],["simpáticas","sympathiques (féminin pluriel)"],["traer","apporter"],["voy","je vais"],["traigo","j’apporte"]],"conjugations":["llamarse","ir","traer"]},"L07":{"id":"10099~6400535","title":"6 octobre — Présenter l’horoscope et les articles","goal":"Préparer l’oral sur l’horoscope et comprendre les articles du devoir ENT.","steps":["Pour l’oral : annonce la date de naissance, puis le signe astrologique.","Décris le caractère avec « Según el horóscopo, soy… ».","Termine en donnant ton avis : « Estoy de acuerdo / No estoy de acuerdo ».","Le devoir associé rappelle les articles définis el, la, los, las et les articles indéfinis un, una, unos, unas.","Les articles dépendent du genre et du nombre du nom qui suit."],"learn":["Enchaîner la date, le signe, les adjectifs et l’opinion.","Choisir el/la pour un nom singulier et los/las pour un nom pluriel.","Reconnaître un/una/unos/unas comme articles indéfinis ; l’emploi de unos/unas varie selon le contexte."],"examples":[["Según el horóscopo, soy simpático.","Selon l’horoscope, je suis sympathique."],["El niño es alto.","Le garçon est grand."],["La niña es alta.","La fille est grande."],["Los niños son altos.","Les garçons sont grands."],["Las niñas son altas.","Les filles sont grandes."],["Un libro y una carta.","Un livre et une lettre."]],"vocab":[["artículo definido","article défini"],["artículo indefinido","article indéfini"],["el","le"],["la","la"],["los","les (masculin)"],["las","les (féminin)"],["un","un"],["una","une"],["unos","des (masculin selon le contexte)"],["unas","des (féminin selon le contexte)"],["el niño","le garçon"],["la niña","la fille"],["alto","grand"],["alta","grande"],["opinión","opinion"],["estoy de acuerdo","je suis d’accord"]]},"L08":{"id":"10099~6400486","title":"8 octobre — Compréhension orale « Mis compañeros »","goal":"Comprendre ce qui était travaillé en compréhension orale et préparer les accords.","steps":["« CO/10 » signifie compréhension de l’oral, notée sur 10 : il faut écouter et comprendre, pas forcément répéter tout le dialogue.","« Mis compañeros » signifie « Mes camarades ». Le texte ou l’enregistrement exact n’est pas disponible dans le relevé : les phrases ci-dessous sont des exemples pédagogiques, pas sa transcription.","En écoutant, repère les prénoms, le nombre de personnes et les adjectifs.","Pour l’évaluation annoncée, révise aussi l’horoscope et la transformation masculin/féminin."],"learn":["Reconnaître « compañero » et « compañera » ainsi que leurs pluriels.","Identifier les adjectifs de caractère lors d’une écoute.","Savoir transformer « simpático » en « simpática », puis au pluriel."],"examples":[["Mis compañeros.","Mes camarades."],["Mi compañero es simpático.","Mon camarade est sympathique."],["Mi compañera es simpática.","Ma camarade est sympathique."],["Mis compañeras son simpáticas.","Mes camarades (filles) sont sympathiques."]],"vocab":[["mis","mes"],["mi","mon / ma"],["compañero","camarade (garçon)"],["compañera","camarade (fille)"],["compañeros","camarades (masculin ou mixte)"],["compañeras","camarades (filles)"],["escuchar","écouter"],["comprender","comprendre"],["oral","oral"],["escrito","écrit"],["simpático","sympathique (masculin)"],["simpática","sympathique (féminin)"],["simpáticas","sympathiques (féminin pluriel)"],["son","ils / elles sont"]]},"L09":{"id":"10099~6400505","title":"14 octobre — Correction : articles et goûts","goal":"Comprendre la correction écrite, les articles et les phrases avec gustar.","steps":["Le cours mentionne la correction de l’évaluation d’horoscope et les articles définis/indéfinis.","Pour parler des goûts, l’expression change selon ce que tu aimes : « Me gusta » devant un singulier ou un infinitif, « Me gustan » devant un pluriel.","« Me » = me / à moi ; « mi » = mon / ma. Ce ne sont pas les mêmes mots.","La correction ENT citée dans le devoir donne des exemples avec les mathématiques, l’emploi du temps et les devoirs.","Pour parler de nourriture en général, l’espagnol n’emploie pas systématiquement un article équivalent au « du » français."],"learn":["Choisir me gusta ou me gustan.","Distinguer me et mi.","Reconnaître les articles el, la, los et las.","Réviser les verbes hablar, comer et vivir, et les irréguliers ser, ir, traer, llamarse cités dans le devoir."],"examples":[["Me gustan las matemáticas.","J’aime les mathématiques."],["No me gusta el horario escolar.","Je n’aime pas l’emploi du temps scolaire."],["Me gusta el colegio.","J’aime le collège."],["No me gustan los deberes.","Je n’aime pas les devoirs."],["Me gusta comer pizza.","J’aime manger de la pizza."],["Mi nombre es Ana.","Mon prénom est Ana."]],"vocab":[["me","me / à moi"],["mi","mon / ma"],["me gusta","j’aime (singulier / action)"],["me gustan","j’aime (pluriel)"],["no me gusta","je n’aime pas (singulier)"],["no me gustan","je n’aime pas (pluriel)"],["las matemáticas","les mathématiques"],["horario escolar","emploi du temps scolaire"],["colegio","collège"],["los deberes","les devoirs"],["comer","manger"],["pizza","pizza"],["corrección","correction"]]},"L10":{"id":"10099~6400553","title":"15 octobre — Questions, possessifs et présent","goal":"Comprendre les pronoms interrogatifs, l’adjectif possessif « su » et les verbes à réviser.","steps":["Dans le dialogue du manuel entre Inés et son professeur, il fallait repérer les mots qui servent à poser une question.","Une question espagnole est encadrée par « ¿ » au début et « ? » à la fin.","« Su » est un possessif : selon le contexte, cela peut signifier « son, sa, ses, votre, vos, leur ou leurs ».","Le devoir lié demandait aussi la révision des verbes réguliers hablar, comer et vivir au présent.","Le texte exact du dialogue du manuel p.13 n’a pas été récupéré : les exemples ci-dessous sont des phrases d’entraînement."],"learn":["Savoir interpréter qué, cómo, dónde, cuándo, quién et cuál.","Repérer à qui renvoie « su » pour bien traduire.","Conjuguer au présent un verbe régulier en -ar, -er et -ir."],"examples":[["¿Cómo te llamas?","Comment t’appelles-tu ?"],["¿Dónde vives?","Où habites-tu ?"],["¿Cuándo vas a clase?","Quand vas-tu en cours ?"],["¿Quién es su profesor?","Qui est son / votre professeur ?"],["Su libro está aquí.","Son / votre livre est ici (selon le contexte)."],["Yo hablo español.","Je parle espagnol."]],"vocab":[["qué","que / quoi / quel"],["cómo","comment"],["dónde","où"],["cuándo","quand"],["quién","qui"],["cuál","quel / lequel"],["cuántos","combien de"],["su","son / sa / votre / leur selon le contexte"],["sus","ses / vos / leurs selon le contexte"],["profesor","professeur"],["pregunta","question"],["hablar","parler"],["comer","manger"],["vivir","vivre"],["presente","présent"],["indicativo","indicatif"]],"conjugations":["hablar","comer","vivir"]},"L11":{"id":"10099~6400536","title":"3 novembre — « Su », « usted » et préparation du contrôle","goal":"Comprendre les questions de politesse et les deux parties de l’évaluation annoncée.","steps":["« Usted » signifie « vous » de politesse, quand on s’adresse à une seule personne.","Avec « usted », le verbe se conjugue comme à la troisième personne du singulier : « Usted vive », et non « usted vives ».","« Su » peut signifier son/sa ou votre : c’est le contexte qui détermine le possesseur.","Le contrôle annoncé comporte une compréhension écrite (vrai/faux avec justification) et une expression écrite.","Pour te présenter, utilise les questions de la fiche de renseignements et les phrases de la lettre au correspondant."],"learn":["Reconnaître « tú » (tu) et « usted » (vous de politesse).","Savoir lire une question et retrouver l’information correspondante.","Justifier un vrai/faux en citant le texte, sans inventer de détail.","Retenir les étapes d’une courte présentation au correspondant."],"examples":[["¿Cómo se llama usted?","Comment vous appelez-vous ? (politesse)"],["¿Cómo te llamas?","Comment t’appelles-tu ?"],["Usted vive en Francia.","Vous habitez en France. (politesse)"],["Su nombre es Elena.","Son prénom / votre prénom est Elena (selon le contexte)."],["Me llamo Elena y tengo quince años.","Je m’appelle Elena et j’ai quinze ans."]],"vocab":[["usted","vous (politesse, singulier)"],["tú","tu"],["su","son / sa / votre / leur"],["sus","ses / vos / leurs"],["se llama","s’appelle / vous vous appelez"],["te llamas","tu t’appelles"],["vive","habite"],["comprensión escrita","compréhension écrite"],["expresión escrita","expression écrite"],["verdadero","vrai"],["falso","faux"],["justificar","justifier"],["texto","texte"],["pregunta","question"],["respuesta","réponse"]]},"L12":{"id":"10099~6400506","title":"4 novembre — Évaluation et révisions de conjugaison","goal":"Comprendre le travail de la séance et réviser les cinq verbes demandés pour le lendemain.","steps":["Le 4 novembre, la classe a effectué l’évaluation de fin de séquence.","Le travail donné pour le 5 novembre mentionne la photocopie Práctica (NCC p.20) et les verbes llamarse, ser, ir, traer, decir.","Le présent de l’indicatif sert à parler d’une action actuelle ou habituelle.","Commence par reconnaître le pronom (yo, tú, él…) puis mémorise sa forme dans chaque verbe.","Les consignes de l’exercice de photocopie sont à consulter dans le PDF original : cette leçon BIS ne prétend pas reproduire ses questions."],"learn":["Savoir conjuguer les cinq verbes demandés dans le devoir.","Ne pas confondre « digo » (je dis), « traigo » (j’apporte) et « voy » (je vais).","Identifier le pronom correspondant à une forme verbale."],"examples":[["Yo digo la verdad.","Je dis la vérité."],["Yo traigo mi cuaderno.","J’apporte mon cahier."],["Yo voy al colegio.","Je vais au collège."],["Ella se llama Ana.","Elle s’appelle Ana."],["Nosotros somos alumnos.","Nous sommes élèves."]],"vocab":[["ejercicio","exercice"],["fotocopia","photocopie"],["práctica","entraînement / pratique"],["presente","présent"],["indicativo","indicatif"],["conjugación","conjugaison"],["repasar","réviser"],["decir","dire"],["traer","apporter"],["ir","aller"],["ser","être"],["llamarse","s’appeler"],["digo","je dis"],["traigo","j’apporte"],["voy","je vais"],["verdad","vérité"],["cuaderno","cahier"],["colegio","collège"]],"conjugations":["llamarse","ser","ir","traer","decir"]},"L13":{"id":"10099~6400487","title":"5 novembre — Les dix verbes au présent","goal":"Préparer l’évaluation de conjugaison annoncée dans l’ENT.","steps":["La liste de révision donnée contient dix verbes : llamarse, pensar, poder, decir, traer, hacer, ir, ser, estar, tener.","Apprends ce que signifie chaque verbe avant de mémoriser les formes.","Travaille successivement : yo, tú, él/ella, nosotros, vosotros, ellos/ellas.","Les formes peuvent changer fortement : « yo soy » mais « tú eres » ; « yo voy » mais « tú vas ».","SER sert surtout à l’identité et aux caractéristiques ; ESTAR sert notamment aux états et à la localisation.","L’ENT mentionne aussi la carte Plickers à apporter pour l’activité de classe."],"learn":["Connaître les dix verbes et leur sens français.","Pouvoir conjuguer chacun aux six personnes du présent.","Reconnaître les formes irrégulières les plus fréquentes.","Ne pas confondre « ser » et « estar »."],"examples":[["Yo pienso en mi futuro.","Je pense à mon avenir."],["Tú puedes venir.","Tu peux venir."],["Él dice la verdad.","Il dit la vérité."],["Nosotros hacemos los deberes.","Nous faisons les devoirs."],["Voy al colegio.","Je vais au collège."],["Soy alumno, pero estoy cansado.","Je suis élève, mais je suis fatigué."]],"vocab":[["llamarse","s’appeler"],["pensar","penser"],["poder","pouvoir"],["decir","dire"],["traer","apporter"],["hacer","faire"],["ir","aller"],["ser","être (identité)"],["estar","être (état / lieu)"],["tener","avoir"],["conjugación","conjugaison"],["presente de indicativo","présent de l’indicatif"],["aprender","apprendre"],["repasar","réviser"],["deberes","devoirs"],["futuro","avenir"],["verdad","vérité"],["puedes","tu peux"],["pienso","je pense"],["hago","je fais"],["estoy","je suis (état)"]],"conjugations":["llamarse","pensar","poder","decir","traer","hacer","ir","ser","estar","tener"]}};
/* Extension indépendante des 13 leçons existantes : la rotation des défis reste inchangée. */
BANK.L16={"id":"10099~6400537","title":"17 novembre — Calendrier, uniforme et présent","goal":"Comprendre No empiezo en septiembre et réviser les verbes du devoir du 18 novembre.","vocab":[["empiezo en septiembre","je commence en septembre"],["termino en junio","je termine en juin"],["llevo uniforme","je porte un uniforme"],["no llevo uniforme","je ne porte pas d’uniforme"],["el uniforme","l’uniforme"],["el hemisferio sur","l’hémisphère sud"],["en diciembre es verano","en décembre c’est l’été"],["nunca","jamais"],["nada","rien"],["no… sino…","non pas… mais…"],["conocer","connaître"],["pedir","demander"],["salir","sortir"],["poner","mettre"],["ver","voir"],["venir","venir"],["porque","parce que"]],"examples":[["No empiezo en marzo sino en septiembre.","Je ne commence pas en mars, mais en septembre."],["No me gusta nada llevar uniforme.","Je n’aime pas du tout porter un uniforme."],["Llevo uniforme en el colegio.","Je porte un uniforme au collège."],["No llevo uniforme en el colegio.","Je ne porte pas d’uniforme au collège."],["En diciembre es verano en el hemisferio sur.","En décembre, c’est l’été dans l’hémisphère sud."],["Conozco a mi profesor.","Je connais mon professeur."],["Pido ayuda.","Je demande de l’aide."],["Salimos del colegio.","Nous sortons du collège."],["Pongo el libro en la mesa.","Je mets le livre sur la table."],["Veo la pizarra.","Je vois le tableau."],["Venimos mañana.","Nous venons demain."],["Me gusta llevar uniforme porque es práctico.","J’aime porter un uniforme parce que c’est pratique."]],"conjugations":["conocer","pedir","salir","poner","ver","venir"]};
BANK.L17={"id":"10099~6400507","title":"18 novembre — Correction, présent de la liste 2 et hémisphères","goal":"Réviser les verbes de la liste 2, corriger no… sino et expliquer les saisons entre hémisphères.","vocab":[["nunca","jamais"],["en cambio","en revanche"],["las estaciones","les saisons"],["el verano","l’été"],["el invierno","l’hiver"],["el otoño","l’automne"],["la primavera","le printemps"],["el hemisferio sur","l’hémisphère sud"],["el hemisferio norte","l’hémisphère nord"],["hace calor","il fait chaud"],["hace frío","il fait froid"],["conocer","connaître"],["pedir","demander"],["salir","sortir"],["poner","mettre"],["dar","donner"],["jugar","jouer"],["oír","entendre"],["venir","venir"],["ver","voir"],["porque","parce que"],["sino","mais au contraire"]],"examples":[["No empiezo en septiembre sino en abril.","Je ne commence pas en septembre, mais en avril."],["No estudias en un colegio peruano sino en un colegio ecuatoriano.","Tu n’étudies pas dans un collège péruvien, mais dans un collège équatorien."],["No tenemos nunca clase el sábado.","Nous n’avons jamais cours le samedi."],["En diciembre es verano en Perú.","En décembre, c’est l’été au Pérou."],["En cambio, en Francia es invierno.","En revanche, en France, c’est l’hiver."],["Conozco a mi profesora.","Je connais ma professeure."],["Pido ayuda al profesor.","Je demande de l’aide au professeur."],["Salgo de clase.","Je sors de cours."],["Pongo el libro en la mesa.","Je mets le livre sur la table."],["Veo a mis amigos.","Je vois mes amis."],["Vengo al colegio.","Je viens au collège."],["Juego al fútbol.","Je joue au football."],["Oigo una canción.","J’entends une chanson."],["Doy un consejo.","Je donne un conseil."]],"conjugations":["conocer","dar","jugar","salir","oír","pedir","poner","venir","ver"]};
/* Extension décembre 2026 : La cámara oculta (séances ENT 9, 10, 16, 17/12). */
BANK.L15={"id":"ENT-ES-20261209-CAMARA-OCULTA","title":"9–17 décembre — La cámara oculta : izquierda, derecha et les directions","goal":"Comprendre et donner des directions simples : a la izquierda, a la derecha, todo recto, girar, cruzar, et situer un lieu avec cerca de, lejos de, delante de, detrás de, al lado de.","examples":[["Gira a la izquierda en la esquina.","Tourne à gauche au coin de la rue."],["Sigue todo recto y cruza la calle.","Continue tout droit et traverse la rue."],["La tienda está a la derecha, cerca de la esquina.","Le magasin est à droite, près du coin."],["¿Dónde está la cámara oculta?","Où est la caméra cachée ?"],["El parque está delante del colegio.","Le parc est devant le collège."],["Cruza la calle en la esquina.","Traverse la rue au coin."],["La biblioteca está al lado del parque.","La bibliothèque est à côté du parc."],["Gira a la derecha y sigue todo recto.","Tourne à droite et continue tout droit."],["Mi casa está lejos del colegio.","Ma maison est loin du collège."],["El gato está detrás de la puerta.","Le chat est derrière la porte."]],"vocab":[["a la izquierda","à gauche"],["a la derecha","à droite"],["todo recto","tout droit"],["girar","tourner"],["cruzar","traverser"],["la esquina","le coin (de la rue)"],["la calle","la rue"],["cerca de","près de"],["lejos de","loin de"],["delante de","devant"],["detrás de","derrière"],["al lado de","à côté de"],["la cámara oculta","la caméra cachée"],["¿Dónde está…?","Où est… ?"]],"conjugations":["girar","cruzar","seguir"]};
const VERBS={"llamarse":{"meaning":"s’appeler","forms":["me llamo","te llamas","se llama","nos llamamos","os llamáis","se llaman"]},"ser":{"meaning":"être (identité)","forms":["soy","eres","es","somos","sois","son"]},"ir":{"meaning":"aller","forms":["voy","vas","va","vamos","vais","van"]},"traer":{"meaning":"apporter","forms":["traigo","traes","trae","traemos","traéis","traen"]},"decir":{"meaning":"dire","forms":["digo","dices","dice","decimos","decís","dicen"]},"pensar":{"meaning":"penser","forms":["pienso","piensas","piensa","pensamos","pensáis","piensan"]},"poder":{"meaning":"pouvoir","forms":["puedo","puedes","puede","podemos","podéis","pueden"]},"hacer":{"meaning":"faire","forms":["hago","haces","hace","hacemos","hacéis","hacen"]},"estar":{"meaning":"être (état ou lieu)","forms":["estoy","estás","está","estamos","estáis","están"]},"tener":{"meaning":"avoir","forms":["tengo","tienes","tiene","tenemos","tenéis","tienen"]},"hablar":{"meaning":"parler","forms":["hablo","hablas","habla","hablamos","habláis","hablan"]},"comer":{"meaning":"manger","forms":["como","comes","come","comemos","coméis","comen"]},"vivir":{"meaning":"vivre","forms":["vivo","vives","vive","vivimos","vivís","viven"]}};
Object.assign(VERBS,{"conocer":{"meaning":"connaître","forms":["conozco","conoces","conoce","conocemos","conocéis","conocen"]},"pedir":{"meaning":"demander","forms":["pido","pides","pide","pedimos","pedís","piden"]},"salir":{"meaning":"sortir","forms":["salgo","sales","sale","salimos","salís","salen"]},"poner":{"meaning":"mettre","forms":["pongo","pones","pone","ponemos","ponéis","ponen"]},"ver":{"meaning":"voir","forms":["veo","ves","ve","vemos","veis","ven"]},"venir":{"meaning":"venir","forms":["vengo","vienes","viene","venimos","venís","vienen"]}});
Object.assign(VERBS,{"girar":{"meaning":"tourner","forms":["giro","giras","gira","giramos","giráis","giran"]},"cruzar":{"meaning":"traverser","forms":["cruzo","cruzas","cruza","cruzamos","cruzáis","cruzan"]},"seguir":{"meaning":"suivre / continuer","forms":["sigo","sigues","sigue","seguimos","seguís","siguen"]}});
Object.assign(VERBS,{"dar":{"meaning":"donner","forms":["doy","das","da","damos","dais","dan"]},"jugar":{"meaning":"jouer","forms":["juego","juegas","juega","jugamos","jugáis","juegan"]},"oír":{"meaning":"entendre","forms":["oigo","oyes","oye","oímos","oís","oyen"]}});
const PRONOUNS=['yo','tú','él / ella','nosotros / nosotras','vosotros / vosotras','ellos / ellas'];
const ID=/^ESE_(L(?:0[1-9]|1[0-5]|16|17))_0([1-3])$/;
export const spanishEntTrainingId=id=>ID.test(String(id||''));
function context(id){const m=ID.exec(String(id||''));return m?{id,lessonId:m[1],series:Number(m[2]),lesson:BANK[m[1]]}:null;}
function unique(pairs){
 const a=new Set(),b=new Set(),out=[];
 for(const [rawEs,rawFr] of pairs){
  const es=String(rawEs||'').trim(),fr=String(rawFr||'').trim(),x=es.toLocaleLowerCase('es'),y=fr.toLocaleLowerCase('fr');
  if(!es||!fr||a.has(x)||b.has(y))continue;
  a.add(x);b.add(y);out.push([es,fr]);
 }
 return out;
}
function options(correct,pool,seed){
 const distinct=[...new Set([correct,...pool])];
 if(distinct.length<4)throw Error('Distracteurs insuffisants');
 const other=[],used=new Set([correct]);
 let idx=(seed*3)%distinct.length;
 while(other.length<3){
  const value=distinct[idx++%distinct.length];
  if(!used.has(value)){used.add(value);other.push(value);}
 }
 const unrotated=[correct,...other],rot=seed%4;
 return {choices:[...unrotated.slice(rot),...unrotated.slice(0,rot)],right:(4-rot)%4};
}

const STOPWORDS=new Set(['de','del','el','la','los','las','un','una','unos','unas','en','con','por','para','que','me','te','se','mi','tu','su','y','o','a','al','es']);
function tokens(value){return Array.from(String(value).matchAll(/[a-záéíóúüñ]+/gi),m=>({word:m[0],at:m.index}));}
const VERB_FORMS=new Set(Object.values(VERBS).flatMap(v=>v.forms).map(x=>String(x).toLocaleLowerCase('es')));
const COMMON_VERBS=new Set(['gusta','gustan','vivo','vive','naci','nací','tengo','tiene','quiero','prefiero','hablo']);
function blank(es){
 const words=tokens(es);
 if(!words.length)return null;
 const chosen=words.find(t=>VERB_FORMS.has(t.word.toLocaleLowerCase('es'))||COMMON_VERBS.has(t.word.toLocaleLowerCase('es')))||
   words.find(t=>t.word.length>=3&&!STOPWORDS.has(t.word.toLocaleLowerCase('es'))&&t.word[0]===t.word[0].toLowerCase())||
   words.find(t=>t.word.length>=3&&!STOPWORDS.has(t.word.toLocaleLowerCase('es')))||
   words[words.length-1];
 if(!chosen)return null;
 return {stem:es.slice(0,chosen.at)+'______'+es.slice(chosen.at+chosen.word.length),answer:chosen.word};
}
/* Barème pédagogique :
   1 point : exact (casse/espaces indifférents).
   0,5 : texte correct mais accent de voyelle ou ponctuation ¿? incorrects.
   0 : erreur de vocabulaire, conjugaison, ordre des mots, ou confusion n/ñ.
   Le grave et l'aigu sur la même voyelle sont acceptés à titre pédagogique. */
function basicText(value){
 return String(value??'').normalize('NFC').toLocaleLowerCase('es')
   .replace(/[à]/g,'á').replace(/[è]/g,'é').replace(/[ì]/g,'í')
   .replace(/[ò]/g,'ó').replace(/[ù]/g,'ú')
   .replace(/\s+/g,' ').trim().replace(/\s+([?!])/g,'$1')
   .replace(/([¿¡])\s+/g,'$1')
   .replace(/[.,;:«»"()]/g,'').trim();
}
function withoutQuestionMarks(s){return s.replace(/[¿?¡!]/g,'').replace(/\s+/g,' ').trim();}
function withoutVowelAccents(s){
 return s.normalize('NFD').replace(/([aeiou])[\u0300\u0301\u0302\u0308]/g,'$1').normalize('NFC');
}
function evaluateAnswer(answer,expected,kind){
 if(kind==='qcm')return {points:answer===expected?1:0,feedback:answer===expected?'Bonne réponse.':'La réponse choisie ne correspond pas au cours.'};
 const actual=basicText(answer),wanted=basicText(expected);
 if(actual===wanted)return {points:1,feedback:'Bonne réponse : orthographe et ponctuation correctes.'};
 const actualWords=withoutQuestionMarks(actual),wantedWords=withoutQuestionMarks(wanted);
 const baseEquivalent=withoutVowelAccents(actualWords)===withoutVowelAccents(wantedWords);
 if(baseEquivalent){
  const accentIssue=actualWords!==wantedWords;
  const punctuationIssue=withoutVowelAccents(actual)!==withoutVowelAccents(wanted);
  const details=[];
  if(accentIssue)details.push('Vérifie les accents : ils doivent être placés sur les bonnes voyelles.');
  if(punctuationIssue)details.push('Vérifie les signes de ponctuation : une question espagnole commence par ¿ et se termine par ?.');
  return {points:0.5,feedback:'Réponse comprise, mais une erreur de forme reste à corriger. '+details.join(' ')};
 }
 return {points:0,feedback:'Le mot, la conjugaison ou l’ordre des mots ne correspond pas à la réponse attendue. Attention : ñ et n sont deux lettres différentes.'};
}
function generate(meta){
 const {lesson,series}=meta;
 const q=[];
 if(series===3&&lesson.conjugations?.length){
  const combos=[],seen=new Set();
  for(let i=0;i<10;i++){
   const v=lesson.conjugations[i%lesson.conjugations.length];
   let p=(i+Math.floor(i/lesson.conjugations.length)*2)%6;
   while(seen.has(v+':'+p))p=(p+1)%6;
   seen.add(v+':'+p);combos.push({v,p});
  }
  for(let i=0;i<10;i++){
   const {v,p}=combos[i],verb=VERBS[v],answer=verb.forms[p];
   q.push({kind:'write',instructionEs:'Conjuga el verbo indicado en presente con el pronombre señalado.',
    instructionFr:'Conjugue le verbe indiqué au présent avec le pronom demandé.',
    speechEs:'Conjuga el verbo indicado en presente con el pronombre señalado',
    speechFr:'Conjugue le verbe indiqué au présent avec le pronom demandé',
    stem:'Verbo: '+v+' — '+PRONOUNS[p]+' ______',right:answer,verb:v,pronounIndex:p,
    explanation:'Au présent, « '+v+' » ('+verb.meaning+') avec « '+PRONOUNS[p]+' » donne « '+answer+' ». Revois le tableau de conjugaison.'});
  }
 }else{
  const pairs=series===1?unique(lesson.vocab):series===2?unique([...lesson.examples,...lesson.vocab]):unique([...lesson.vocab,...lesson.examples]);
  if(pairs.length<10)throw Error('Pas assez de vocabulaire');
  const chosen=(series===3?[...pairs].reverse():pairs).slice(0,10);
  const pool=pairs.map(x=>x[1]);
  for(const [i,[es,fr]] of chosen.entries()){
   if(series===1){
    const o=options(fr,pool,i+13);
    q.push({kind:'qcm',instructionEs:'Elige la traducción correcta al francés.',
     instructionFr:'Choisis la bonne traduction en français.',
     speechEs:'Elige la traducción correcta al francés',
     speechFr:'Choisis la bonne traduction en français',
     stem:'',sourceEs:es,choices:o.choices,right:o.right,
     explanation:'« '+es+' » signifie « '+fr+' ». Revois le vocabulaire de la leçon.'});
   }else if(series===2){
    const hole=blank(es);
    if(!hole)throw Error('Impossible de créer une phrase à trou');
    q.push({kind:'gap',instructionEs:'Completa la frase en español.',
     instructionFr:'Complète la phrase en espagnol.',
     speechEs:'Completa la frase en español',
     speechFr:'Complète la phrase en espagnol',
     sourceFr:fr,stem:hole.stem,right:hole.answer,fullSpanish:es,
     explanation:'La phrase complète est « '+es+' ». Il fallait écrire « '+hole.answer+' ». Relis la phrase dans la leçon.'});
   }else{
    q.push({kind:'write',instructionEs:'Traduce la expresión al español.',
     instructionFr:'Traduis l’expression en espagnol.',
     speechEs:'Traduce la expresión al español',
     speechFr:'Traduis l’expression en espagnol',
     sourceFr:fr,stem:'',right:es,
     explanation:'« '+fr+' » s’écrit en espagnol « '+es+' ». Revois le vocabulaire et les phrases de la leçon.'});
   }
  }
 }
 if(q.length!==10||new Set(q.map(x=>x.instructionEs+(x.sourceEs||'')+(x.sourceFr||'')+(x.stem||''))).size!==10)
  throw Error('Questions manquantes ou répétées');
 return q;
}
export function spanishEntTask(id){
 const c=context(id);if(!c)return null;
 const names=['Je comprends les mots','Je complète les phrases','J’écris seul'];
 return {id,lessonId:c.lessonId,series:c.series,title:'Exercice '+c.series+' — '+names[c.series-1],questions:generate(c)};
}
export function spanishEntPublicTask(id){
 const t=spanishEntTask(id);if(!t)return null;
 return {id,lessonId:t.lessonId,series:t.series,title:t.title,questions:t.questions.map(
  ({kind,instructionEs,instructionFr,speechEs,speechFr,stem,sourceEs,sourceFr,choices})=>({
   kind,instructionEs,instructionFr,speechEs,speechFr,stem,
   ...(sourceEs?{sourceEs}:{}),...(sourceFr?{sourceFr}:{}),
   ...(Array.isArray(choices)?{choices}:{})
  }))};
}
export function gradeSpanishEntTask(id,answers,translationsUsed){
 const t=spanishEntTask(id);
 if(!t||!Array.isArray(answers)||answers.length!==10||!Array.isArray(translationsUsed)||translationsUsed.length!==10)
  throw Error('Réponses invalides');
 if(translationsUsed.some(x=>typeof x!=='boolean'))throw Error('Suivi des aides invalide');
 if(answers.some((x,i)=>t.questions[i].kind==='qcm'?
    (!Number.isInteger(x)||x<0||x>3):
    (typeof x!=='string'||x.trim().length<1||x.length>200)))
  throw Error('Réponse écrite invalide');
 const lesson=BANK[t.lessonId];
 const items=t.questions.map((q,i)=>{
  const options=q.kind==='qcm'?[q.right]:answerVariants(q,VERBS);
  const mark=options.map(expected=>({...evaluateAnswer(answers[i],expected,q.kind),expected}))
   .sort((a,b)=>b.points-a.points)[0];
  const lessonFeedback=explainSpanishResponse(q,answers[i],mark,VERBS,lesson);
  return {prompt:q.instructionEs+(q.stem?' '+q.stem:''),response:q.kind==='qcm'?q.choices[answers[i]]:answers[i],
   expected:q.kind==='qcm'?q.choices[q.right]:q.right,correct:mark.points===1,
   points:mark.points,feedback:lessonFeedback.feedback,
   explanation:lessonFeedback.rule,category:lessonFeedback.category,
   translationUsed:translationsUsed[i]};
 });
 const errorCounts={};
 for(const item of items)if(item.points<1)errorCounts[item.category]=(errorCounts[item.category]||0)+1;
 return {id,lessonId:t.lessonId,series:t.series,title:t.title,
  score:items.reduce((n,x)=>n+x.points,0),total:10,xp:0,
  translationHelpCount:translationsUsed.filter(Boolean).length,errorCounts,items};
}
export const SPANISH_ENT_LESSONS=Object.keys(BANK);


/* Défis espagnols : réemploi EXACT des 39 exercices ENT d'entraînement.
 * Les réponses restent exclusivement sur le serveur. Trois missions par jour,
 * deux QCM et huit réponses écrites par mission ; rotation automatique.
 * La version commence le 11/11/2026 pour préserver les tentatives antérieures.
 */
const SPANISH_DAILY_START='20261111';
const SPANISH_DAILY_FORMAT=/^DAY_(20\d{6})_(0[1-3])$/;
const SPANISH_DAILY_KINDS=['qcm','qcm','gap','gap','gap','write','write','write','conj','conj'];
const SPANISH_DAILY_COUNTS={qcm:6,gap:9,write:9,conj:6};
let spanishDailyBank=null;

function spanishDailyQuestionBank(){
 if(spanishDailyBank)return spanishDailyBank;
 const groups={qcm:[],gap:[],write:[],conj:[]};
 const byId=new Map();
 for(let lesson=1;lesson<=13;lesson++){
  const lessonId='L'+String(lesson).padStart(2,'0');
  for(let series=1;series<=3;series++){
   const task=spanishEntTask('ESE_'+lessonId+'_0'+series);
   if(!task||task.questions.length!==10)throw Error('Banque espagnole incomplète');
   task.questions.forEach((question,index)=>{
    const kind=question.kind==='write'&&question.verb?'conj':question.kind;
    if(!groups[kind])throw Error('Type espagnol inconnu');
    const entry={
     sourceId:task.id+':'+index,
     lessonId,lessonNumber:lesson,
     lessonTitle:BANK[lessonId].title,
     questionIndex:index,kind,question
    };
    groups[kind].push(entry);byId.set(entry.sourceId,entry);
   });
  }
 }
 // L'ordre associe les 13 leçons en alternance, pas 10 questions d'une seule.
 for(const entries of Object.values(groups)){
  entries.sort((a,b)=>a.questionIndex-b.questionIndex||a.lessonNumber-b.lessonNumber);
 }
 if(Object.entries(SPANISH_DAILY_COUNTS).some(([kind,count])=>groups[kind].length<count))
  throw Error('Pas assez de questions espagnoles');
 spanishDailyBank={groups,byId};
 return spanishDailyBank;
}

export const isSpanishDailyMissionId=id=>{
 const m=SPANISH_DAILY_FORMAT.exec(String(id||''));
 return Boolean(m&&m[1]>=SPANISH_DAILY_START);
};
export function spanishDailyMissionIds(date){
 const clean=String(date||'').replace(/-/g,'');
 const jsDate=new Date(clean.slice(0,4)+'-'+clean.slice(4,6)+'-'+clean.slice(6,8)+'T12:00:00Z');
 if(!/^20\d{6}$/.test(clean)||Number.isNaN(jsDate.getTime())||
    jsDate.toISOString().slice(0,10).replace(/-/g,'')!==clean||
    clean<SPANISH_DAILY_START||[0,6].includes(jsDate.getUTCDay()))return [];
 return [1,2,3].map(n=>'DAY_'+clean+'_0'+n);
}
function spanishDailyOrdinal(stamp){
 const start=Date.UTC(2026,10,11);
 const target=Date.UTC(Number(stamp.slice(0,4)),Number(stamp.slice(4,6))-1,Number(stamp.slice(6,8)));
 const diff=Math.floor((target-start)/86400000);
 return Math.floor(diff/7)*5+[0,1,2,2,2,3,4][diff%7];
}
function rotateSpanishQuestions(list,perDay,ordinal){
 const first=(ordinal*perDay)%list.length;
 return Array.from({length:perDay},(_,i)=>list[(first+i)%list.length]);
}
function spanishDailySelection(stamp){
 const bank=spanishDailyQuestionBank(),ordinal=spanishDailyOrdinal(stamp);
 return Object.fromEntries(Object.entries(SPANISH_DAILY_COUNTS).map(([kind,count])=>
  [kind,rotateSpanishQuestions(bank.groups[kind],count,ordinal)]));
}
function spanishDailyPublicQuestion(entry){
 const q=entry.question,head='Espagnol · Leçon '+entry.lessonNumber+' — ';
 const base={
  sourceId:entry.sourceId,
  skill:'Espagnol : '+(entry.kind==='conj'?'conjugaison':entry.kind==='gap'?'phrases à compléter':entry.kind==='write'?'traduction écrite':'compréhension'),
  lessonName:entry.lessonTitle
 };
 if(entry.kind==='qcm'){
  return {...base,type:'mc',
   q:head+'Que signifie en français « '+q.sourceEs+' » ?',
   options:q.choices.slice(),right:q.right,why:q.explanation};
 }
 if(entry.kind==='gap'){
  return {...base,type:'text',
   q:head+'Complète en espagnol : « '+q.stem+' » (en français : '+q.sourceFr+').',
   right:q.right,why:q.explanation};
 }
 if(entry.kind==='conj'){
  return {...base,type:'text',
   q:head+'Conjugue au présent : '+q.stem,
   right:q.right,why:q.explanation};
 }
 return {...base,type:'text',
  q:head+'Traduis en espagnol : « '+q.sourceFr+' ».',
  right:q.right,why:q.explanation};
}
export function buildSpanishDailyMission(id){
 if(!isSpanishDailyMissionId(id))return null;
 const m=SPANISH_DAILY_FORMAT.exec(id),stamp=m[1],num=Number(m[2]);
 if(!spanishDailyMissionIds(stamp).includes(id))return null;
 const lists=spanishDailySelection(stamp);
 // Les trois missions partagent les sélections du jour, sans question commune.
 const used={qcm:0,gap:0,write:0,conj:0};
 const chosenByMission=[[],[],[]];
 for(let mission=0;mission<3;mission++){
  for(const kind of SPANISH_DAILY_KINDS){
   chosenByMission[mission].push(lists[kind][used[kind]++]);
  }
 }
 const chosen=chosenByMission[num-1];
 return {
  id,title:'Défi du jour · Mission '+num+' / 3',
  description:'10 questions de révision d’espagnol : 2 QCM, 3 phrases à compléter, 3 traductions et 2 conjugaisons.',
  level:'Mission quotidienne',subject:'Défis',
  lesson:chosen[0].lessonId,kind:'daily',category:'challenge',
  period:stamp.slice(0,4)+'-'+stamp.slice(4,6)+'-'+stamp.slice(6,8),
  questionBank:'spanish-ent-v1',
  realLessons:[...new Set(chosen.map(x=>x.lessonTitle))],
  questions:chosen.map(spanishDailyPublicQuestion)
 };
}
export function gradeSpanishDailyMission(mission,responses){
 if(!mission||!isSpanishDailyMissionId(mission.id)||!Array.isArray(responses)||
    mission.questions?.length!==10||responses.length!==10)throw Error('Réponses invalides');
 const bank=spanishDailyQuestionBank();
 const answers=mission.questions.map((item,i)=>{
  const source=bank.byId.get(item.sourceId);
  if(!source)throw Error('Question espagnole introuvable');
  const q=source.question,value=responses[i];
  if(q.kind==='qcm'&&(!Number.isInteger(Number(value))||!String(value).trim()||Number(value)<0||Number(value)>3))
   throw Error('Choix espagnol invalide');
  if(q.kind!=='qcm'&&(typeof value!=='string'||!value.trim()||value.length>200))
   throw Error('Réponse écrite espagnole invalide');
  const candidate=q.kind==='qcm'?Number(value):value.trim();
  const possibilities=q.kind==='qcm'?[q.right]:answerVariants(q,VERBS);
  const mark=possibilities.map(expected=>({...evaluateAnswer(candidate,expected,q.kind),expected}))
   .sort((a,b)=>b.points-a.points)[0];
  const feedback=explainSpanishResponse(q,candidate,mark,VERBS,BANK[source.lessonId]);
  return {
   question:item.q,
   response:String(value),
   correct:mark.points===1,
   points:mark.points,
   expected:q.kind==='qcm'?q.choices[q.right]:q.right,
   skill:item.skill,
   explanation:(feedback.feedback||'')+' '+(feedback.rule||q.explanation||'')
  };
 });
 return {score:answers.reduce((sum,item)=>sum+item.points,0),total:10,
  needsReview:false,answers};
}
