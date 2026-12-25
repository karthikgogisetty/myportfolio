const projects = [
 ['AI Governance','Can this brief go to an AI tool? Swap a public announcement for a customer list and watch the decision change.','policy','Public brief','Customer list','Approved · Public material','Hold · Personal data','The policy and requests are fictional. No prompt reaches a model.'],
 ['AgentGateway','A chat model can write a reply. Looking up an order takes a tool. I route both requests through one gateway.','gateway','Draft a reply','Find an order','LLM · Draft ready','MCP · Order found','Both routes are simulated. No tool receives a request.'],
 ['ML Ops','Shipping a model is half the job. I track how long people wait for an answer when traffic picks up.','ops','Normal load','Traffic spike','p95 latency · 82 ms','p95 latency · 316 ms','The latency chart uses illustrative values.'],
 ['Merchant Intelligence','What does Tara Mart sell? The sign gives us a name. Rice, pulses and packaged snacks point to a grocery store.','shop','Read sign','Classify stock','Tara Mart · Sign detected','Grocery stores · MCC 5411','This single storefront is a built-in sample.'],
 ['Deepfake Detection','Could a face swap clock me in for work? Compare the original photo with the altered one.','swap','Original','Face swap','Original photo','Simulated swap · Review','The two portraits are preloaded. The demo never opens your camera.'],
 ['Face Match','My card photo and a sunny-day selfie look different. Would they pass the same identity check?','match','Compare','Show result','Sample ID + simulated selfie','Simulated result · Match','The selfie is AI-generated. No biometric template or real match score is created.'],
 ['Document Tampering','The line items add up to 47.00. Change one digit in the total and see where a reviewer should look.','bill','Original','Edited total','Items agree · 47.00','Mismatch · 97.00','The invoice is fictional and the edit is preset.'],
 ['Document PII Masking','A reviewer needs the invoice total. They don’t need the buyer’s name or email.','mask','Detect','Mask','2 personal fields found','2 fields hidden · Total visible','The sample contact is fictional. Masking affects the display only.'],
 ['Document OCR','A crumpled café receipt goes in. The date, merchant and total come out as fields you can search.','receipt','Receipt','Extract fields','The Corner Café','12 Mar 2025 · Total 8.00','The extracted values are preset. No OCR service receives an image.'],
 ['Document Validation','Before reading a document, I check which layout it follows. An unfamiliar version gets a second look.','passport','Known layout','Unfamiliar layout','Passport · Layout recognised','Route for layout review','The project may use an LLM for review. This example sends no document or fields to a provider.'],
 ['Single-Tenant Deployments','I help clients run our software inside their own cloud. Switch tenants to see where each request stays.','cloud','Client A','Client B','A · Dedicated environment','B · Dedicated environment','The diagram uses fictional environments and no client credentials.'],
 ['Melanoma Detection','If I rotate the same skin image, should the prediction change? I explored that question while training on over 3,000 images.','skin','Original','Rotate','Illustrative image','Same sample · Rotated 90°','This image is synthetic. The demo makes no medical assessment.']
];

function scene(type, alternate) {
 const routes = {
  policy: [alternate?'customers.csv':'release-notes.pdf','Policy check',alternate?'Review':'Allow'],
  gateway: ['Request','Gateway',alternate?'Order tool':'Model'],
  cloud: ['API','Model','Storage']
 };
 if(routes[type]) return '<div class="pipeline"><strong>'+({policy:'AI usage policy',gateway:'Request trace',cloud:alternate?'Client B / cloud':'Client A / cloud'})[type]+'</strong><div>'+routes[type].map(label=>'<span>'+label+'</span>').join('<i></i>')+'</div></div>';
 if(type==='ops') return '<div class="chart">Response time · last 15 min<div>'+[21,26,20,29,31,23,28,32,25,20,29,26,33,31,26,25,22,30,24,26].map((h,i)=>'<i style="height:'+(alternate&&i>11?h*2.9:h)+'%;animation-delay:'+i*35+'ms"></i>').join('')+'</div></div>';
 if(type==='match') return '<div class="pair"><div><i></i>Karthik Gogisetty</div><i></i></div>';
 if(type==='mask')return '<div class="paper">BILL TO<br><strong>'+(alternate?'██████<br>██████████':'Ada Rao<br>ada@example.com')+'</strong><hr>Total &nbsp; 47.00</div>';
 return '<div class="sample"></div>'+(type==='bill'?'<b class="amount">TOTAL &nbsp; '+(alternate?'97':'47')+'.00</b>':'');
}
const projectObserver=new IntersectionObserver(entries=>{
 for(const entry of entries) entry.target.classList.toggle('playing',entry.isIntersecting);
});
for(const [title,copy,type,left,right,first,second,privacy] of projects){
 const card=document.createElement('article');
 card.className='card reveal';
 card.innerHTML='<div class="preview '+type+'" aria-live="polite"></div><div class="choices"><button>'+left+'</button><button>'+right+'</button></div><h3>'+title+'</h3><p>'+copy+'</p><details class="data-note"><summary>How this demo handles data</summary><p>'+privacy+' Your choice stays in the page until you switch or reload. No scan history is saved.</p><a href="#demo-privacy">Privacy and terms ↗</a></details>';
 const preview=card.querySelector('.preview');
 const buttons=card.querySelectorAll('button');
 function select(index){
  preview.classList.toggle('alternate',!!index);
  preview.innerHTML=scene(type,index)+'<output>'+(index?second:first)+'</output>';
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
 }
 buttons.forEach((button,i)=>button.onclick=()=>select(i));
 select(0);
 $('#cards').append(card);
 projectObserver.observe(preview);
}
