const travelLink=$('nav a[href="#travel"]');
if(document.documentElement.classList.contains('travel-page')){
 const template=$('#travel-template');
 template.replaceWith(template.content);
 document.title='Travel · Karthik Gogisetty';
 all('nav a,footer a').forEach(link=>{
  if(link.hash && link!==travelLink)link.href='/'+link.hash;
 });
 travelLink.setAttribute('aria-current','page');
 const dataScript=document.createElement('script');
 dataScript.src='/studio/travel-data.js';
 dataScript.onload=initGallery;
 document.body.append(dataScript);
 function initGallery(){
 const gallery=document.createElement('div');
 gallery.className='trip-gallery';
 const viewer=document.createElement('dialog');
 viewer.id='viewer';
 viewer.setAttribute('aria-label','Travel photos');
 viewer.innerHTML='<button class="dismiss" aria-label="Close photo">×</button>';
 viewer.append($('.album figure'));
 $('.album').append(gallery,viewer);
 viewer.querySelector('.dismiss').onclick=()=>viewer.close();
 viewer.onkeydown=event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();
   turnPhoto(event.key==='ArrowLeft'?-1:1);
  }
 };
 const filters=document.createElement('div');
 filters.className='destinations';
 const note=document.createElement('p');
 gallery.before(filters,note);
 const albums={India:indiaPhotos,Thailand:thailand};
 for(const [name,items] of Object.entries(albums)){
  const tab=document.createElement('button');
  tab.textContent=name;
  tab.onclick=()=>{
   for(const item of filters.children)item.setAttribute('aria-pressed',item===tab);
   photos.splice(0,photos.length,...items);
   populateFilm();
   gallery.replaceChildren();
   note.textContent=name==='Thailand'?'I came back from Thailand with 1,300 photos. Here are seven.':'';
   note.hidden=!note.textContent;
   renderGallery();
  };
  filters.append(tab);
 }
 function renderGallery(){
 photos.forEach(([title,url],index)=>{
  const button=document.createElement('button');
  button.innerHTML=`<img src="${url}" alt="" loading="${index?'lazy':'eager'}"><span>${title}</span>`;
  button.onclick=()=>{
   viewer.showModal();
   film.scrollTo({left:index*film.clientWidth,behavior:'instant'});
   caption();
  };
  gallery.append(button);
 });
 }
 filters.firstChild.click();
 const mapScript=document.createElement('script');
 mapScript.src='/studio/travel.js?v=10';
 document.body.append(mapScript);
 }
}else{
 travelLink.href='/?view=travel';
 travelLink.target='_blank';
 travelLink.rel='noopener';
}
