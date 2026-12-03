const MODELS=['gemini-3.8-flash','gemini-3.5-flash-lite'];
const RETRYABLE_STATUS=new Set([408,429,500,502,503,504]);
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function requestGemini({key,model,base64,mimetype,prompt}){
 let response;
 for(let attempt=0;attempt<2;attempt++){
  try{
   response=await fetch('https://generativelanguage.googleapis.com/v1beta/interactions',{
  method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key,'Api-Revision':'2026-05-20'},
  signal:AbortSignal.timeout(25000),
   body:JSON.stringify({model,input:[{type:'text',text:prompt},{type:'image',data:base64,mime_type:mimetype}],response_format:{type:'text',mime_type:'application/json'}})
   });
   if(response.ok)break;
   const body=await response.text();let detail=body;try{detail=JSON.parse(body).error?.message||body;}catch{}
   if(attempt===0&&RETRYABLE_STATUS.has(response.status)){await sleep(1200);continue;}
   const e=new Error(`Gemini ${model} HTTP ${response.status}: ${detail.slice(0,700)}`);e.status=response.status;throw e;
  }catch(error){
   if(attempt===0&&(error.name==='TimeoutError'||error.name==='AbortError'||error.name==='TypeError')){await sleep(500);continue;}
   throw error;
  }
 }
 if(!response?.ok)throw new Error(`Gemini ${model} request failed after retry`);
 const payload=await response.json();
 const raw=payload.output_text||payload.steps?.filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('\\n');
 if(!raw)throw new Error(`Gemini ${model} returned no text output`);
 let parsed;try{parsed=JSON.parse(raw);}catch{throw new Error(`Gemini ${model} returned invalid JSON output`);}return parsed;
}
export async function analyzeFridgeImage(buffer,mimetype){
 const key=process.env.GEMINI_API_KEY;
 if(!key)return {available:false,reason:'AI 키가 설정되지 않았습니다. 사진을 저장하지 않았으며 재료를 추측하지 않았습니다.',candidates:[]};
 const base64=buffer.toString('base64');
 const prompt=`냉장고 사진의 식재료 후보를 찾으세요. 보이지 않는 내용물을 절대 추측하지 마세요. 투명 봉지 안의 재료는 형태와 색이 명확해도 reviewRequired:true로 후보에만 넣고 자동 확정하지 마세요. 가려진 식재료, 냉동식품(얼음·성에·포장 때문에 형태가 불분명한 경우), 불투명 봉지, 라벨이 읽히지 않는 포장식품도 reviewRequired:true로 후보에만 넣으세요. 불투명 봉지의 내용물을 알 수 없으면 name은 "내용물 확인 필요", obscured:true로 표기하세요. 후보 이름은 색상 수식어를 빼고 표준 식재료명으로 작성하세요(노란 파프리카/빨간 파프리카는 모두 파프리카). 동일 식재료를 중복 반환하지 마세요. confidence는 0~1로, sourceRegion은 정규화된 0~1000 좌표 {x,y,width,height}로 포함하세요. 수량은 추정하지 말고 출력하지 마세요. JSON 스키마: {"candidates":[{"name":"...","confidence":0.0,"sourceRegion":{"x":0,"y":0,"width":100,"height":100},"obscured":false,"reviewRequired":false,"note":"불확실한 이유"}]}`;
 const failures=[];
 for(const model of MODELS){try{const parsed=await requestGemini({key,model,base64,mimetype,prompt});return {available:true,candidates:(parsed.candidates||[]).map((c,i)=>({...c,id:`candidate-${i}`,status:'pending',confidence:Math.max(0,Math.min(1,Number(c.confidence)||0)),reviewRequired:Boolean(c.reviewRequired||c.obscured),quantity:null}))};}catch(error){failures.push(`Gemini ${model}: ${error.name==='TimeoutError'||error.name==='AbortError'?'request timed out':error.message}`);}}
 throw new Error(`모든 Gemini 모델 요청 실패: ${failures.join(' | ')}`);
}
