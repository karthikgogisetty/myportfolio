const systems = [
 {
  title:'AI Governance',intro:'Who can use a model, which tools can it call, and what leaves the organisation? Follow a support request through AgentGateway.',
  source:'https://agentgateway.dev/docs/kubernetes/latest/documentation/mcp/tool-access/',
  options:['Read an order','Attempt a refund','Send raw PII'],
  steps:[
   ['LLM application','A support agent asks for help with order 042. The app attaches the user’s identity and a trace ID.'],
   ['AgentGateway','Verify the token issuer, audience and expiry. Map the caller to the support role. Reject invalid credentials before routing.'],
   ['Data policy','Remove unnecessary identifiers. Only the order reference and task are needed for this lookup.'],
   ['Model route','Apply the approved model list and token budget. The model proposes a tool call. It has no direct connection to the order database.'],
   ['MCP permission','Check the requested tool against the support role. Validate its arguments and restrict the order lookup to the caller’s tenant.'],
   ['Orders MCP server','Call orders.read with scoped credentials. Return only the permitted order status to the application.'],
   ['Output check','Filter the response before showing it to the support agent. The example returns “dispatched”.'],
   ['Audit & review','Record the trace ID, policy version, tool, decision and duration. Review denial patterns without copying the prompt into logs.']
  ]
 },
 {
  title:'MLOps',intro:'A spike in unreadable IDs starts the next training cycle. I worked with our tech leads to connect production signals, dataset versions, model runs and releases.',
  source:'https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning',
  options:['GCP release','AWS release','Failed evaluation'],
  steps:[
   ['Production signals','Group review outcomes by model version, document type and capture conditions. A cluster of glare-related failures becomes a sampling request.'],
   ['Collect examples','Use approved references to collect representative failures and successful controls. Check permissions, remove duplicates and separate the holdout set.'],
   ['Label & review','Annotators mark glare and unreadable regions in CVAT or Label Studio. A reviewer resolves disagreements before export.'],
   ['EDA & DVC','Explore class balance and image quality. Check train/test overlap and commit the DVC dataset pointer alongside the training code.'],
   ['Train & track','Track the dataset revision, code commit, parameters and metrics in an experiment run. Compare glare recall against the current model.'],
   ['Evaluation gate','Compare quality on each document slice and latency against the release criteria. Register a versioned model only after the checks pass.'],
   ['Service integration','Package the preprocessing and model together. Add structured application events with version, trace ID, latency and result codes.'],
   ['Canary release','Deploy the candidate to a small traffic share. Keep the previous revision available for rollback.'],
   ['Observe & resample','Compare error rates, latency and review outcomes. Investigate new clusters and send approved cases back to data collection.']
  ]
 },
 {
  title:'Single-Tenant Deployments',intro:'I help deploy solutions inside a client’s own cloud. Follow a request across the private network, application, model and storage boundaries.',
  source:'https://docs.cloud.google.com/vpc/docs/private-service-connect-deployments',
  options:['GCP project','AWS account'],
  steps:[
   ['Client boundary','Provision a dedicated client project and VPC. Scope service accounts and network rules to that environment.','Provision a dedicated client account and VPC. Restrict runtime roles and security groups to that account.'],
   ['Private entry','A consumer endpoint reaches the service attachment through Private Service Connect. An internal load balancer routes requests.','An interface endpoint reaches a PrivateLink endpoint service backed by a Network Load Balancer.'],
   ['API workload','A GKE workload authenticates the caller, validates the request schema and issues a trace ID.','An EKS workload authenticates the caller, validates the request schema and issues a trace ID.'],
   ['Inference','Private worker nodes fetch an approved model revision from Cloud Storage using Workload Identity Federation for GKE.','Private workers fetch the pinned model from S3 through a VPC endpoint using an EKS Pod Identity role.'],
   ['Data controls','A dedicated bucket uses client-managed Cloud KMS keys. Apply the agreed lifecycle policy separately to inputs and outputs.','A dedicated S3 bucket uses an AWS KMS key. Apply separate lifecycle rules to input and output prefixes.'],
   ['Operations','Cloud Logging and Monitoring receive filtered events. A deployment identity rolls out signed artifacts from Artifact Registry.','CloudWatch receives filtered events. A dedicated deployment role promotes signed images from ECR.']
  ]
 }
];
function buildSystem(system){
 const card=document.createElement('article');
 card.className='card system';
 card.innerHTML='<h3>'+system.title+'</h3><p>'+system.intro+'</p><div class="modes"></div><div class="flowchart"></div><div class="explain" aria-live="polite"></div><div class="walk"><button>← Back</button><button>Next step →</button></div>';
 let scenario=0,step=0;
 const modes=card.querySelector('.modes'),flow=card.querySelector('.flowchart');
 const [back,next]=card.querySelectorAll('.walk button');
 const governance=system===systems[0],ops=system===systems[1];
 if(ops){
  const loop=document.createElement('button');
  loop.className='loop';
  loop.textContent='↺ Review recurring errors → Collect new examples';
  loop.onclick=()=>{step=1;draw()};
  flow.after(loop);
 }

 function draw(){
  const nodes=system.steps.map(([label,description,aws])=>[label,scenario===1&&aws?aws:description]);
  let denied=-1;
  if(governance&&scenario===1){
   nodes[0][1]='A support agent asks to refund order 042. The application sends a request under a read-only support identity.';
   nodes[4]=['Refund denied','The requested orders.refund tool requires a finance role. AgentGateway denies the call before the MCP server receives it.'];
   denied=4;
  }
  if(governance&&scenario===2){
   nodes[0][1]='A user pastes a customer record containing a raw ID number into a support request.';
   nodes[2]=['PII blocked','The input policy rejects raw identifiers. No prompt reaches a model and no MCP tool runs.'];
   denied=2;
  }
  if(ops){
   nodes[7][0]=scenario===1?'AWS · EKS':'GCP · GKE';
   nodes[7][1]=(scenario===1?'Promote the image from ECR to EKS. ':'Promote the image from Artifact Registry to GKE. ')+nodes[7][1];
   nodes[8][1]=(scenario===1?'Use CloudWatch or routed logs in Kibana. ':'Use Cloud Logging and Monitoring (formerly Stackdriver) or routed logs in Kibana. ')+nodes[8][1];
   if(scenario===2){
    nodes[5]=['Release held','Glare recall improved, but false positives rose on clear images. Keep the current version live and collect hard negatives.'];
    denied=5;
   }
  }
  if(denied>=0){
   if(governance)nodes.splice(denied+1,nodes.length-denied-2);
   else nodes.splice(denied+1);
  }
  flow.replaceChildren();
  nodes.forEach(([label],i)=>{
   const node=document.createElement('button');
   node.textContent=label;
   node.setAttribute('aria-pressed',i===step);
   node.classList.toggle('blocked',i===denied);
   node.onclick=()=>{step=i;draw();flow.children[i].focus({preventScroll:true})};
   flow.append(node);
  });
  [...modes.children].forEach((button,i)=>button.setAttribute('aria-pressed',scenario===i));
  card.querySelector('.explain').textContent=nodes[step][1];
  back.disabled=step===0;
  const last=step===nodes.length-1;
  next.textContent=last?(ops?'↺ Collect new examples':'Restart ↺'):'Next step →';
  next.onclick=()=>{step=last?(ops?1:0):step+1;draw()};
 }
 system.options.forEach((name,index)=>{
  const button=document.createElement('button');
  button.textContent=name;
  button.onclick=()=>{scenario=index;step=0;draw()};
  modes.append(button);
 });
 back.onclick=()=>{if(step>0){step--;draw()}};
 draw();
 addNote(card,'Illustrative architecture. No cloud account, model or tool is contacted.',system.source,'Architecture reference');
 if(system===systems[2])card.querySelector('details').insertAdjacentHTML('beforeend',' · <a href="https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/full-stack-isolation.html">AWS isolation reference ↗</a>');
 return card;
}
function addNote(card,text,url,label){
 const note=document.createElement('details');
 note.className='data-note';
 note.innerHTML='<summary>Demo privacy &amp; sources</summary><p>'+text+' Selections stay in this page. No scan history is saved.</p>'+(url?'<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a> · ':'')+'<a href="#demo-privacy">Privacy and terms</a>';
 card.append(note);
}
const examples=[
 ['Merchant Intelligence','shop','I led Shop AI. It combines merchant photos to check image quality, capture authenticity, signage, inventory and business type. Here’s one shop in Vasai.',['Signboard','Inventory','MCC'],['Vardhman’s Super Mart','Packaged goods and sacks','Suggested MCC 5411 · Grocery'],'Photo by Renzilde, displayed with illustrative overlays. <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>. <a href="https://www.visa.com/vcom-assets/content/dam/VCOM/download/merchants/visa-merchant-data-standards-manual.pdf">Visa MCC manual</a>.','https://commons.wikimedia.org/wiki/File:Kirana_shop.jpg','Original shop photo'],
 ['Deepfake Detection','swap','Compare the same FF++ frame with two DF40 face swaps. Drag the divider across the eyes and mouth to see what each method changes.',['Real','UniFace','SimSwap'],['FF++ · Real','Real | UniFace','Real | SimSwap'],'Crops from the DF40 face-swap comparison by Yan et al., first column, real and corresponding UniFace and SimSwap rows. <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>.','https://github.com/YZY-stack/DF40/blob/main/df40_figs/df40_figs/fs_visual.png','DF40 source panel'],
 ['Face Match','match','What changes when the expression changes? Compare two captures of the same subject, then switch to a different person.',['Same person','Different person'],['Same subject · s1 / s1','Different subjects · s1 / s5'],'Olivetti Research Laboratory, Cambridge. Dataset subject labels provide the answer. No biometric score is computed.','https://www.cl.cam.ac.uk/research/dtg/attarchive/facedatabase.html','AT&T Database of Faces'],
 ['Document Tampering','bill','I worked on localising edits across 14 ID types in Indonesia and the Philippines. Compare a pasted field, a handwritten change and a payroll consistency check.',['Original','Splice','Handwriting','HRA'],['Sample ID','Pasted birth date','Handwritten edit','Illustrative employer rule'],'HRA uses a fictional payroll policy.'],
 ['Document PII Masking','mask','I built a system that locates personal information on ID cards and masks it before storage or downstream processing.',['Source','Locate','Redact'],['Sample residence permit','Name and number located','Name and number masked'],'The page visually hides fictional values. They remain in the sample source.'],
 ['Document OCR & NLP','receipt','A bank statement mixes names, dates and amounts. OCR reads the text, then NLP and the table layout tell a debit from a credit. Follow seven fields from the statement to structured output.',['Scan','Text','Entities','JSON'],['Sample bank statement','Recognised lines','NLP · Entity labels','PaddleOCR · Sample output'],'Preset OCR and NLP output. The example uses fictional fields.'],
 ['Document Identification','passport','What makes this look like a passport? Switch documents to compare the regions that support each prediction. Warmer colours show a stronger contribution to the selected class.',['Passport','Residence permit'],['Passport','Residence permit'],'Both samples are fictional. The model saw the original templates during training. This illustrates its decisions on those examples, not accuracy on unseen documents.'],
 ['Melanoma Detection','skin','I trained a classifier on over 3,000 skin images. Here, a reference mask shows the lesion boundary on a confirmed melanoma example. Segmentation answers where the lesion is, while classification asks what it is.',['Image','Overlay','Binary mask'],['ISIC 0000004','Reference boundary','White = lesion · Black = background'],'ISIC 2018 Task 1, anonymous contributors, CC0. This is the published annotation, not a medical prediction. <a href="https://api.isic-archive.com/api/v2/images/ISIC_0000004/">Image record</a>.','https://challenge.isic-archive.com/landing/2018/45/','ISIC segmentation task']
];
// The statement and sample OCR polygons share the same 500 × 290 coordinates.
const bankFields=[
 ['PERSON','Mira Das',25,91,94],['ACCOUNT','XXXX 7632',325,91,110],
 ['PERIOD','01–31 Dec 2026',25,131,151],['OPENING','₹12,400.00',325,131,110],
 ['CREDIT','+8,000.00',325,197,102],['DEBIT','−1,250.00',325,227,102],
 ['BALANCE','₹19,150.00',325,269,110]
];
const ocrSample={
 rec_texts:bankFields.map(row=>row[1]),
 rec_scores:[0.998,0.974,0.992,0.989,0.997,0.986,0.995],
 rec_polys:bankFields.map(([,,x,y,w])=>[[x,y-16],[x+w,y-16],[x+w,y+4],[x,y+4]])
};
function renderOCR(index){
 if(index===3)return '<pre tabindex="0" class="ocr-json">'+JSON.stringify(ocrSample,null,2)+'</pre>';
 if(!index)return `<div class="form-sheet"><svg viewBox="0 0 500 290" role="img" aria-label="Fictional bank statement for December 2026">
 <rect width="500" height="290" fill="#fafaf7"/>
 <rect width="500" height="47" fill="#135953"/>
 <g fill="white" font-family="sans-serif"><text x="24" y="31" font-size="23" font-weight="700">Bank statement</text><text x="350" y="29" font-size="15">SAMPLE · INR</text></g>
 <g fill="#46605f" font-family="sans-serif" font-size="14">
 <text x="25" y="68">Account holder</text><text x="325" y="68">Savings account</text>
 <text x="25" y="111">Statement period</text><text x="325" y="111">Opening balance</text>
 <rect y="143" width="500" height="29" fill="#dcebe7"/>
 <text x="25" y="163">DATE</text><text x="121" y="163">DESCRIPTION</text><text x="325" y="163">AMOUNT (₹)</text>
 <path d="M24 207H475 M24 239H475" stroke="#bacbc9"/>
 </g><g font-size="17" font-family="monospace" fill="#162e34">
 <text x="25" y="197">05 Dec</text><text x="121" y="197">NEFT credit</text>
 <text x="25" y="227">12 Dec</text><text x="121" y="227">UPI groceries</text>
 <text x="25" y="269" font-weight="bold">Closing balance</text>
 ${bankFields.map(([,value,x,y])=>`<text x="${x}" y="${y}">${value}</text>`).join('')}
 </g></svg></div>`;
 return '<div class="entities">'+bankFields.map(([field,text],i)=>{
  const label=index===2?field:(ocrSample.rec_scores[i]*100).toFixed(1)+'%';
  return '<div style="animation-delay:'+i*.07+'s"><b>'+label+'</b>'+text+'</div>';
 }).join('')+'</div>';
}
function identificationPreview(index){
 const permit=index%2===1;
 const image=permit?'permit-mrz.png':'passport.webp';
 const label=permit?'Residence permit':'Passport';
 return `<div class="paper-image">
  <img src="/studio/${image}" alt="${label}">
  ${index>=2?`<img class="activation" src="/studio/${permit?'permit':'passport'}-cam.png?v=2" alt="Grad-CAM for ${label}">`:''}
 </div>`;
}
function visual(type,index){
 if(type==='shop')return '<div class="store"><i></i></div>';
 if(type==='swap')return '<div class="wipe"><div></div></div>'+(index?'<input aria-label="Compare real and swapped frames" type="range" value="50">':'');
 if(type==='match')return '<div class="compare"><img src="/studio/orl-ref.png" alt="Reference subject"><img src="/studio/orl-'+(index?'other':'same')+'.png" alt="Comparison subject"></div>';
 if(type==='skin')return '<div class="lesion"><img src="/studio/lesion.jpg" alt="Dermoscopy image ISIC 0000004"><img src="/studio/lesion-mask.png" alt="Reference segmentation mask"></div>';
 if(type==='passport')return identificationPreview(index);
 if(type==='bill'&&index===3)return '<div class="pay">Basic pay ₹50,000<br>Policy · 40% of basic pay<br>Expected HRA ₹20,000<br>Listed HRA ₹24,000<br><b>Review ₹4,000 difference</b></div>';
 if(type==='receipt')return renderOCR(index);
 if(type==='mask')return '<div class="paper-image"><img src="/studio/permit.webp" alt="Fictional residence permit">'+(index?'<i class="field-id"></i><i class="field-name"></i>':'')+'</div>';
 return '<div class="paper-image"><img src="/studio/specimen.webp" alt="Sample identity document"><span class="dob">'+(index?'12 May 1991':'12 May 1994')+'</span></div>';

}
function buildExample([title,type,copy,labels,results,privacy,url,source]){
 const card=document.createElement('article');
 card.className='card example';
 card.innerHTML='<div class="preview '+type+'" aria-live="polite"></div><div class="choices"></div><h3>'+title+'</h3><p>'+copy+'</p>';
 const demo=document.createElement('div');
 demo.className='example-demo';
 demo.append(card.querySelector('.preview'),card.querySelector('.choices'));
 card.prepend(demo);
 const preview=demo.querySelector('.preview'),buttons=demo.querySelector('.choices');
 const explain=document.createElement('button');
 if(type==='passport'){
  explain.className='explain-map';
  explain.onclick=()=>choose(Number(preview.dataset.state)%2,!showMap);
  demo.append(explain);
 }
 let showMap=type==='passport';
 function choose(index,heat=showMap){
  showMap=heat;
  if(type==='passport'){
   explain.setAttribute('aria-pressed',heat);
   explain.innerHTML=heat?'Grad-CAM · Low <span></span> High &nbsp; Hide':'Show Grad-CAM';
  }
  preview.dataset.state=heat?index+2:index;
  preview.innerHTML=visual(type,heat?index+2:index)+'<output>'+results[index]+'</output>';
  const images=[...preview.querySelectorAll('.paper-image img')];
  if(images.length){
   preview.classList.add('loading-sample');
   Promise.all(images.map(image=>image.decode())).then(()=>{
    if(preview.contains(images[0]))preview.classList.remove('loading-sample');
   }).catch(()=>{
    if(!preview.contains(images[0]))return;
    preview.classList.remove('loading-sample');
    const retry=document.createElement('button');
    retry.textContent='Reload sample';
    retry.onclick=()=>choose(index);
    preview.replaceChildren(retry);
   });
  }else preview.classList.remove('loading-sample');
  const slider=preview.querySelector('input');
  if(slider)slider.oninput=()=>preview.style.setProperty('--split',slider.value+'%');
  preview.style.removeProperty('--split');
  [...buttons.children].forEach((button,i)=>button.setAttribute('aria-pressed',index===i));
 }
 labels.forEach((label,index)=>{
  const button=document.createElement('button');
  button.textContent=label;
  button.onclick=()=>choose(index);
  buttons.append(button);
 });
 choose(0);
 if(type==='passport')card.insertAdjacentHTML('beforeend','<details class="data-note"><summary>How the map was computed</summary><p>A small CNN learned from two synthetic templates and shifted copies. For each class, Grad-CAM averages the score gradients over each of 48 final convolutional channels, weights the activations and keeps positive contributions. Each map has its own scale. Red shows relative influence, not confidence. <a href="https://arxiv.org/abs/1610.02391">Grad-CAM paper ↗</a></p></details>');
 if(type==='receipt')card.insertAdjacentHTML('beforeend','<details class="data-note"><summary>Read the OCR output</summary><p>Each line in rec_texts pairs with a confidence in rec_scores and four corners in rec_polys at the same index. Coordinates use a 500 × 290 sample canvas. Entity labels come from a separate simulated NLP step.</p><a href="https://www.paddleocr.ai/main/en/version3.x/pipeline_usage/OCR.html">PaddleOCR output format ↗</a></details>');
 if(type==='bill')card.insertAdjacentHTML('beforeend','<details class="data-note"><summary>How to read these checks</summary><p>The payroll example assumes one employer sets housing allowance at 40% of basic pay. A mismatch prompts review. Tax exemption limits do not define a universal payroll rule.</p></details>');
 if(type==='shop')card.insertAdjacentHTML('beforeend','<details class="data-note"><summary>Ten Shop AI checks</summary><p>Shop presence, blur, live capture, sign visibility, board type, local name, English translation, inventory, billing counter and MCC. A suggested code needs confirmation against the merchant’s primary business.</p></details>');
 if(['bill','mask','passport'].includes(type)){
  privacy+=' Templates adapted from QuickSign DocXPand. <a href="/studio/docxpand-license.txt">Template license</a>.';
  url='https://github.com/QuickSign/docxpand';
  source='DocXPand templates';
 }
 addNote(card,privacy,url,source);
 const description=document.createElement('div');
 description.className='example-text';
 description.append(...card.querySelectorAll(':scope > h3,:scope > p,:scope > .explain-map,:scope > details'));
 card.append(description);
 return card;
}
const groups=['AI systems','Computer vision','Document AI'];
function appendProject(card,group){
 card.dataset.group=group;
 $('#cards').append(card);
}
appendProject(buildSystem(systems[0]),groups[0]);
appendProject(buildSystem(systems[1]),groups[0]);
for(const example of examples){
 if(example[1]==='skin')appendProject(buildSystem(systems[2]),groups[0]);
 appendProject(buildExample(example),['bill','mask','receipt','passport'].includes(example[1])?groups[2]:groups[1]);
}
for(const label of ['All projects',...groups]){
 const filter=document.createElement('button');
 filter.textContent=label;
 filter.setAttribute('aria-pressed',label==='All projects');
 filter.onclick=()=>{
  all('#filters button').forEach(button=>button.setAttribute('aria-pressed',button===filter));
  all('#cards article').forEach(card=>card.hidden=label!=='All projects'&&card.dataset.group!==label);
 };
 $('#filters').append(filter);
}
function openPrivacy(){
 if(location.hash==='#demo-privacy')$('#demo-privacy details').open=true;
}
addEventListener('hashchange',openPrivacy);
document.addEventListener('click',event=>{
 if(event.target.closest('a[href="#demo-privacy"]'))$('#demo-privacy details').open=true;
});
openPrivacy();
