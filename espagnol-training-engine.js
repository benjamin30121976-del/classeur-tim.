(()=>{'use strict';
/* Questions déterministes pour 15 sous-leçons : 5 QCM + 5 écrits, 10 questions chacun.
   Le même moteur est utilisé sur le site et dans la fonction de notation serveur. */
function parseSpanishTrainingId(id){
 const m=/^SP([QW])_(L(?:0[1-9]|1[0-5]))_0([1-5])$/.exec(String(id||""));
 return m?{id,mode:m[1],lesson:m[2],series:Number(m[3])}:null;
}
function normalizeSpanishAnswer(value){
 return String(value??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/[’']/g,"").replace(/[¿?¡!.,;:()"]/g," ")
  .replace(/\s+/g," ").trim();
}
function evaluateSpanishTask(task,responses){
 if(!task||!Array.isArray(task.questions)||task.questions.length!==10||
 !Array.isArray(responses)||responses.length!==10)throw Error("Réponses invalides.");
 let score=0;
 const items=task.questions.map((q,i)=>{
  const response=String(responses[i]??"").trim();
  if(response.length>300)throw Error("Une réponse est trop longue.");
  const correct=q.type==="mc"?String(q.correctIndex)===response:normalizeSpanishAnswer(response)===normalizeSpanishAnswer(q.answer);
  if(correct)score++;
  return {prompt:q.prompt,response,correct,expected:q.answer,explanation:q.note};
 });
 return {id:task.id,score,total:10,items};
}

window.TIM_SPANISH_TRAINING_ENGINE={parseSpanishTrainingId,normalizeSpanishAnswer,evaluateSpanishTask};
})();
