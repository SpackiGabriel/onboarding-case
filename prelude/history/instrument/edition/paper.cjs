const {chromium}=require('playwright'),fs=require('fs');
(async()=>{let b=await chromium.launch(),p=await b.newPage()
for(const cargo of [false,true]){
let uri=await p.evaluate(cargo=>{
let c=document.createElement('canvas');c.width=768;c.height=1024;let g=c.getContext('2d')
g.fillStyle='#fff0d0';g.fillRect(0,0,768,1024)
const colors=['#1f2026','#b93c1e']
g.font='20px monospace'
const rows=cargo?[['008','CURITIBA','SANTOS','10'],['012','LONDRINA','ITU','20'],['018','SAO PAULO','RECIFE','40']]:[['A-01','05','1.200,00','01'],['A-02','10','1.500,00','02'],['A-03','10','1.800,00','03'],['A-04','20','1.100,00','04'],['A-05','10','1.400,00','05'],['A-06','10','2.000,00','06']]
for(let i=0;i<16;i++){
 const y=i*64
 g.fillStyle='#7e817a';g.fillRect(46,y,676,1.3)
 for(let x of [20,748]){g.fillStyle='#231911';g.beginPath();g.arc(x,y+32,7,0,7);g.fill()}
 let r=i%8
 let vals=r===0?(cargo?['ID','DE','PARA','QTD.']:['REF.','DIA','ALUGUEL R$','Nº']):rows[(r-1)%rows.length]
 if(r===7)vals=['','','','']
 const xs=cargo?[48,145,357,532,631,720]:[48,183,281,499,592,720]
 for(let j=0;j<xs.length;j++){
 g.fillStyle='#81807a';g.fillRect(xs[j],y,1.4,64)
 if(j<4){
 g.fillStyle=colors[(!cargo&&j===1&&vals[j]==='10')||r===0?1:0];g.font=(r===0?'bold 19px':'22px')+' monospace'
 g.fillText(vals[j],xs[j]+16,y+40)
 }}
 for(let k=0;k<5;k++)if((k*7+i*3)%5<2){g.fillStyle='#211e18';g.fillRect(645+k*14,y+18,8,26)}
}
return c.toDataURL().split(',')[1]},cargo);fs.writeFileSync('edition/'+(cargo?'routes':'rents')+'.png',Buffer.from(uri,'base64'))}
await b.close()})()
