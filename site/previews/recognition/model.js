// Independent synthetic reference model. No product code or data.
export const fixtures = Object.freeze({
  ordinary: Object.freeze([
    ['A01',120000,5],['A02',180000,5],['A03',95000,5],['A04',155000,5],
    ['A05',210000,5],['A06',130000,5],['A07',140000,12],['A08',110000,20],
    ['A09',175000,12],['A01',120000,5],['A10',null,15],['A11',105000,5]
  ]),
  sparse: Object.freeze([['B01',80000,null],['B02',90000,null],['B03',100000,8],['B04',120000,22]]),
  empty: Object.freeze([['C01',null,null],['C02',null,null]])
});
export function analyze(key, corrected=false){
  if(!Object.hasOwn(fixtures,key)) throw new Error('Unknown synthetic fixture');
  const rows=fixtures[key].map(([id,cents,due],i)=>({id,cents:corrected&&key==='ordinary'&&id==='A10'?125000:cents,due,row:i+2}));
  const seen=new Set();let recognized=0,created=0,existing=0,duplicates=0,pending=0,totalCents=0;
  const dates=new Map(); const accepted=[];
  const classified=rows.map(row=>{
    let status;
    if(!Number.isSafeInteger(row.cents)||row.cents<=0){pending++;status='pending';}
    else {recognized++;
      if(seen.has(row.id)){duplicates++;status='duplicate';}
      else {seen.add(row.id);accepted.push(row);totalCents+=row.cents;if(row.id==='A11'){existing++;status='existing';}else{created++;status='new';}
      if(Number.isInteger(row.due)&&row.due>=1&&row.due<=31)dates.set(row.due,(dates.get(row.due)||0)+1);}
    }
    return {...row,status};
  });
  const known=[...dates.values()].reduce((a,b)=>a+b,0);
  const ranked=[...dates].sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
  const top=ranked[0];const insight=top&&known*2>=accepted.length&&top[1]*2>known?{kind:'date',day:top[0],count:top[1],known}:{kind:'scale',count:accepted.length};
  return {rows:classified,recognized,unique:accepted.length,created,existing,duplicates,pending,totalCents,known,insight};
}
export function validState(raw){return raw&&raw.version===1&&Object.hasOwn(fixtures,raw.fixture)&&Number.isInteger(raw.scene)&&raw.scene>=0&&raw.scene<=4&&typeof raw.corrected==='boolean'&&typeof raw.confirmed==='boolean'&&(!raw.confirmed||raw.scene===4)&&(!raw.corrected||raw.fixture==='ordinary')&&(raw.scene===0||analyze(raw.fixture).recognized>0);}
export function initial(fixture='ordinary'){return {version:1,fixture,scene:0,corrected:false,confirmed:false}}
export function transition(state,event){
 if(!validState(state))throw new Error('Invalid state');
 const facts=analyze(state.fixture,state.corrected);
 switch(event){
 case 'next': return facts.recognized>0&&state.scene<4?{...state,scene:state.scene+1}:state;
 case 'back': return state.scene>0?{...state,scene:state.scene-1,confirmed:false}:state;
 case 'correct': return state.scene===3&&state.fixture==='ordinary'?{...state,corrected:true}:state;
 case 'confirm': return state.scene===4?{...state,confirmed:true}:state;
 default: return state;
 }
}
