import {base,deep,light,post,curve,round} from './exp-optics-kit.js'
export * from './exp-optics-kit.js'
export const wood='#b47744',rubber='#27384b',screen='#0b2942',mint='#63f1c9',gold='#ffbf57'
export const R=round
export const {abs,min,max,atan,atan2,acos,log10,exp}=Math
export function model(id,lesson,title,question,principle,steps,ranges,read,draw,o={}){
 return {id:'JO'+String(id).padStart(2,'0'),lesson,title,question,principle,steps:steps.split('|'),ranges,read,draw,
  icon:lesson.startsWith('P4.')||lesson.startsWith('P5.')||lesson.startsWith('X1.4.')?'Aperture':'Waves',
  center:[0,2.15,0],height:5.37,span:10.08,pitch:12,yaw:-12,...o}
}
export function rail(k,w=8.5,d=2){
 k.lift('实验台与定位尺','沿水平方向定位器材，比较相对距离。',[0,-.275,-.628],()=>{
  base(k,0,w,d)
  k.box(0,.417,0,w-.371,.08,.327,deep)
  for(let i=-20;i<=20;i++)k.box((w-.61)*i/40,.388,d/2-.234,.014,.022,i%5?.116:.259,deep)
 })
}
export function grid(c,w,h){
 c.fillStyle=screen;c.fillRect(0,0,w,h)
 c.lineWidth=1.87;c.strokeStyle='#31516a'
 for(let i=1;i<10;i++)curve(c,u=>[i*w/10,h*u],1)
 for(let i=1;i<6;i++)curve(c,u=>[w*u,h*i/6],1)
 c.lineWidth=5.13;c.strokeStyle=mint
}
export function text(c,w,h,word,x=.5,y=.5,col=light,scale=.13,align='center'){
 c.font='bold '+h*scale+'px sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle'
 c.fillText(word,x*w,y*h,w*.96)
}
export function lamp(k,x,y,z,on=true){
 k.cyl(x,y,z,.081,.069,k.ink,'z')
 const color=on?mint:'#486375'
 k.cyl(x,y,z+.042,.051,.033,{color,emissive:color,emissiveIntensity:.33},'z')
}
export function mike(k,x,y,z=0){
 post(k,x,y-.127,z)
 k.cyl(x,y,z,.13,.678,deep,'x')
 k.cyl(x-.381,y,z,.156,.213,k.steel,'x')
 for(let i=0;i<4;i++)k.ring(x-.461+i*.033,y,z,.154,.011,deep,'x')
 return k.cyl(x+.323,y,z,.152,.072,k.gold,'x')
}
