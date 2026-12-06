import {CASES,NUMBERS,NOUNS} from './content.mjs?v=20261204-endings-vigraha';
import {PARADIGMS,answersMatch} from './study.mjs?v=20261204-combined-practice';
import {endingPracticeParadigm,endingAnswersMatch} from './paradigm-endings.mjs?v=20261204-combined-practice';
import {nounMatchesType,isNounChartModel} from './noun-scope.mjs?v=20261206-exam-nouns';

const nounsByStem=new Map(NOUNS.map(n=>[n.stem,n]));
export const NOUN_PRODUCTION_QUESTIONS=PARADIGMS.filter(p=>p.kind==='noun').flatMap(p=>{
 const endings=endingPracticeParadigm(p);
 return p.forms.flatMap((row,r)=>row.map((answers,c)=>({
  id:`noun-form:${p.id}:${CASES[r]}:${NUMBERS[c]}`,kind:'noun',exercise:'produce',
  lemma:p.lemma,stem:p.stem,group:p.group,gender:p.gender,
  case:CASES[r],number:NUMBERS[c],answers:[...answers],
  endingAnswers:[...endings.forms[r][c]],endingHint:endings.endingHint
 })));
});
export function nounProductionPool({type='all',stem='all'}={}){
 return NOUN_PRODUCTION_QUESTIONS.filter(q=>nounMatchesType(q,type)&&(stem==='all'?isNounChartModel(q):q.stem===stem));
}
export function assessNounProduction(q,value,endingsOnly=false){
 return endingsOnly?endingAnswersMatch(value,q.endingAnswers):answersMatch(value,q.answers);
}
export function givenNounParsing(q){
 if(q.kind!=='noun')return q;
 return {...q,givenGender:nounsByStem.get(q.lemma)?.gender||q.analyses[0]?.gender};
}
