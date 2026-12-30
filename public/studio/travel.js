const globe=$('#atlasMap');
globe.width=globe.height=800;
const brush=globe.getContext('2d');
const stops=[['India · Home',72.88,19.08],['Thailand',98.39,7.88],['Bali',115.19,-8.65],['Sri Lanka',79.86,6.93]];
const india=dataMaps[1];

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
function marker(x,y){
 brush.beginPath();
 brush.arc(x,y,26,0,2*Math.PI);
 brush.fillStyle='#c778dd59';
 brush.fill();
 brush.beginPath();
 brush.arc(x,y,12,0,2*Math.PI);
 brush.fillStyle='#c778dd';
 brush.fill();
 brush.lineWidth=4;
 brush.strokeStyle='white';
 brush.stroke();
}
const ease=t=>t*t*(3-2*t);
const board=document.createElement('div');
board.className='route-board';
$('.mapPane').after(board);
let segments,routeDot;
function drawRoute(){
 if(segments)return;
 const points=india.list.map(([,x,y])=>[x,y]);
 const paths=points.slice(1).map(([x,y],i)=>{
  const [a,b]=points[i],bend=i%2?.24:-.27;
  return `M${a} ${b} Q${(a+x)/2+(y-b)*bend} ${(b+y)/2-(x-a)*bend} ${x} ${y}`;
 });
 const bounds='-60 -55 1120 1220';
 board.innerHTML=`<div class="india-scene"><div class="relief">
 ${Array.from({length:14},(_,i)=>`<svg aria-hidden="true" viewBox="${bounds}" style="transform:translateZ(-${(14-i)*1.5}px)"><use href="#indiaOutline" fill="hsl(251 23% ${24+i*1.6}%)" stroke="#655789" stroke-width="3"/></svg>`).join('')}
 <svg viewBox="${bounds}" role="img" aria-label="India with routes between 16 stops">
 <defs>
 <path id="indiaOutline" d="${india.shape}"/>
 <linearGradient id="landTint" x2=".65" y2="1"><stop stop-color="#787792"/><stop offset=".55" stop-color="#484d69"/><stop offset="1" stop-color="#342c49"/></linearGradient>
 <pattern id="gridDots" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="1.8" fill="#abb2bf" opacity=".35"/></pattern>
 <mask id="progressMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1100">
 <g fill="none" stroke="white" stroke-width="12">${paths.map(d=>`<path d="${d}" pathLength="1" stroke-dasharray="1 1"/>`).join('')}</g></mask>
 </defs>
 <use href="#indiaOutline" stroke="#ded5f7" stroke-width="3" fill="url(#landTint)"/>

 <use href="#indiaOutline" fill="url(#gridDots)"/>
 <g fill="none" stroke-linecap="round" stroke-dasharray="1 13" stroke-width="6">
 <path d="${paths.join(' ')}" stroke="#9e92bc"/>
 <path d="${paths.join(' ')}" stroke="#ed9dff" mask="url(#progressMask)"/>
 </g>
 ${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="#282c33" stroke-width="2"/>`).join('')}
 <g class="route-dot"><circle r="26" fill="#c778dd" opacity=".35"/><circle r="12" fill="#c778dd" stroke="white" stroke-width="4"/></g>
 </svg></div></div><div class="stop-list"></div>`;
 segments=[...board.querySelectorAll('mask path')];
 routeDot=board.querySelector('.route-dot');
 india.list.forEach(([name],i)=>{
  const button=document.createElement('button');
  button.innerHTML=`<small>${String(i+1).padStart(2,'0')}</small>${name}`;
  button.onclick=()=>{
   cancelAnimationFrame(flightFrame);
   played[1]=true;
   route(i);
   const scene=board.querySelector('.india-scene');
   if(scene.getBoundingClientRect().top<70)scene.scrollIntoView({block:'center',behavior:reduce?'instant':'smooth'});
  };
  board.querySelector('.stop-list').append(button);
 });
}
function route(progress){

 const leg=Math.min(Math.floor(progress),segments.length-1);
 const t=progress-leg;
 const path=segments[leg],point=path.getPointAtLength(path.getTotalLength()*t);
 routeDot.setAttribute('transform',`translate(${point.x} ${point.y})`);
 segments.forEach((line,i)=>line.style.strokeDashoffset=i<leg?0:i===leg?1-t:1);
 const trip=journeys[leg];
 const caption=Number.isInteger(progress)?india.list[progress][0]:trip.from+' → '+trip.to+' · '+trip.km+' km';
 if($('#journey').dataset.key!==caption){
  $('#journey').dataset.key=caption;
  $('#journey').innerHTML=caption+'<span>Straight-line distance between stops</span>';
 }
 const current=Math.floor(progress);
 if(board.dataset.stop!==String(current)){
  board.dataset.stop=current;
  board.querySelectorAll('.stop-list button').forEach((button,i)=>{
   button.classList.toggle('visited',i<=current);
   button.setAttribute('aria-pressed',i===current);
  });
 }
}

function flight(progress){
 if(view)return route(progress);
 const locations=drawEarth(72+23*Math.sin(Math.PI*progress/4));
 const leg=Math.min(Math.floor(progress),locations.length-1);
 const fraction=progress-leg;
 brush.lineWidth=4;
 brush.strokeStyle='#ed9dff';
 brush.setLineDash([1,13]);
 brush.lineCap="round";
 let position;
 for(let i=0;i<=leg;i++){
  const [,x,y]=locations[i], [,tx,ty]=locations[(i+1)%locations.length];
  const dx=tx-x,dy=ty-y;
  const arc=Math.min(74,Math.hypot(dx,dy)*.42);
  const t=i===leg?fraction:1;
  if(i===leg && t<1){
   brush.save();
   brush.strokeStyle='#685884';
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
  position=[px,py];
 }
 brush.setLineDash([]);
 const current=Math.floor(progress)%locations.length;
 locations.forEach(([name,x,y],index)=>{
  brush.beginPath();
  brush.arc(x,y,6,0,2*Math.PI);
  brush.fillStyle='#fff';
  brush.fill();
  brush.strokeStyle='#282c33';
  brush.lineWidth=2;
  brush.stroke();
 });
 marker(...position);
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
 $('.atlas').classList.toggle('domestic',!!view);
 if(view){
  drawRoute();
  board.querySelector('.stop-list').before($('#journey'),$('#replay'));
 }else $('.atlas').append($('#journey'),$('#replay'));
 $('#journey').hidden=!view;
 $('#replay').textContent='Replay journey';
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
 if(!played[view]&&(inSight||view))replay();

}
$('#replay').onclick=replay;
atlas(0);
new IntersectionObserver(([entry])=>{
 inSight=entry.isIntersecting;
 if(inSight&&!played[view])replay();
},{threshold:.35}).observe(globe);
