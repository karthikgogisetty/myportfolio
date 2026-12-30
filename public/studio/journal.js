const travelLink=$('nav a[href="#travel"]');
if(document.documentElement.classList.contains('travel-page')){
 document.title='Travel · Karthik Gogisetty';
 all('nav a,footer a').forEach(link=>{
  if(link.hash && link!==travelLink)link.href='/'+link.hash;
 });
 travelLink.setAttribute('aria-current','page');
 const gallery=document.createElement('div');
 gallery.className='trip-gallery';
 const viewer=document.createElement('dialog');
 viewer.id='viewer';
 viewer.setAttribute('aria-label','Thailand photos');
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
}else{
 travelLink.href='/?view=travel';
 travelLink.target='_blank';
 travelLink.rel='noopener';
 $('#travel h2').insertAdjacentHTML('beforeend','<a class="travel-open" href="/?view=travel" target="_blank" rel="noopener" aria-label="Open travel gallery in a new tab">↗</a>');
}
