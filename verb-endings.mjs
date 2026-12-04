import {VERB_ENDINGS,SYSTEMS,VOICE_LABELS} from './content.mjs?v=20261204-endings-vigraha';

// VIII–IX personal endings, including optative/imperative mood markers.
// Whitney §§698–714, 717–725. The special IX imperative -āna replaces
// the class sign. Thematic endings include the stem-final vowel instead.
export const ATHEMATIC_ENDINGS={
 present:{active:[['mi','vas','mas'],['si','thas','tha'],['ti','tas','anti']],middle:[['e','vahe','mahe'],['se','āthe','dhve'],['te','āte','ate']]},
 imperfect:{active:[['am','va','ma'],['s','tam','ta'],['t','tām','an']],middle:[['i','vahi','mahi'],['thās','āthām','dhvam'],['ta','ātām','ata']]},
 imperative:{active:[['āni','āva','āma'],[['∅ (VIII)','āna (IX)','hi (IX)'],'tam','ta'],['tu','tām','antu']],middle:[['ai','āvahai','āmahai'],['sva','āthām','dhvam'],['tām','ātām','atām']]},
 optative:{active:[['yām','yāva','yāma'],['yās','yātam','yāta'],['yāt','yātām','yus']],middle:[['īya','īvahi','īmahi'],['īthās','īyāthām','īdhvam'],['īta','īyātām','īran']]}
};

export function endingCharts({stemType='thematic',system='all',voice='all'}={}){
 return SYSTEMS.filter(s=>system==='all'||s===system).flatMap(s=>
  Object.keys(VOICE_LABELS).filter(v=>voice==='all'||v===voice).map(v=>{
   const athematic=stemType==='athematic'&&v!=='passive';
   const source=athematic?ATHEMATIC_ENDINGS:VERB_ENDINGS;
   const matrix=source[s][v==='passive'?'middle':v];
   return {
    id:`endings-${stemType}-${s}-${v}`,system:s,voice:v,
    stemLabel:v==='passive'?'ya-stems':athematic?'Classes VIII–IX':'a-stems',
    forms:matrix.map(row=>row.map(cell=>(Array.isArray(cell)?cell:[cell]).map(x=>x.startsWith('∅')?x:'-'+x))),
    note:athematic&&s==='imperative'&&v==='active'?'2nd singular: ∅ = no ending; -āna replaces the class sign.':''
   };
  })
 );
}

export function combinedEndingCharts({stemType='thematic',system='all',voice='all'}={}){
 const charts=endingCharts({stemType,system});
 return SYSTEMS.filter(s=>system==='all'||s===system).flatMap(s=>{
  const active=charts.find(c=>c.system===s&&c.voice==='active');
  const middle=charts.find(c=>c.system===s&&c.voice==='middle');
  const passive=charts.find(c=>c.system===s&&c.voice==='passive');
  const combined={
   ...middle,id:`endings-${stemType}-${s}-middle-passive`,voice:'middle-passive',voiceLabel:'Middle / passive',
   stemLabel:stemType==='athematic'?'Middle: classes VIII–IX · Passive: ya-stems':'a-stems / ya-stems',
   forms:middle.forms.map((row,r)=>row.map((cell,c)=>[...new Set([...cell,...passive.forms[r][c]])])),
   note:stemType==='athematic'?'In each cell: middle / passive; matching endings appear once.':''
  };
  return voice==='active'?[active]:voice==='all'?[active,combined]:[combined];
 });
}
