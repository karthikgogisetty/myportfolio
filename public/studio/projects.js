const projects = [
 ['AI Governance','Can this brief go to an AI tool? Swap a public announcement for a customer list and watch the decision change.','policy','Public brief','Customer list','Approved · Public material','Hold · Personal data','The policy and requests are fictional. No prompt reaches a model.'],
 ['AgentGateway','A chat model can write a reply. Looking up an order takes a tool. I route both requests through one gateway.','gateway','Draft a reply','Find an order','LLM · Draft ready','MCP · Order found','Both routes are simulated. No tool receives a request.'],
 ['ML Ops','I worked with our tech leads on a shared path from raw data to production. It connects data preparation, training and evaluation to deployment and monitoring.','ops','Training pipeline','Live monitoring','Evaluate before release','p95 latency · 316 ms','Pipeline stages and latency values are illustrative.'],
 ['Merchant Intelligence','I led Shop AI. It combines multiple photos of one business to answer ten questions, from “Is this a photo of a screen?” to “What does this shop sell?” I also benchmarked and deployed multimodal models for shop analysis.','shop','Check photos','Business profile','Storefront · Clear · Live capture','Tara Mart · Grocery · MCC 5411','This example uses a single fictional store. The outputs are preset.'],
 ['Deepfake Detection','Could a face swap clock me in for work? Compare the original photo with the altered one.','swap','Original','Face swap','Original photo','Simulated swap · Review','The two portraits are preloaded. The demo never opens your camera.'],
 ['Face Match','My card photo and a sunny-day selfie look different. Would they pass the same identity check?','match','Compare','Show result','Sample ID + simulated selfie','Simulated result · Match','The selfie is AI-generated. No biometric template or real match score is created.'],
 ['Document Tampering','For Indonesia and the Philippines, I worked on pinpointing altered regions across 14 ID types. We also checked whether a submission was a screenshot, a photocopy or a physical card.','bill','Submitted ID','Locate edit','Inspect the date of birth','Possible edit · Date of birth','The highlighted field is a simulated edit on a fictional card.'],
 ['Document PII Masking','I built a system that finds sensitive fields on identity cards and masks them before the image goes into storage or moves to another service.','mask','Find fields','Mask fields','Name and ID number detected','Redacted copy · 2 fields masked','Redaction here is visual only. The fictional values remain in the page source.'],
 ['Document OCR','Our team built OCR that extracts the fields each client needs across languages and document formats. Try pulling just the name and expiry date from this sample.','receipt','Source ID','Extract fields','Select name and expiry','Ana Reyes · 18 Sep 2030','The field values are preset. No OCR service receives an image.'],
 ['Document Validation','I worked on an object detection API that identifies international document layouts. A separate acceptability check catches issues like glare over a field before OCR.','passport','Clear capture','Flash glare','Layout detected · Fields visible','Glare over text · Retake photo','The glare is simulated. No image or extracted text reaches an LLM.'],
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
 if(type==='ops'&&!alternate) return '<div class="pipeline"><strong>Model development</strong><div><span>Prepare data</span><i></i><span>Train</span><i></i><span>Evaluate</span></div></div>';
 if(type==='ops') return '<div class="chart">Response time · last 15 min<div>'+[21,26,20,29,31,23,28,32,25,20,29,26,33,31,26,25,22,30,24,26].map((h,i)=>'<i style="height:'+(alternate&&i>11?h*2.9:h)+'%;animation-delay:'+i*35+'ms"></i>').join('')+'</div></div>';
 if(type==='match') return '<div class="pair"><div><i></i>Karthik Gogisetty</div><i></i></div>';
 if(['bill','mask','receipt','passport'].includes(type)){
  const masked=type==='mask'&&alternate;
  const edited=type==='bill'&&alternate;
  const extracted=type==='receipt'&&alternate;
  return `<div class="identity">
    <header>IDENTITY CARD · SAMPLE</header>
    <div class="portrait"></div>
    <div class="fields">
      <span class="${extracted?'found':''}">Name <b>${masked?'████████':'Ana Reyes'}</b></span>
      <span class="${edited?'suspect':''}">Birth date <b>12 May 1994</b></span>
      <span>ID number <b>${masked?'████████':'DEMO 042'}</b></span>
      <span class="${extracted?'found':''}">Expiry <b>18 Sep 2030</b></span>
    </div>
  </div>`;
 }
 return '<div class="sample"></div>';
}
const projectObserver=new IntersectionObserver(entries=>{
 for(const entry of entries) entry.target.classList.toggle('playing',entry.isIntersecting);
});
for(const [title,copy,type,left,right,first,second,privacy] of projects){
 const card=document.createElement('article');
 card.className='card reveal';
 card.innerHTML='<div class="preview '+type+'" aria-live="polite"></div><div class="choices"><button>'+left+'</button><button>'+right+'</button></div><h3>'+title+'</h3><p>'+copy+'</p><details class="data-note"><summary>How this demo handles data</summary><p>'+privacy+' Your choice stays in the page until you switch or reload. No scan history is saved.</p><a href="#demo-privacy">Privacy and terms ↗</a></details>';
 if(type==='shop'){
  card.querySelector('.data-note').insertAdjacentHTML('beforebegin','<details class="data-note"><summary>See the ten Shop AI checks</summary><p>Capture checks cover the premises, blur and whether the image came from a live scene. Sign checks cover visibility, board type, local-language text and English translation. Inventory, a billing counter and the merchant category code complete the profile.</p></details>');
 }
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

const categories = {
  'All projects': projects.map(project => project[2]),
  'AI systems': ['policy', 'gateway', 'ops', 'cloud'],
  'Computer vision': ['shop', 'swap', 'match', 'skin'],
  'Document AI': ['bill', 'mask', 'receipt', 'passport']
};
const projectCards = all('#cards article');
for (const [label, types] of Object.entries(categories)) {
  const filter = document.createElement('button');
  filter.textContent = label;
  filter.setAttribute('aria-pressed', label === 'All projects');
  filter.onclick = () => {
    all('#filters button').forEach(button => button.setAttribute('aria-pressed', button === filter));
    projectCards.forEach((card, index) => {
      card.hidden = !types.includes(projects[index][2]);
    });
  };
  $('#filters').append(filter);
}
