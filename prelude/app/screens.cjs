// Original illustrations of the observed interface states. All records are fictional.
const fs=require('node:fs')
const box=(x,y,w,h,fill='#fff',r=0,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
const txt=(x,y,str,size=16,weight=400,color='#201e1c',mono=false)=>`<text x="${x}" y="${y}" font-family="${mono?'monospace':'Arial,sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${color}">${str}</text>`
const svg=(id,w,h,body)=>fs.writeFileSync('public/'+id+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" lang="pt-BR">${body}</svg>`)
const green='#08785c',gray='#615e58'
const muted=(y,s)=>txt(46,y,s,17,400,gray,true)
const action=(y,str,w)=>box(46,y,w,48,green,6)+txt(65,y+30,str,17,600,'white')
const heading=(y,s)=>txt(46,y,s,30,600)
const base=i=>box(0,0,660,750,'#fbfbfa')+'<path d="M46 52l15-12 15 12v17H65V58h-8v11H46z" stroke="'+green+'" fill="none" stroke-width="2"/>'+txt(86,63,'Soleira',24,700,'#161615',true)+(i?muted(111,'Sua carteira')+txt(552,111,i+' de 3',16,400,gray,true)+box(46,127,568,1,'#dbdad7'):'')
svg('dates',660,750,base(1)+heading(201,'A carteira se concentra')+heading(236,'nestes vencimentos')+txt(44,345,'Dia 10',68,600,'#161615',true)+box(46,370,538,11,'#1c1a18')+muted(417,'4 contratos')+muted(472,'Dia 05 · 1')+box(46,486,134.5,7,'#bdbab5')+muted(527,'Dia 20 · 1')+box(46,541,134.5,7,'#bdbab5')+action(609,'Continuar',127)+muted(712,'Escolher outro arquivo'))
svg('total',660,750,base(2)+txt(42,274,'R$ 9.000',77,500,'#181715',true)+box(46,310,376,2,green)+muted(351,'em aluguel administrado por mês')+txt(46,435,'6 contratos · 4 proprietários',20,400,'#1c1917',true)+action(508,'Continuar',127)+txt(198,538,'Voltar',17,400,gray))
svg('signup',660,750,base(3)+txt(46,205,'Nada disso exigiu digitar uma linha.',17,500,green)+heading(260,'Crie sua conta e a carteira')+heading(298,'continua daqui.')+box(46,355,558,1,'#dedcd9')+muted(397,'Já entendemos')+txt(308,397,'5 relações completas',20,500,'#191716',true)+box(46,421,558,1,'#dedcd9')+muted(462,'Falta você decidir')+txt(428,462,'1 pergunta',20,500,'#191716',true)+box(46,484,558,1,'#dedcd9')+action(537,'Criar conta e continuar',234)+txt(310,567,'Já tenho conta',17,600))
svg('review',660,750,base(0)+txt(46,154,'Rua das Flores, 120',18,500,green)+heading(201,'Nome do inquilino vazio.')+txt(46,277,'Nome do inquilino',17,600)+box(46,294,432,53,'white',7,'#cbc9c7')+action(380,'Salvar esta correção',218))
const fields=[
 ['Cidade origem','Curitiba · Londrina · São Paulo','Cidade origem'],
 ['Cidade destino','Santos · Itu · Recife','Cidade destino'],
 ['Qtd.','10 · 20 · 40','Número de embarques'],
 ['UF origem','PR · PR · SP','UF origem'],
 ['UF destino','SP · SP · PE','UF destino'],
 ['Cliente','A01 · A02 · A03','Código do cliente'],
 ['Operação','FTL · FTL · FTL','Tipo operacional']
]
const blue='#2456d9',ink='#152338',line='#d4dce6'
const button=(x,y,w,label,color=blue)=>box(x,y,w,40,color,6)+txt(x+14,y+26,label,16,500,'#fff')
for(const small of [false,true]){
 const W=small?540:1240,H=small?520:636
 const name=id=>id+(small?'-small':'')
 for(const [n,id] of ['initial','auto','search','mapped'].entries()){
 const ready=n===3
 const X=small?242:444,R=small?520:868
 let content=box(0,0,W,H)+txt(24,47,'Mapeamento',25,700,ink)+button(W-247,19,109,'Auto-map',n===0?blue:'#526582')+button(W-126,19,101,'Próximo',ready?blue:'#8fa6de')
 content+=txt(24,95,'Mapeados: '+[0,6,6,7][n]+'/7',17,500,ink)
 if(!ready)content+=box(20,115,W-40,48,'#fff2f0',6,'#e8c4bd')+txt(34,145,n?'Faltando obrigatórios: Número de embarques':'Ajuste o mapeamento',small?16:18,600,'#a22e23')
 const top=ready?127:186
 content+=txt(30,top+10,'Coluna da planilha',16,500,'#516078')+txt(X,top+10,'Campo do BID',16,500,'#516078')
 fields.slice(0,small?3:7).forEach(([key,example,field],i)=>{
 const y=top+25+i*(small?68:59),active=n>0&&(ready||i!==2)
 content+=box(20,y,R-20,small?68:59,i===2?'#eff5ff':'#fbfcfd',0,line)+txt(32,y+28,key,18,600,ink)+txt(32,y+51,example,small?13:15,400,'#46546a')
 content+=box(X,y+11,R-X-10,45,'#fff',6,n===2&&i===2?blue:line)+txt(X+12,y+40,active?'✓  '+field:'Selecionar campo…',small?16:18,500,active?ink:'#657188')+txt(R-38,y+38,'⌄',17,400,ink)
 })
 if(!small){
 content+=box(896,top-10,324,431,'#fff',8,line)+txt(918,top+28,'Campos do BID',20,700,ink)+box(918,top+52,274,40,'#fff',6,line)+txt(932,top+78,'Buscar campo…',16,400,'#516078')
 ;['Código do cliente','UF origem','Cidade origem','UF destino','Cidade destino','Tipo de veículo'].forEach((v,i)=>{content+=txt(922,top+131+i*40,'⁝  '+v,16,500,ink)})
 content+=box(918,top+347,274,42,'#fff',5,line)+txt(930,top+374,'Truck',17,500,ink)
 }
 if(n===2){const y=top+(small?216:198);content+=box(X,y,R-X-10,111,'white',7,'#a5b1c6')+box(X+9,y+9,R-X-28,37,'white',4,line)+txt(X+20,y+34,'embarques',17,400,ink)+box(X+8,y+57,R-X-26,44,'#eaf1ff',5)+txt(X+20,y+85,'Número de embarques',17,600,blue)}
 svg(name(id),W,H,content)
 }
 const values=[['Origem','Curitiba','Londrina','São Paulo'],['Destino','Santos','Itu','Recife'],['Veículo','Truck','Truck','Truck'],['Embarques','10','20','40']]
 if(!small)values.unshift(['Cliente','A01','A02','A03'],['UF origem','PR','PR','SP'],['UF destino','SP','SP','PE'])
 let preview=box(0,0,W,H)+txt(24,50,'Prévia',26,700,ink)+button(W-128,24,106,'Criar BID')+txt(24,94,'Confira como os dados ficam após o mapeamento',17,400,'#516078')
 for(let j=0;j<4;j++){
 preview+=box(18,133+j*67,W-36,67,j?'white':'#f4f6fb',0,line)
 values.forEach((col,k)=>{preview+=txt(28+(W-38)*k/values.length,174+j*67,col[j],small?16:18,j?400:600,ink)})
 }
 svg(name('preview'),W,H,preview)
}
