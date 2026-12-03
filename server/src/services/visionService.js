const MODELS=['gemini-3.8-flash','gemini-3.5-flash-lite'];
const RETRYABLE_STATUS=new Set([408,429,500,502,503,504]);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function requestGemini({key,model,base64,mimetype,prompt,images=[]}){
 let response;
 const input=[{type:'text',text:prompt}];
 if(base64)input.push({type:'image',data:base64,mime_type:mimetype});
 for(const image of images){
  input.push({type:'text',text:image.label});
  input.push({type:'image',data:image.base64,mime_type:image.mimetype});
 }
 for(let attempt=0;attempt<2;attempt++){
  try{
   response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{
    method:'POST',
    headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},
    signal:AbortSignal.timeout(25000),
    body:JSON.stringify({model,input,response_format:{type:'text',mime_type:'application/json'}})
   });
   if(response.ok)break;
   const body=await response.text();let detail=body;
   try{detail=JSON.parse(body).error?.message||body;}catch{}
   if(attempt===0&&RETRYABLE_STATUS.has(response.status)){await sleep(1200);continue;}
   const error=new Error(`Gemini ${model} HTTP ${response.status}: ${detail.slice(0,500)}`);
   error.status=response.status;throw error;
  }catch(error){
   if(attempt===0&&(error.name==='TimeoutError'||error.name==='AbortError'||error.name==='TypeError')){await sleep(500);continue;}
   throw error;
  }
 }
 if(!response?.ok)throw new Error(`Gemini ${model} request failed after retry`);
 const payload=await response.json();
 const raw=payload.output_text||payload.steps?.filter(step=>step.type==='model_output').flatMap(step=>step.content||[]).filter(part=>part.type==='text').map(part=>part.text).join('\\n');
 if(!raw)throw new Error(`Gemini ${model} returned no text output`);
 try{return JSON.parse(raw);}catch{throw new Error(`Gemini ${model} returned invalid JSON output`);}
}

const COMMONS_API='https://commons.wikimedia.org/w/api.php';
const SEARCH_TERM_MAP={
 '파프리카':'bell pepper','피망':'green bell pepper','상추':'lettuce','양상추':'lettuce',
 '대파':'green onion','쪽파':'scallion','양파':'onion','마늘':'garlic','당근':'carrot',
 '감자':'potato','고구마':'sweet potato','계란':'egg','달걀':'egg','두부':'tofu',
 '소시지':'sausage','햄':'ham','베이컨':'bacon','김치':'kimchi','밥':'cooked rice',
 '쌀':'rice grain','닭고기':'chicken meat','돼지고기':'pork meat','소고기':'beef',
 '버섯':'mushroom','애호박':'korean zucchini','오이':'cucumber','토마토':'tomato',
 '브로콜리':'broccoli','냉동만두':'frozen dumplings','만두':'dumplings','새우':'shrimp',
 '고추':'chili pepper','깻잎':'perilla leaves','콩나물':'soybean sprouts'
};
const COMMONS_HEADERS={'User-Agent':'HankkiEottae/1.0 (ingredient image matching; contact: app support)','Accept':'application/json'};
async function searchReferenceImages(query){
 query=SEARCH_TERM_MAP[query]||query;
 const params=new URLSearchParams({
  action:'query',generator:'search',gsrsearch:query,gsrnamespace:'6',gsrlimit:'4',
  prop:'imageinfo',iiprop:'url|extmetadata',iiurlwidth:'640',format:'json',origin:'*'
 });
 const response=await fetch(`${COMMONS_API}?${params}`,{headers:COMMONS_HEADERS,signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error(`Wikimedia image search HTTP ${response.status}`);
 const data=await response.json();
 const pages=Object.values(data.query?.pages||{});
 const results=[];
 for(const page of pages){
  const info=page.imageinfo?.[0];
  const thumb=info?.thumburl||info?.url;
  if(!thumb||!/^https:\/\/(upload\.wikimedia\.org|commons\.wikimedia\.org)\//i.test(thumb))continue;
  const meta=info.extmetadata||{};
  const clean=value=>String(value?.value||'').replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#039;/g,"'").trim();
  results.push({
   title:page.title||'Wikimedia Commons image',
   thumbnail:thumb,
   sourceUrl:info.descriptionurl||info.url,
   license:clean(meta.LicenseShortName)||'라이선스 정보 확인',
   attribution:clean(meta.Attribution)||clean(meta.Artist)||'Wikimedia Commons'
  });
  if(results.length===3)break;
 }
 return results;
}

async function downloadReferenceImage(url){
 const response=await fetch(url,{headers:COMMONS_HEADERS,signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error(`Reference image HTTP ${response.status}`);
 const finalUrl=response.url||url;
 if(!/^https:\/\/(upload\.wikimedia\.org|commons\.wikimedia\.org)\//i.test(finalUrl))throw new Error('Unexpected image host');
 const type=(response.headers.get('content-type')||'').split(';')[0].toLowerCase();
 if(!['image/jpeg','image/png','image/webp','image/gif'].includes(type))throw new Error('Unsupported reference image format');
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes.length>4*1024*1024)throw new Error('Reference image too large');
 return {base64:bytes.toString('base64'),mimetype:type};
}

async function compareCandidateImages({key,model,originalBase64,mimetype,candidates}){
 const imageParts=[];const refsByCandidate=[];
 for(const candidate of candidates){
  if(!candidate.name||candidate.name==='내용물 확인 필요')continue;
  let matches=[];
  try{matches=await searchReferenceImages(candidate.name);}catch(error){console.warn('[image-match] search failed:',candidate.name,error.message);}
  const refs=[];
  for(const match of matches){
   try{
    const downloaded=await downloadReferenceImage(match.thumbnail);
    refs.push({...match,...downloaded});
   }catch(error){console.warn('[image-match] image download failed:',error.message);}
  }
  if(refs.length)refsByCandidate.push({candidate,refs});
 }
 if(!refsByCandidate.length)return candidates.map(candidate=>({...candidate,imageMatches:[],imageComparison:null}));
 for(const group of refsByCandidate){
  for(let index=0;index<group.refs.length;index++){
   const ref=group.refs[index];
   imageParts.push({label:`후보 "${group.candidate.name}"의 인터넷 참고 이미지 ${index+1}: ${ref.title}. 이 이미지가 비교 대상입니다.`,base64:ref.base64,mimetype:ref.mimetype});
  }
 }
 const descriptions=refsByCandidate.map(group=>({
  candidateId:group.candidate.id,name:group.candidate.name,
  sourceRegion:group.candidate.sourceRegion||null,
  references:group.refs.map((ref,index)=>({index:index+1,title:ref.title}))
 }));
 const prompt=`당신은 냉장고 식재료 사진의 시각적 교차검증을 수행합니다. 첫 번째 이미지는 사용자가 촬영한 냉장고 원본입니다. 그 다음 이미지들은 아래 후보별로 인터넷에서 찾은 참고 사진입니다. 후보의 sourceRegion 좌표는 원본 이미지의 가로·세로를 각각 0~1000으로 정규화한 x,y,width,height입니다. 반드시 원본의 해당 영역을 기준으로 참고 사진들과 비교하세요. 색상, 외형, 형태, 포장 상태, 절단면 등 눈에 보이는 특징을 비교하세요. 참고 사진의 제목만 믿지 말고 실제 이미지 내용을 확인하세요. 원본에서 해당 식재료가 가려졌거나 봉지/포장 때문에 식별되지 않으면 어떤 참고 이미지가 비슷해도 정체를 확정하지 마세요. 근거가 약하면 bestImageIndex:null, confidence 0.5 미만으로 답하세요. 이미지 순서는 아래 JSON에 표시된 각 후보의 references 순서와 일치합니다. JSON만 반환: {"comparisons":[{"candidateId":"...","bestImageIndex":1,"confidence":0.0,"visualFindings":"비교 근거","verdict":"similar|uncertain|not_similar"}]}. 후보 목록: ${JSON.stringify(descriptions)}`;
 let parsed;
 try{parsed=await requestGemini({key,model,base64:originalBase64,mimetype,prompt,images:imageParts});}
 catch(error){console.warn('[image-match] Gemini comparison failed:',error.message);return candidates.map(candidate=>({...candidate,imageMatches:[],imageComparison:null}));}
 const comparisons=Array.isArray(parsed.comparisons)?parsed.comparisons:[];
 return candidates.map(candidate=>{
  const group=refsByCandidate.find(item=>item.candidate.id===candidate.id);
  if(!group)return {...candidate,imageMatches:[],imageComparison:null};
  const comparison=comparisons.find(item=>item.candidateId===candidate.id)||null;
  return {
   ...candidate,
   imageMatches:group.refs.map((ref,index)=>({
    title:ref.title,thumbnail:ref.thumbnail,sourceUrl:ref.sourceUrl,
    license:ref.license,attribution:ref.attribution,
    isBest:Boolean(comparison&&Number(comparison.bestImageIndex)===index+1)
   })),
   imageComparison:comparison?{
    confidence:Math.max(0,Math.min(1,Number(comparison.confidence)||0)),
    visualFindings:String(comparison.visualFindings||''),
    verdict:['similar','uncertain','not_similar'].includes(comparison.verdict)?comparison.verdict:'uncertain'
   }:null
  };
 });
}

export async function analyzeFridgeImage(buffer,mimetype){
 const key=process.env.GEMINI_API_KEY;
 if(!key)return {available:false,reason:'AI 키가 설정되지 않았습니다. 사진을 저장하지 않았으며 재료를 추측하지 않았습니다.',candidates:[]};
 const base64=buffer.toString('base64');
 const prompt=`냉장고 사진의 식재료 후보를 찾으세요. 보이지 않는 내용물을 절대 추측하지 마세요. 투명 봉지 안의 재료는 형태와 색이 명확해도 reviewRequired:true로 후보에만 넣고 자동 확정하지 마세요. 가려진 식재료, 냉동식품(얼음·성에·포장 때문에 형태가 불분명한 경우), 불투명 봉지, 라벨이 읽히지 않는 포장식품도 reviewRequired:true로 후보에만 넣으세요. 불투명 봉지의 내용물을 알 수 없으면 name은 "내용물 확인 필요", obscured:true로 표기하세요. 후보 이름은 색상 수식어를 빼고 표준 식재료명으로 작성하세요(노란 파프리카/빨간 파프리카는 모두 파프리카). 동일 식재료를 중복 반환하지 마세요. confidence는 0~1로, sourceRegion은 정규화된 0~1000 좌표 {x,y,width,height}로 포함하세요. 수량은 추정하지 말고 출력하지 마세요. JSON 스키마: {"candidates":[{"name":"...","confidence":0.0,"sourceRegion":{"x":0,"y":0,"width":100,"height":100},"obscured":false,"reviewRequired":false,"note":"불확실한 이유"}]}`;
 const failures=[];
 for(const model of MODELS){
  try{
   const parsed=await requestGemini({key,model,base64,mimetype,prompt});
   let candidates=(parsed.candidates||[]).map((candidate,index)=>({
    ...candidate,id:`candidate-${index}`,status:'pending',
    confidence:Math.max(0,Math.min(1,Number(candidate.confidence)||0)),
    reviewRequired:Boolean(candidate.reviewRequired||candidate.obscured||Number(candidate.confidence)<0.5),
    quantity:null
   }));
   const needsReview=candidates.filter(candidate=>candidate.reviewRequired&&!candidate.obscured&&candidate.name!=='내용물 확인 필요').slice(0,4);
   if(needsReview.length){
    try{candidates=await compareCandidateImages({key,model,originalBase64:base64,mimetype,candidates});}
    catch(error){console.warn('[image-match] comparison pipeline failed:',error.message);}
   }
   return {available:true,imageComparisonEnabled:true,imageComparisonProvider:'Wikimedia Commons + Gemini',candidates};
  }catch(error){failures.push(`Gemini ${model}: ${error.name==='TimeoutError'||error.name==='AbortError'?'request timed out':error.message}`);}
 }
 throw new Error(`모든 Gemini 모델 요청 실패: ${failures.join(' | ')}`);
}
