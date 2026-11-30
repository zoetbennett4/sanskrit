// Passive stem formation, grouped as in W6 C1 (11-4), pp. 3–4.
// Existing course exceptions are kept in a separate group.
export const PASSIVE_NOTATION=[
 ['C','consonant'],['R','resonant'],['R̥','syllabic resonant'],['a','guṇa vowel'],
 ['īya-','may reflect a root ending in i, ī, or ā']
];
export const PASSIVE_RULES=[];
export const PASSIVE_FORMATIONS=[];
function pattern(id,label,rule,example,pairs,origin='handout',inputKind='root'){
 const ruleId='passive-'+id;
 PASSIVE_RULES.push({id:ruleId,group:'passive',label,rule,example,origin,source:origin==='handout'?'W6 C1 11-4, pp. 3–4':'Earlier Perry / course reference'});
 for(const [root,...answers] of pairs){
  PASSIVE_FORMATIONS.push({
   // Keep existing card IDs so learned cards and saved attempts remain valid.
   id:`passive-${inputKind==='stem'?'aya → ya':'passive'}-${root}`,
   group:'passive',label,root,answers,rule,ruleId,origin,inputKind
  });
 }
}
pattern('cac','CaC','CaC + ya → CaCya','pac → pacya-',[
 ['pac','pacya'],['daś','daśya'],['labh','labhya']
]);
pattern('vac','vaC','vaC → uC; + ya','vad → udya-',[
 ['vad','udya'],['vac','ucya'],['vap','upya'],['vas','uṣya'],['vah','uhya']
]);
pattern('yaj','yaC · yaj','yaj → ij; + ya','yaj → ijya-',[
 ['yaj','ijya']
]);
pattern('crac','CRaC','CRaC → CR̥C; + ya','grah → gṛhya-',[
 ['grah','gṛhya'],['prach','pṛcchya'],['svap','supya']
]);
pattern('crc','CaRC / CR̥C · i, u, ṛ','CR̥C + ya → CR̥Cya','vid → vidya-',[
 ['vid','vidya'],['muc','mucya'],['sṛj','sṛjya'],['likh','likhya'],['dṛś','dṛśya']
]);
pattern('nasal','CaRC · internal nasal','Internal nasal → ∅; + ya','bandh → badhya-',[
 ['bandh','badhya'],['śaṃs','śasya']
]);
pattern('final-i','CaR / CR̥ · i, ī','{i, ī} → ī / __ ya','ji → jīya-',[
 ['ji','jīya'],['nī','nīya']
]);
pattern('final-u','CaR / CR̥ · u, ū','{u, ū} → ū / __ ya','śru → śrūya-',[
 ['śru','śrūya'],['pū','pūya'],['su','sūya']
]);
pattern('final-r','CaR / CR̥ · ṛ','ṛ → ri / __ ya','kṛ → kriya-',[
 ['kṛ','kriya'],['hṛ','hriya']
]);
pattern('final-long-r-ir','CaR / CR̥ · ṝ → īr','ṝ → īr / __ ya','stṝ → stīrya-',[
 ['stṝ','stīrya'],['tṝ','tīrya'],['kṝ','kīrya']
]);
pattern('final-long-r-ur','CaR / CR̥ · ṝ → ūr','ṝ → ūr / __ ya','pṝ → pūrya-',[
 ['pṝ','pūrya']
]);
pattern('final-n','CaR · final n','Add ya to the cited root, or an → ā / __ ya','tan → tāya- / tanya-',[
 ['tan','tāya','tanya'],['khan','khāya','khanya']
]);
pattern('final-m','CaR · final m','Cited root + ya','yam → yamya-',[
 ['yam','yamya'],['gam','gamya']
]);
pattern('final-a','Cā','ā → ī / __ ya','dā → dīya-',[
 ['dā','dīya'],['dhā','dhīya'],['mā','mīya']
]);

// These already belonged to the course deck; the new handout does not cover them.
pattern('cluster-r','CaR / CR̥ · smṛ','smṛ → smar; + ya','smṛ → smarya-',[
 ['smṛ','smarya']
],'course');
pattern('sas','śās','śās → śiṣ; + ya','śās → śiṣya-',[
 ['śās','śiṣya']
],'course');
pattern('dhyai','dhyā','dhyā retains ā; + ya','dhyā → dhyāya-',[
 ['dhyā','dhyāya']
],'course');
pattern('aya','Derived aya-stem','aya → ya in the strengthened stem','coraya- → corya-',[
 ['coraya','corya'],['gaṇaya','gaṇya'],['bhāvaya','bhāvya']
],'course','stem');

// Include the internal changes in the explanation for these individual cards.
PASSIVE_FORMATIONS.find(x=>x.root==='vas').rule='vaC → uC; s → ṣ after u; + ya';
PASSIVE_FORMATIONS.find(x=>x.root==='prach').rule='prach → pṛcch; + ya';
