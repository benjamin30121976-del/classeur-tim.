// Copie du moteur de notation V16, uniquement côté serveur.
import {assessRectanglePerimeterReasoning} from './perimeter-reasoning.mjs';
import {numericMathAnswerMatches} from '../worker/math-answer-equivalence.mjs';
export const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ').trim();
// Réponses de maths : accepte les signes typographiques, les espaces et les écritures d'exposants sans changer la valeur demandée.
export const normalizeMath = value => String(value ?? '').toLowerCase().trim()
 .replace(/[−–—]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,ch=>'^'+'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch))
 .replace(/\s+/g,'').replace(/,/g,'.').replace(/[×·]/g,'*');

/* Une réponse mathématique exacte peut être rédigée sous forme de phrase.
 * N'accepter que la valeur attendue, éventuellement précédée d'un libellé clair.
 * Ne jamais prendre le dernier nombre d'un calcul approximatif comme preuve. */
function mathWrittenAnswerMatches(expected, written, question){
 // Les calculs équivalents et les phrases-réponses sont valides, à condition
 // que chaque égalité soit mathématiquement juste et que l'unité convienne.
 if(numericMathAnswerMatches(written,expected,question?.q||''))return true;
 const expectedMath=normalizeMath(expected);
 const actual=normalizeMath(written);
 if(actual===expectedMath)return true;
 const value=String(written??'').trim().replace(/[.!]\s*$/,'');
 const prompt=String(question?.q||'');
 if(/\bp[ée]rim[èe]tre\b/i.test(prompt)&&/\b(?:aire|surface)\b/i.test(value))return false;
 if(/\b(?:aire|surface)\b/i.test(prompt)&&/\bp[ée]rim[èe]tre\b/i.test(value))return false;
 if(/\b(?:pas|faux|incorrect|environ|approximativement)\b/i.test(value))return false;
 const patterns=[
  /^(?:le|la|l['’])\s*(?:périmètre|résultat|longueur|distance|réponse|valeur|mesure|fraction|aire|surface)\s*(?:(?:est|vaut|mesure|fait|donne)\s*(?:de\s*)?|[:=]\s*)/i,
  /^(?:on\s+(?:trouve|obtient|calcule)|je\s+(?:trouve|calcule)|j['’]obtiens|il\s+(?:faut|reste|y\s+a)|cela\s+(?:fait|donne)|donc|ainsi)\s*(?:[:=]|de)?\s*/i,
  /^(?:p|ac|bc|df|hi|kl|np)\s*[:=]\s*/i
 ];
 for(const re of patterns){
  if(!re.test(value))continue;
  const candidate=value.replace(re,'').trim();
  if(candidate&&normalizeMath(candidate)===expectedMath)return true;
 }
 return false;
}

export function grade(exercise, key, responses) {
 if (!exercise || !key || !Array.isArray(exercise.questions) || !Array.isArray(key.questions) || !Array.isArray(responses)) throw new Error('Invalid exercise');
 if (exercise.questions.length !== key.questions.length || responses.length !== exercise.questions.length || responses.length > 30) throw new Error('Invalid answer count');
 let score=0,total=0,needsReview=false;
 const answers=exercise.questions.map((question,i)=>{
  const rawResponse=String(responses[i] ?? '');
  const isMathBonus=exercise.kind==='bonus-day'&&exercise.subject==='Mathématiques';
  const separator=isMathBonus?rawResponse.indexOf(' ||| '):-1;
  const response=separator>=0?rawResponse.slice(0,separator):rawResponse;
  const reasoning=separator>=0?rawResponse.slice(separator+5):'';
  const structuredPerimeter=isMathBonus&&question.reasoningCheck?.kind==='rectangle-perimeter-v1';
  if(isMathBonus&&question.reasoningRequired&&!structuredPerimeter&&!reasoning.trim())throw new Error('Reasoning missing');
  if(rawResponse.length>10000)throw new Error('Answer too long');
  const secret=key.questions[i];
  let correct=null;
  if(question.type==='mc')correct=String(secret.right)===response;
  else if(question.type==='text'){
   const importedMath=exercise.timEntBatch===true&&(question.subject||exercise.subject)==='Mathématiques';
   // Ne pas utiliser normalize() sur un nombre : 0,5 et 05 sont distincts.
   // Le résultat mathématiquement équivalent vaut un point, indépendamment
   // de la virgule française, du point décimal ou de la fraction équivalente.
   const mathResponse=importedMath&&/\brésous\b/i.test(question.q||'')?response.replace(/^\s*x\s*=\s*/i,''):response;
   correct=[secret.right,...(secret.also||[])].some(x=>isMathBonus||importedMath?mathWrittenAnswerMatches(x,mathResponse,question):normalize(x)===normalize(response));
   if(isMathBonus&&!correct){const normalized=normalizeMath(response),expected=normalizeMath(secret.right);if(expected.startsWith('x=')&&normalized===expected.slice(2))correct=true;}
  }
  else if(question.type==='free')needsReview=true;
  else throw new Error('Unsupported question type');
  let points=correct===true?1:0,explanation=secret.why||'',reasoningDetails=null;
  if(structuredPerimeter){
   if(!question.reasoningRequired)throw Error('Invalid perimeter configuration');
   const assessed=assessRectanglePerimeterReasoning(reasoning,question.reasoningCheck);
   if(!assessed.validFormat)throw new Error('Reasoning missing');
   reasoningDetails={
    calculation:assessed.calculation,conclusion:assessed.conclusion,
    calculationCorrect:assessed.calculationCorrect,conclusionCorrect:assessed.conclusionCorrect
   };
   const methodCorrect=assessed.calculationCorrect&&assessed.conclusionCorrect;
   const numberCorrect=correct===true;
   correct=numberCorrect&&methodCorrect;
   points=correct?1:(numberCorrect||methodCorrect?0.5:0);
   if(!correct){
    const reason=numberCorrect?
     'Ton résultat numérique est juste, mais ton raisonnement ne suffit pas à le justifier. ':
     'Le résultat saisi ne correspond pas au périmètre attendu. ';
    explanation=reason+assessed.feedback+' '+(secret.why||'');
   }
  }
  if(correct!==null){total++;score+=points;}
  return {question:question.q,response,correct,points,expected:question.type==='mc'?question.options?.[Number(secret.right)]:secret.right,skill:question.skill||'',explanation,
   ...(isMathBonus&&question.reasoningRequired?{reasoning,...(!structuredPerimeter?{reasoningAssessment:'not-automatically-graded'}:{reasoningAssessment:'checked'})}: {}),
   ...(reasoningDetails?{reasoningDetails}:{})};
 });
 return {score,total,needsReview,answers};
}
