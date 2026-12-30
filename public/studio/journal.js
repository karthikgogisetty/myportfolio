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
}else{
 travelLink.href='/?view=travel';
 travelLink.target='_blank';
 travelLink.rel='noopener';
}

function initGallery(){
 const album=$('.album');
 const routes=$('.atlas');
 routes.id='routes';
 const menu=document.createElement('div');
 menu.className='journal-menu';
 menu.append($('#travel h2'));
 menu.insertAdjacentHTML('beforeend','<a href="#thailand">Thailand</a><a href="#india">India</a><a href="#routes">Routes</a>');
 $('#travel').prepend(menu);
 const indiaText=$('#travel > p');
 const intro=indiaText.textContent;
 indiaText.remove();
 const viewer=document.createElement('dialog');
 viewer.id='viewer';
 viewer.setAttribute('aria-label','Travel photos');
 viewer.innerHTML='<button class="dismiss" aria-label="Close photo">×</button>';
 viewer.append($('.album figure'));
 album.append(viewer);
 viewer.querySelector('.dismiss').onclick=()=>viewer.close();
 viewer.onkeydown=event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();
   turnPhoto(event.key==='ArrowLeft'?-1:1);
  }
 };
 photos.push(...indiaPhotos);
 populateFilm();
 film.setAttribute('aria-label','Travel photos');
 function chapter(name,items,offset,description){
  const story=document.createElement('article');
  story.id=name.toLowerCase();
  story.className='trip-gallery';
  story.setAttribute('aria-label',name);
  items.forEach(([title,url],i)=>{
   const button=document.createElement('button');
   const number=String(i+1).padStart(2,'0');
   button.setAttribute('aria-label','View '+title);
   button.innerHTML=`<img src="${url}" alt="" loading="${offset+i?'lazy':'eager'}">
    ${i===0?`<span class="cover-copy"><strong>${name}</strong>${description}</span>`:''}
    <span class="photo-title"><b>${number}</b>${title}</span>`;
   button.onclick=()=>{
    viewer.showModal();
    film.scrollTo({left:(offset+i)*film.clientWidth,behavior:'instant'});
    caption();
   };
   story.append(button);
  });
  album.append(story);
 }
 chapter('Thailand',thailand,0,'I came back from Thailand with 1,300 photos. Here are seven.');
 chapter('India',indiaPhotos,thailand.length,intro);
 routes.insertAdjacentHTML('beforebegin','<h2 class="route-title">routes</h2>');
 const script=document.createElement('script');
 script.src='/studio/travel.js?v=11';
 document.body.append(script);
 if(['#india','#thailand','#routes'].includes(location.hash))$(location.hash).scrollIntoView();
}
