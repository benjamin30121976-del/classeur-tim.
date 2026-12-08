/* Entraînement libre indépendant des évaluations ENQ. Aucun stockage Firestore.
   Les exemples nouveaux sont construits d'après les huit leçons BIS existantes. */
const BANK={
 EN_BIS01:[
 ["Quel mot signifie « batterie » ?","drums","trumpet","guitar","piano"],
 ["Quel est le nom anglais d'un chanteur ?","singer","listener","drummer","dancer"],
 ["Que signifie « a trumpet » ?","une trompette","un tambour","un violon","un piano"],
 ["Complète : A musician ___ music.","plays","play","playing","is play"],
 ["Quel mot désigne un groupe de musiciens ?","band","sound","stage","song"],
 ["Que signifie « a work song » ?","un chant de travail","un concert","une chanson d'amour","un instrument"],
 ["Complète : They listened ___ jazz.","to","at","on","by"],
 ["Quel terme correspond à « paroles d'une chanson » ?","lyrics","drums","melody","audience"],
 ["Quel mot désigne un style musical ?","genre","trumpet","singer","stage"],
 ["Choisis la phrase correcte pour une action passée :","She played the guitar yesterday.","She play the guitar yesterday.","She plays yesterday the guitar.","She playing the guitar yesterday."]
 ],
 EN_BIS02:[
 ["Quel nom correspond à l'adjectif « dark » ?","darkness","darknesses","darking","darkful"],
 ["Complète : Her ___ impressed me. (polite)","politeness","politenes","politing","politeful"],
 ["Quel nom peut-on former à partir de « ill » ?","illness","illity","illing","illnes"],
 ["Choisis le nom correctement formé à partir de « neat ».","neatness","neatnes","neatment","neatful"],
 ["Quel nom correspond à « lazy » ?","laziness","lazyness","lazyment","lazing"],
 ["Quel nom correspond à « lonely » ?","loneliness","lonelyness","lonelying","lonelity"],
 ["Dans « softness », quelle est la base adjectivale ?","soft","softness","ness","softly"],
 ["Quel nom signifie « le calme », à partir de « calm » ?","calmness","calmnes","calming","calmly"],
 ["Complète : The ___ of the room surprised us. (quiet)","quietness","quietly","quieting","quietment"],
 ["Quel nom dérive de « fair » avec le suffixe étudié ?","fairness","fairful","fairly","fairing"]
 ],
 EN_BIS03:[
 ["Complète : We ___ a museum last Saturday. (explore)","explored","explore","explores","exploring"],
 ["Complète : He ___ a postcard yesterday. (send)","sent","sended","sends","sending"],
 ["Choisis la négation correcte :","We didn't watch TV.","We didn't watched TV.","We don't watched TV.","We weren't watch TV."],
 ["Complète : ___ she enjoy the trip?","Did","Does","Was","Is"],
 ["Quel est le passé de « take » ?","took","taked","taken","takes"],
 ["Complète : They ___ in a small hotel last week. (stay)","stayed","stay","stays","staying"],
 ["Quel mot signifie « la semaine dernière » ?","last week","next week","this evening","every week"],
 ["Complète : I didn't ___ my camera. (bring)","bring","brought","bringing","brings"],
 ["Complète : ___ you buy a souvenir yesterday?","Did","Are","Do","Were"],
 ["Choisis la phrase correcte :","My friends arrived on Monday.","My friends arrive last Monday.","My friends did arrived Monday.","My friends was arrive Monday."]
 ],
 EN_BIS04:[
 ["Quel adjectif signifie « généreux » ?","generous","jealous","lazy","nervous"],
 ["Quel adjectif est le contraire de « patient » ?","impatient","friendly","polite","helpful"],
 ["Complète : He is ___ friendly.","very","many","much","often a"],
 ["Complète : They love ___ basketball.","playing","plays","played","player"],
 ["Que signifie « I rarely get angry » ?","Je me mets rarement en colère.","Je me mets toujours en colère.","Je suis très en colère.","Je ne parle jamais."],
 ["Complète : My sister ___ helps people.","often","very","extremely","many"],
 ["Quel adjectif signifie « courageux » ?","brave","shy","careless","boring"],
 ["Choisis la phrase qui exprime un goût.","I enjoy reading.","I am read.","I reading every day.","I very read."],
 ["Que signifie « rather quiet » ?","plutôt calme","très bruyant","jamais gentil","souvent fatigué"],
 ["Complète : She is extremely ___.","helpful","helpfully","helping","helps"]
 ],
 EN_BIS05:[
 ["Mia enjoys tennis. Moi aussi :","So do I.","Neither do I.","So am I.","So does I."],
 ["Leo isn't tired. Moi non plus :","Neither am I.","So am I.","Neither do I.","Neither is I."],
 ["I was at home yesterday. Moi aussi :","So was I.","So did I.","Neither was I.","So were I."],
 ["I couldn't sleep. Moi non plus :","Neither could I.","So could I.","Neither do I.","So did I."],
 ["We play the piano, mais pas moi :","but I don't.","but I am not.","but I didn't.","but I can't."],
 ["I am ready. Moi aussi :","So am I.","So do I.","Neither am I.","So is I."],
 ["I didn't watch the match. Moi non plus :","Neither did I.","So did I.","Neither do I.","Neither was I."],
 ["I will come tomorrow. Moi aussi :","So will I.","So do I.","Neither will I.","So am I."],
 ["They like pop, mais moi j'aime le jazz :","but I like jazz.","so I don't jazz.","neither I like jazz.","but I likes jazz."],
 ["I have a dog. Moi aussi :","So do I.","Neither do I.","So am I.","Neither am I."]
 ],
 EN_BIS06:[
 ["Comment dire « J'ai quatorze ans » ?","I am fourteen.","I have fourteen.","I has fourteen.","I am fourteen year."],
 ["Complète : I live ___ France.","in","on","at","to"],
 ["Comment dire « Mon sport préféré est le tennis » ?","My favourite sport is tennis.","My favourite sport are tennis.","My sport favourite tennis.","My favourite sport tennis is."],
 ["Quelle phrase présente une activité ?","I play the piano.","I am the piano.","I playing the piano.","I plays piano."],
 ["Complète : I ___ two brothers.","have","has","am","is"],
 ["Comment dire « Je suis assez sociable » ?","I am quite sociable.","I have quite sociable.","I quite am sociable.","I am sociable quite."],
 ["Quelle question demande le lieu de résidence ?","Where do you live?","What do you like?","How old are you?","What is your name?"],
 ["Complète : I enjoy ___ with friends.","talking","talks","talked","talker"],
 ["Comment dire « Je n'aime pas les films d'horreur » ?","I don't like horror films.","I doesn't like horror films.","I not like horror films.","I am not like horror films."],
 ["Quelle phrase termine une présentation poliment ?","Nice to meet you.","Meet nice you.","I am meet you.","Nice you meet."]
 ],
 EN_BIS07:[
 ["Complète : They ___ watching a film when I arrived.","were","was","did","are"],
 ["Complète : I was cooking when the phone ___.","rang","was ring","rings","rung"],
 ["Complète : While we ___, it started to rain.","were walking","was walking","walks","were walk"],
 ["Choisis l'action en cours au passé.","She was writing.","She wrote yesterday.","She writes.","She will write."],
 ["Complète : The drummer ___ playing when the song ended.","was","were","did","has"],
 ["Complète : While he was reading, she ___ painting.","was","were","did","is"],
 ["Choisis la phrase correcte :","We were eating when Dad came home.","We was eating when Dad came home.","We were eat when Dad came home.","We eating when Dad comes home."],
 ["Complète : Yesterday he ___ the window. (open)","opened","was open","opens","opening"],
 ["Complète : What ___ you doing at eight?","were","was","did","do"],
 ["Choisis le verbe qui décrit l'événement bref : The band was rehearsing when the door ___.","opened","was opening","is opening","open"]
 ],
 EN_BIS08:[
 ["Quel mot signifie « la foule » ?","crowd","stage","guitar","verse"],
 ["Quel mot anglais correspond à « une scène » de concert ?","stage","school","street","studio lesson"],
 ["Quel mot signifie « défendre une idée » ?","defend an idea","forget an idea","hide an idea","lose an idea"],
 ["Quel mot indique une cause dans une réponse ?","because","although","before","unless"],
 ["Lis : The singers protested against injustice. Que dénoncent-ils ?","L'injustice.","La pluie.","La musique.","Le silence."],
 ["Lis : A crowd gathered outside the hall. Où se réunit-elle ?","Devant la salle.","Dans une école.","Sur scène.","Dans un train."],
 ["Lis : The band wrote a song about freedom. Quel est le sujet ?","La liberté.","Les vacances.","La nourriture.","Les instruments."],
 ["Complète : The audience ___ listening when the singer stopped.","was","were being","did","has"],
 ["Quelle formule permet de justifier une réponse à partir d'un texte ?","The text says that…","I invented that…","I don't need evidence.","I haven't read it."],
 ["Lis : Music helped the people express their anger. Quel sentiment est exprimé ?","La colère.","La joie.","La surprise.","La faim."]
 ]
};
const TITLES={EN_BIS01:'Musique',EN_BIS02:'Le suffixe -ness',EN_BIS03:'Vacances et prétérit',EN_BIS04:'Personnalité',EN_BIS05:'SO, NEITHER et BUT',EN_BIS06:'Se présenter',EN_BIS07:'Prétérit et BE-ING',EN_BIS08:'Musique et compréhension'};
export const FREE_EN_VERSION='en-free-20261208-v1';
export function englishFreeTask(id){
 const match=/^ENF_L(0[1-8])_01$/.exec(String(id||''));
 if(!match)return null;
 const lessonId='EN_BIS'+match[1],rows=BANK[lessonId];
 return {id,lessonId,title:'Entraînement libre — '+TITLES[lessonId],bankVersion:FREE_EN_VERSION,questions:rows.map(([prompt,answer,...wrong],i)=>{
  const right=(Number(match[1])+i*3)%4;
  const choices=[...wrong];choices.splice(right,0,answer);
  return {prompt,choices,right};
 })};
}
export function englishFreePublicTask(id){
 const task=englishFreeTask(id);if(!task)return null;
 return {...task,questions:task.questions.map(({prompt,choices})=>({prompt,choices}))};
}
export function gradeEnglishFree(id,answers,version){
 const task=englishFreeTask(id);
 if(!task||version!==FREE_EN_VERSION||!Array.isArray(answers)||answers.length!==10||answers.some(a=>!Number.isInteger(a)||a<0||a>3))throw Error('invalid-free-practice');
 const items=task.questions.map((q,i)=>({prompt:q.prompt,answer:q.choices[answers[i]],expected:q.choices[q.right],correct:answers[i]===q.right}));
 return {items,score:items.filter(i=>i.correct).length,total:10,xp:0,saved:false,practice:true};
}
export const FREE_EN_IDS=Object.keys(BANK).map(id=>'ENF_L'+id.slice(-2)+'_01');
