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
  surface[used++]=lon;
  surface[used++]=light;
  surface[used++]=Math.abs(lat%15)<.23;
 }
}
function drawEarth(center){
 const rgba=sphere.data;
 for(let k=0;k<used;k+=5){
  const offset=surface[k], longitude=surface[k+2]+center;
  const column=Math.floor((longitude+540)%360*2000/360);
  const solid=pixels[(surface[k+1]+column)*4+3]>120;
  const light=surface[k+3]+(surface[k+4]||Math.abs(longitude%15) < .23 ? .12 : 0);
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
let flightFrame,view=0,inSight=false;
const played=[false,false];
function flight(progress){
 const locations=view?drawIndia():drawEarth(72+23*Math.sin(Math.PI*progress/4));
 const end=view?locations.length-1:locations.length;
 const leg=Math.min(Math.floor(progress),end-1);
 const fraction=progress-leg;
 brush.lineWidth=4;
 brush.strokeStyle=view?'#ae391d':'#ffcc81';
 brush.setLineDash([7,6]);
 let plane;
 for(let i=0;i<=leg;i++){
  const [,x,y]=locations[i], [,tx,ty]=locations[(i+1)%locations.length];
  const dx=tx-x,dy=ty-y;
  const arc=Math.min(view?35:74,Math.hypot(dx,dy)*.42);
  const t=i===leg?fraction:1;
  const px=x+t*dx,py=y+t*dy-4*arc*t*(1-t);
  brush.beginPath();
  brush.moveTo(x,y);
  brush.quadraticCurveTo(x+t*dx/2,y+t*(dy/2-2*arc),px,py);
  brush.stroke();
  plane=[px,py,Math.atan2(dy-4*arc*(1-2*t),dx)];
 }
 brush.setLineDash([]);
 const current=Math.round(progress)%locations.length;
 locations.forEach(([name,x,y],index)=>{
  brush.beginPath();
  brush.arc(x,y,index===current?12:6,0,2*Math.PI);
  brush.fillStyle=index===current?'#eb532c':'#142c55';
  brush.fill();
  brush.strokeStyle='#fffdf5';
  brush.lineWidth=2;
  brush.stroke();
 });
 brush.save();
 brush.translate(plane[0],plane[1]);
 brush.rotate(plane[2]);
 brush.fillStyle=view?'#172855':'white';
 brush.fill(new Path2D('M31 0 Q29 -5 21 -5 L6 -5 L-10 -26 L-16 -26 L-9 -5 L-23 -4 L-30 -12 L-34 -12 L-30 0 L-34 12 L-30 12 L-23 4 L-9 5 L-16 26 L-10 26 L6 5 L21 5 Q29 5 31 0'));
 brush.restore();
 if($('#mapLabel').textContent!==locations[current][0]){
  $('#mapLabel').textContent=locations[current][0];
  all('#places button').forEach((button,index)=>button.setAttribute('aria-pressed',index===current));
 }
}
function replay(){
 cancelAnimationFrame(flightFrame);
 played[view]=true;
 const end=view?india.list.length-1:stops.length;
 const start=performance.now();
 function tick(time){
  const progress=reduce?end:Math.min(end,Math.max(0,time-start)/(view?850:2200));
  flight(progress);
  if(progress<end)flightFrame=requestAnimationFrame(tick);
 }
 tick(start);
}
function atlas(index){
 cancelAnimationFrame(flightFrame);
 view=index;
 all('.atlas .switch button').forEach((button,i)=>button.setAttribute('aria-pressed',i===view));
 const list=view?india.list:stops;
 globe.setAttribute('aria-label','Flight through '+list.map(point=>point[0]).join(', '));
 $('#places').replaceChildren(...list.map(([name],i)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{cancelAnimationFrame(flightFrame);flight(i)};
  return button;
 }));
 $('#mapLabel').textContent='';
 flight(0);
 if(inSight&&!played[view])replay();
 if(init)requestAnimationFrame(resize);
}
$('#replay').onclick=replay;
atlas(0);
new IntersectionObserver(([entry])=>{
 inSight=entry.isIntersecting;
 if(inSight&&!played[view])replay();
},{threshold:.35}).observe(globe);
