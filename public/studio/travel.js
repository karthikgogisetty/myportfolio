const globe=$('#atlasMap');
globe.width=globe.height=800;
const brush=globe.getContext('2d');
const stops=[['India · Home',72.88,19.08],['Thailand',98.39,7.88],['Bali',115.19,-8.65],['Sri Lanka',79.86,6.93]];
const india=dataMaps[1];
const coastline=new Path2D(india.shape);
const texture=document.createElement('canvas');
texture.width=2000;
texture.height=834;
const land=texture.getContext('2d');
land.scale(2,2);
land.fill(new Path2D(dataMaps[0].shape));
const pixels=land.getImageData(0,0,2000,834).data;
const sphere=brush.createImageData(800,800);
const surface=new Float32Array(5*800*800);
let used=0;
const radians=Math.PI/180;
for(let y=-380;y<=380;y++){
 const lat=Math.asin(-y/380)/radians;
 const radius=Math.sqrt(380**2-y*y);
 for(let x=Math.ceil(-radius);x<=radius;x++){
  const lon=Math.asin(x/(radius||1))/radians;
  const light=.65+.35*Math.sqrt(1-(x*x+y*y)/380**2)-x*.00028-y*.00018;
  surface[used++]=4*((y+400)*800+x+400);
  surface[used++]=Math.floor((75-lat)*2000/360)*2000;
  surface[used++]=(lon+180)*2000/360;
  surface[used++]=light;
  surface[used++]=Math.abs(lat%15)<.23;
 }
}
function drawEarth(center){
 const rgba=sphere.data, shift=center*2000/360;
 for(let k=0;k<used;k+=5){
  const offset=surface[k], u=surface[k+2]+shift;
  const column=Math.floor(u >= 2000 ? u-2000 : u);
  const solid=pixels[(surface[k+1]+column)*4+3]>120;
  const light=surface[k+3]+(surface[k+4]||Math.abs(u*.012-Math.round(u*.012)) < .015 ? .12 : 0);
  rgba[offset]=(solid?161:24)*light;
  rgba[offset+1]=(solid?201:62)*light;
  rgba[offset+2]=(solid?166:96)*light;
  rgba[offset+3]=255;
 }
 brush.putImageData(sphere,0,0);
 return stops.map(([name,lon,lat])=>[name,400+380*Math.cos(lat*radians)*Math.sin((lon-center)*radians),400-380*Math.sin(lat*radians)]);
}
function drawIndia(){
 brush.clearRect(0,0,800,800);
 brush.save();
 brush.translate(48,16);
 brush.scale(.7,.7);
 brush.fillStyle='#d5e6d9';
 brush.strokeStyle='#24534b';
 brush.lineWidth=3;
 brush.fill(coastline);
 brush.stroke(coastline);
 brush.restore();
 return india.list.map(([name,x,y])=>[name,48+x*.7,16+y*.7]);
}
const coordinates={
 Mumbai:[19.08,72.88],Pune:[18.52,73.86],Goa:[15.49,73.82],Kochi:[9.93,76.27],
 Manipal:[13.35,74.79],Udupi:[13.34,74.75],Gokarna:[14.55,74.32],Kundadri:[13.55,75.17],
 Kodachadri:[13.86,74.87],Hyderabad:[17.39,78.49],Visakhapatnam:[17.69,83.22],
 Vijayawada:[16.51,80.65],Guntur:[16.31,80.44],Bapatla:[15.91,80.47],
 Tirupati:[13.63,79.42],Kanyakumari:[8.09,77.54]
};
const journeys=india.list.slice(1).map(([to],i)=>{
 const from=india.list[i][0];
 const [lat,lon]=coordinates[from], [nextLat,nextLon]=coordinates[to];
 const a=Math.sin((nextLat-lat)*radians/2)**2+Math.cos(lat*radians)*Math.cos(nextLat*radians)*Math.sin((nextLon-lon)*radians/2)**2;
 const km=Math.round(12742*Math.asin(Math.sqrt(a)));
 const mode=km<180?'Bus':km<550?'Train':'Flight';
 return {from,to,km,mode};
});
let flightFrame,view=0,inSight=false;
const played=[false,false];
const jet=new Path2D('M44 0 Q41 -6 30 -6 H11 L-12 -36 H-20 L-10 -6 L-29 -4 L-38 -15 H-44 L-40 0 L-44 15 H-38 L-29 4 L-10 6 L-20 36 H-12 L11 6 H30 Q41 6 44 0');
function marker([x,y,angle],mode,opacity){
 if(!opacity)return;
 const navy='#14243e';
 brush.save();
 brush.globalAlpha=opacity;
 brush.translate(x,y);
 brush.lineJoin='round';
 brush.strokeStyle=navy;
 brush.lineWidth=4;
 brush.shadowColor='#07142766';
 brush.shadowBlur=7;
 brush.shadowOffsetY=5;
 if(mode==='Flight'){
  brush.rotate(angle);
  brush.fillStyle='#fffdf5';
  brush.stroke(jet);
  brush.fill(jet);
  brush.shadowColor='transparent';
  brush.fillStyle='#ed5937';
  brush.fillRect(-39,-4,12,8);
  brush.fillStyle=navy;
  brush.fillRect(28,-4,5,8);
 }else{
  const train=mode==='Train';
  if(Math.cos(angle)<0)brush.scale(-1,1);
  brush.translate(0,-24);
  const body=new Path2D();
  if(train){
   body.moveTo(-47,-20);
   body.lineTo(8,-20);
   body.quadraticCurveTo(25,-20,46,6);
   body.quadraticCurveTo(53,16,30,16);
   body.lineTo(-47,16);
   body.closePath();
  }else body.roundRect(-39,-26,78,43,9);
  brush.fillStyle=train?'#f5faff':'#ffbd46';
  brush.fill(body);
  brush.shadowColor='transparent';
  brush.stroke(body);
  for(const cx of [-25,22]){
   brush.fillStyle=navy;
   brush.beginPath();
   brush.arc(cx,17,8,0,2*Math.PI);
   brush.fill();
   brush.fillStyle='#dbe6f3';
   brush.fillRect(cx-3,14,6,6);
  }
  brush.clip(body);
  brush.fillStyle=navy;
  for(let i=0;i<3;i++)brush.fillRect((train?-40:-33)+i*15,train?-13:-19,11,train?12:17);
  brush.fillRect(train?12:17,train?-14:-19,33,train?13:19);
  brush.fillStyle=train?'#157ba3':'#c24128';
  brush.fillRect(-50,5,100,6);
 }
 brush.restore();
}
const ease=t=>t*t*(3-2*t);
function flight(progress){
 const locations=view?drawIndia():drawEarth(72+23*Math.sin(Math.PI*progress/4));
 const end=view?locations.length-1:locations.length;
 const leg=Math.min(Math.floor(progress),end-1);
 const fraction=progress-leg;
 const mode=view?journeys[leg].mode:'Flight';
 if(view){
  const trip=journeys[leg];
  const key=progress===Math.floor(progress)?'stop'+progress:'leg'+leg;
  if($('#journey').dataset.key!==key){
   $('#journey').dataset.key=key;
   const caption=key.startsWith('stop')?locations[progress][0]:trip.from+' → '+trip.to+' · '+mode+' · '+trip.km+' km';
   $('#journey').innerHTML=caption+'<span>Illustrative travel modes by straight-line distance</span>';
  }
 }
 brush.lineWidth=4;
 brush.strokeStyle=view?'#ae391d':'#ffcc81';
 brush.lineCap="round";
 let plane;
 for(let i=0;i<=leg;i++){
  const [,x,y]=locations[i], [,tx,ty]=locations[(i+1)%locations.length];
  const dx=tx-x,dy=ty-y;
  const arc=view&&journeys[i].mode!=='Flight'?0:Math.min(view?35:74,Math.hypot(dx,dy)*.42);
  const t=i===leg?fraction:1;
  if(i===leg && t<1){
   brush.save();
   brush.setLineDash([5,10]);
   brush.globalAlpha=.65;
   brush.beginPath();
   brush.moveTo(x,y);
   brush.quadraticCurveTo(x+dx/2,y+dy/2-2*arc,tx,ty);
   brush.stroke();
   brush.restore();
  }
  const px=x+t*dx,py=y+t*dy-4*arc*t*(1-t);
  brush.beginPath();
  brush.moveTo(x,y);
  brush.quadraticCurveTo(x+t*dx/2,y+t*(dy/2-2*arc),px,py);
  brush.stroke();
  plane=[px,py,Math.atan2(dy-4*arc*(1-2*t),dx)];
 }
 brush.setLineDash([]);
 const current=Math.floor(progress)%locations.length;
 locations.forEach(([name,x,y],index)=>{
  brush.beginPath();
  brush.arc(x,y,index===current?12:6,0,2*Math.PI);
  brush.fillStyle=index===current?'#eb532c':'#142c55';
  brush.fill();
  brush.strokeStyle='#fffdf5';
  brush.lineWidth=2;
  brush.stroke();
 });
 marker(plane,mode,ease(Math.min(1,fraction*35,(1-fraction)*35)));
 if($('#mapLabel').textContent!==locations[current][0]){
  $('#mapLabel').textContent=locations[current][0];
  all('#places button').forEach((button,index)=>button.setAttribute('aria-pressed',index===current));
 }
}
function replay(){
 cancelAnimationFrame(flightFrame);
 played[view]=true;
 const end=view?india.list.length-1:stops.length;
 let leg=0, start=performance.now();
 function tick(time){
  const duration=view?1550+Math.min(1050,journeys[leg].km*1.5):3100;
  const elapsed=Math.max(0,time-start);
  const progress=reduce?end:leg+ease(Math.min(1,elapsed/duration));
  if(elapsed>duration+420){leg++;start=time;}
  flight(progress);
  if(progress<end)flightFrame=requestAnimationFrame(tick);
 }
 tick(start);
}
function reveal(){
 if(!reduce)globe.animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
}
function atlas(index){
 if(index!==view)reveal();
 cancelAnimationFrame(flightFrame);
 view=index;
 $('#journey').hidden=!view;
 $('#replay').textContent=view?'Replay journey ↻':'Replay flight ↻';
 all('.atlas .switch button').forEach((button,i)=>button.setAttribute('aria-pressed',i===view));
 const list=view?india.list:stops;
 globe.setAttribute('aria-label',(view?'Journey through ':'Flight through ')+list.map(point=>point[0]).join(', '));
 $('#places').replaceChildren(...list.map(([name],i)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{cancelAnimationFrame(flightFrame);played[view]=true;flight(i);reveal()};
  return button;
 }));
 $('#mapLabel').textContent='';
 flight(played[view]?(view?india.list.length-1:stops.length):0);
 if(inSight&&!played[view])replay();

}
$('#replay').onclick=replay;
atlas(0);
new IntersectionObserver(([entry])=>{
 inSight=entry.isIntersecting;
 if(inSight&&!played[view])replay();
},{threshold:.35}).observe(globe);
