import { ROWS, LIVE_IDX, DOUBTS, OPTIONS, ledger, reading, mergeExactRows, cityByPrefix, prefix, sharedPersonEvidence, sheetRow } from '../start/model.js';
export const initial=Object.freeze({birthday:null,city:null,person:null});
export { ROWS, DOUBTS, OPTIONS, ledger, reading, sheetRow };
export const duplicates=mergeExactRows(), checks=ledger(), shared=sharedPersonEvidence();
export const groups=['São Paulo','Curitiba','Berlin',null];
export function change(state,key,value){
 if(!Object.hasOwn(initial,key)||(value!==null&&!OPTIONS[key].includes(value)))throw Error('Invalid choice');
 return {...state,[key]:value};
}
export function dateOf(i,state){
 const raw=ROWS[i][4],[d,m]=raw.split('/').map(Number);
 if(DOUBTS.birthday.rows.includes(i))return state.birthday==='mar4'?{day:4,month:3,raw}:state.birthday==='apr3'?{day:3,month:4,raw}:{day:null,month:null,raw};
 return {day:d,month:m,raw};
}
export function cityOf(i,state){return ROWS[i][3]??(DOUBTS.city.rows.includes(i)&&state.city==='sp'?'São Paulo':null);}
export function derive(state){
 const contacts=[];
 for(const i of LIVE_IDX){
  if(i===4&&state.person==='same')continue;
  const sources=i===0&&state.person==='same'?[0,4]:[i];
  sources.push(...duplicates.filter(d=>d.of===i).map(d=>d.i));
  contacts.push({key:'r'+i,name:ROWS[i][0],city:cityOf(i,state),date:dateOf(i,state),emails:[...new Set(sources.map(j=>ROWS[j][1]))],phones:[...new Set(sources.map(j=>ROWS[j][2]))],groups:[...new Set(sources.map(j=>ROWS[j][5]))],sources});
 }
 return {contacts,summary:reading(state),pending:Object.keys(initial).filter(k=>state[k]===null).length,duplicate:duplicates.length};
}
export const cityEvidence=DOUBTS.city.rows.map(i=>({i,prefix:prefix(ROWS[i][2]),known:[...cityByPrefix().get(prefix(ROWS[i][2])).cities]}));
