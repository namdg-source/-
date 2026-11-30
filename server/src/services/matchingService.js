import { normalizeIngredient } from '../data/synonyms.js';

function cleanItems(items=[]){
 const seen=new Set();
 return items.map(x=>typeof x==='string'?x:x?.name).filter(Boolean).map(x=>String(x).trim()).filter(x=>{
  const key=normalizeIngredient(x);if(!key||seen.has(key))return false;seen.add(key);return true;
 });
}
const has=(items,words)=>items.some(x=>words.some(w=>normalizeIngredient(x).includes(normalizeIngredient(w))));
function pick(items,words,limit=3){return items.filter(x=>words.some(w=>normalizeIngredient(x).includes(normalizeIngredient(w)))).slice(0,limit);}
function buildSteps(kind,items,seasonings,tool){
 const names=items.join(', '),season=seasonings.length?seasonings.join(', '):'선택한 양념 없이 재료 본연의 맛으로';
 const oil=seasonings.some(x=>normalizeIngredient(x)==='식용유');
 const pan=tool==='프라이팬';
 const pot=tool==='냄비';
 const microwave=tool==='전자레인지용 머그컵';
 const cook=pan?'팬':pot?'냄비':'전자레인지용 용기';
 const finish='가장 두껍거나 단단한 재료를 잘라 속까지 충분히 익었는지 확인합니다.';
 if(kind==='rice')return [
  {title:'재료 손질',instruction:`${items.join(', ')}을 한입 크기로 썰고 밥은 덩어리를 풀어 준비합니다.`,timerSeconds:60},
  {title:'재료 먼저 익히기',instruction:`${cook}에 ${items.filter(x=>normalizeIngredient(x)!=='밥').join(', ')}을 넣고 익는 데 오래 걸리는 재료부터 먼저 익힙니다. ${oil?'선택한 식용유를 조금 둘러도 좋아요.':'수분이 부족하면 불을 낮추고 타지 않게 저어 주세요.'}`,timerSeconds:180},
  {title:'밥 넣고 완성하기',instruction:`밥을 넣어 재료와 골고루 섞고 ${season}으로 간을 맞춥니다. 밥알까지 뜨겁게 데워지도록 볶아 마무리합니다.`,timerSeconds:150}
 ];
 if(kind==='pancake')return [
  {title:'재료 썰고 반죽하기',instruction:`${items.join(', ')}을 잘게 썹니다. 보유한 부침가루나 밀가루가 있다면 물과 섞어 재료를 묶을 정도로만 반죽합니다. 가루가 없다면 달걀이 있는 경우 달걀물로 재료를 묶어 주세요.`,timerSeconds:90},
  {title:'얇게 펴서 굽기',instruction:`${cook}를 중약불로 예열하고 ${oil?'선택한 식용유를 두른 뒤':'재료가 눌어붙지 않도록 불을 낮춘 뒤'} 반죽을 얇게 펼칩니다. 가장자리가 익고 밑면이 노릇해질 때까지 기다립니다.`,timerSeconds:210},
  {title:'뒤집어 익히기',instruction:`조심스럽게 뒤집어 반대쪽도 익힙니다. 두꺼운 부분까지 익었는지 확인하고 ${season}으로 마무리합니다.`,timerSeconds:180}
 ];
 if(kind==='egg')return [
  {title:'채소와 재료 준비',instruction:`${items.join(', ')}을 작게 썰고 달걀을 그릇에 풀어 준비합니다.`,timerSeconds:60},
  {title:'속재료 익히기',instruction:`${cook}에서 단단한 재료부터 먼저 익힙니다. ${oil?'선택한 식용유를 조금 사용해도 좋아요.':'약불로 천천히 익혀 타지 않게 합니다.'}`,timerSeconds:150},
  {title:'달걀 넣고 익히기',instruction:`풀어 둔 달걀을 붓거나 넣고 약불에서 천천히 익힙니다. 덜 익은 달걀이 남지 않도록 저어 주거나 뚜껑을 덮어 익힌 뒤 ${season}으로 간을 맞춥니다.`,timerSeconds:180}
 ];
 if(kind==='noodle')return [
  {title:'면과 재료 준비',instruction:`면을 준비하고 ${items.filter(x=>!has([x],['면','라면','국수','파스타'])).join(', ')}을 먹기 좋은 크기로 썹니다.`,timerSeconds:60},
  {title:'재료 익히기',instruction:`${cook}에서 채소와 단백질 재료를 먼저 익힙니다. 냄비를 선택했다면 물을 끓여 단단한 재료부터 넣습니다.`,timerSeconds:180},
  {title:'면 넣고 마무리',instruction:`면을 넣고 제품 포장에 표시된 조리 시간에 맞춰 익힙니다. ${season}으로 간을 조절하고 면과 재료가 고루 섞이면 마무리합니다.`,timerSeconds:180}
 ];
 if(kind==='potato')return [
  {title:'감자 익히기',instruction:`감자를 얇게 썰어 ${cook}에 먼저 넣고 속까지 익기 시작할 때까지 가열합니다. 전자레인지라면 용기에 담아 짧게 나누어 가열합니다.`,timerSeconds:180},
  {title:'다른 재료 더하기',instruction:`${items.filter(x=>!has([x],['감자'])).join(', ')}을 넣고 함께 익힙니다. 재료 크기에 따라 익는 순서를 조절합니다.`,timerSeconds:180},
  {title:'간 맞추기',instruction:`${season}으로 간을 맞추고 감자 중심부까지 부드럽게 익었는지 확인합니다.`,timerSeconds:90}
 ];
 if(kind==='protein')return [
  {title:'재료 손질',instruction:`${items.join(', ')}을 먹기 좋은 크기로 자릅니다. 고기나 생선은 다른 재료와 도마·칼을 구분해 손질합니다.`,timerSeconds:90},
  {title:'단백질 재료 먼저 익히기',instruction:`고기나 생선이 있다면 ${cook}에서 먼저 충분히 익힙니다. 겉면만 익히지 말고 가장 두꺼운 부분까지 익혀 주세요.`,timerSeconds:240},
  {title:'채소 넣고 마무리',instruction:`채소를 넣어 익히고 ${season}으로 간을 맞춥니다. ${finish}`,timerSeconds:180}
 ];
 if(kind==='saute')return [
  {title:'재료 순서대로 넣기',instruction:`${names}을 익는 데 오래 걸리는 순서대로 ${cook}에 넣습니다.`,timerSeconds:90},
  {title:'골고루 익히기',instruction:`재료를 저어 가며 익힙니다. ${oil?'선택한 식용유를 소량 사용해도 좋아요.':'수분이 부족하면 불을 낮춰 타지 않게 합니다.'}`,timerSeconds:240},
  {title:'양념하고 마무리',instruction:`${season}으로 간을 맞추고 ${finish}`,timerSeconds:90}
 ];
 if(kind==='mugMix')return [
  {title:'용기에 재료 담기',instruction:`${names}을 작게 썰어 전자레인지 사용 가능 용기에 담습니다.`,timerSeconds:60},
  {title:'나누어 가열하기',instruction:'뚜껑을 느슨하게 덮고 1분씩 나누어 가열합니다. 중간에 저어 주고 김이 빠질 공간을 남겨 주세요.',timerSeconds:120},
  {title:'익힘 확인',instruction:`${season}으로 간을 맞추고 가장 단단한 재료가 속까지 익었는지 확인합니다.`,timerSeconds:60}
 ];
 if(kind==='roast')return [
  {title:'재료 펼쳐 익히기',instruction:`${names}을 비슷한 크기로 썰어 ${cook}에 겹치지 않게 담습니다. ${oil?'선택한 식용유를 소량 둘러도 좋아요.':'약불에서 천천히 익힙니다.'}`,timerSeconds:180},
  {title:'뒤집어 골고루 익히기',instruction:'재료를 뒤집거나 저어 한쪽만 타지 않게 합니다. 단단한 재료는 뚜껑을 덮어 속까지 익혀 주세요.',timerSeconds:180},
  {title:'간 맞추기',instruction:`${season}으로 간을 맞추고 ${finish}`,timerSeconds:90}
 ];
 if(kind==='braise')return [
  {title:'재료 담기',instruction:`${names}을 냄비에 담고 바닥이 잠길 만큼 물을 조금 붓습니다.`,timerSeconds:60},
  {title:'뚜껑 덮고 익히기',instruction:'중약불에서 뭉근하게 익힙니다. 중간에 저어 바닥에 눌어붙지 않도록 합니다.',timerSeconds:300},
  {title:'국물 졸이기',instruction:`${season}으로 간을 맞추고 국물이 자작해질 때까지 졸입니다. ${finish}`,timerSeconds:120}
 ];
 if(kind==='soup')return [
  {title:'재료 손질',instruction:`${items.join(', ')}을 한입 크기로 썹니다. 단단한 재료는 조금 작게 썰어 익는 시간을 맞춥니다.`,timerSeconds:60},
  {title:'끓이기',instruction:`냄비에 재료와 물을 넣고 끓입니다. 끓기 시작하면 중약불로 줄여 재료가 속까지 익도록 합니다.`,timerSeconds:300},
  {title:'간 맞추기',instruction:`${season}으로 간을 맞추고 재료가 충분히 익었는지 확인합니다.`,timerSeconds:120}
 ];
 if(kind==='steam')return [
  {title:'재료 담기',instruction:`${items.join(', ')}을 비슷한 크기로 썰어 전자레인지 사용 가능 용기에 담습니다. 물기가 필요한 재료는 물을 소량 더합니다.`,timerSeconds:60},
  {title:'나누어 가열하기',instruction:'전자레인지용 덮개를 느슨하게 덮고 1분씩 나누어 가열합니다. 중간에 저어 주고 김이 빠질 공간을 남겨 주세요.',timerSeconds:120},
  {title:'익힘 확인',instruction:`${season}으로 간을 맞추고 가장 단단한 재료가 속까지 익었는지 확인합니다. 부족하면 30초씩 추가 가열합니다.`,timerSeconds:60}
 ];
 return [
  {title:'재료 손질',instruction:`${items.join(', ')}을 익는 시간에 맞춰 비슷한 크기로 썹니다.`,timerSeconds:60},
  {title:'재료 익히기',instruction:`${cook}에서 단단한 재료부터 익히고 부드러운 재료는 나중에 넣습니다. ${oil?'선택한 식용유를 사용할 수 있어요.':'약불로 조절해 수분이 날아가지 않도록 합니다.'}`,timerSeconds:240},
  {title:'양념하고 마무리',instruction:`${season}으로 간을 맞추고 재료가 고루 익을 때까지 마무리합니다. ${finish}`,timerSeconds:90}
 ];
}
export function matchRecipes({ingredients=[],seasonings=[],tool='프라이팬',prefer=[]}={}){
 const all=cleanItems(ingredients.filter(x=>x.status!=='rejected'));
 const pantry=cleanItems(seasonings);
 if(!all.length)return [];
 const preferred=cleanItems(prefer);
 const ranked=[...all].sort((a,b)=>Number(preferred.some(p=>normalizeIngredient(p)===normalizeIngredient(b)))-Number(preferred.some(p=>normalizeIngredient(p)===normalizeIngredient(a))));
 const vegetables=pick(ranked,['파프리카','양파','당근','애호박','호박','버섯','브로콜리','양배추','시금치','토마토','가지','오이','대파','쪽파','부추','콩나물','숙주','배추','청경채','채소'],5);
 const proteins=pick(ranked,['계란','달걀','두부','닭','돼지','소고기','고기','참치','햄','소시지','새우','오징어','생선'],3);
 const rice=pick(ranked,['밥','쌀'],1);
 const noodles=pick(ranked,['면','라면','국수','파스타','우동','당면'],2);
 const starch=pick(ranked,['감자','고구마'],2);
 const flour=pick(ranked,['부침가루','밀가루','튀김가루'],1);
 const nonStaples=ranked.filter(x=>!has([x],['식용유','소금','설탕','간장','고추장','된장','후추','물']));
 const pool=[];
 const add=(kind,title,summary,selected)=>{
  const chosen=cleanItems(selected);
  if(chosen.length<1)return;
  const key=kind+':'+chosen.map(normalizeIngredient).sort().join(',');
  if(pool.some(x=>x.key===key))return;
  pool.push({key,kind,title,summary,items:chosen});
 };
 if(rice.length)add('rice',`${[...vegetables.slice(0,2),...proteins.slice(0,1)].join('·')||'냉장고 재료'} 채소 볶음밥`,'밥과 채소·단백질을 함께 활용하는 든든한 한 그릇', [...rice,...vegetables.slice(0,3),...proteins.slice(0,1)]);
 if(noodles.length&&tool!=='전자레인지용 머그컵')add('noodle',`${noodles[0]} 채소 한 그릇`,'면과 남은 채소, 단백질 재료를 함께 쓰는 메뉴', [...noodles.slice(0,1),...vegetables.slice(0,3),...proteins.slice(0,1)]);
 if(tool==='프라이팬'&&(flour.length||proteins.some(x=>has([x],['계란','달걀'])))&&vegetables.length)add('pancake',`${vegetables.slice(0,2).join('·')} 곁들임 전`,'채소를 넉넉히 넣어 한 번에 부쳐 먹는 메뉴', [...vegetables.slice(0,4),...flour,...proteins.filter(x=>has([x],['계란','달걀'])).slice(0,1)]);
 if(proteins.length&&vegetables.length)add('protein',`${proteins[0]}과 채소 듬뿍 한 접시`,'단백질 재료와 여러 채소를 함께 익혀 균형 있게 먹는 메뉴', [...proteins.slice(0,2),...vegetables.slice(0,3)]);
 if(starch.length)add('potato',`${starch[0]}와 냉장고 재료 한 팬 요리`,'감자·고구마와 남은 재료를 함께 익히는 든든한 메뉴', [...starch,...vegetables.slice(0,3),...proteins.slice(0,1)]);
 if(tool==='냄비'&&vegetables.length>=2)add('soup',`${vegetables.slice(0,2).join('·')} 채소국`,'여러 채소를 함께 넣어 따뜻하게 끓이는 메뉴', [...vegetables.slice(0,4),...proteins.slice(0,1)]);
 if(proteins.some(x=>has([x],['계란','달걀']))&&vegetables.length)add('egg',`채소 듬뿍 달걀 요리`,'달걀과 남은 채소를 함께 익혀 간단히 만드는 메뉴', [...proteins.filter(x=>has([x],['계란','달걀'])).slice(0,1),...vegetables.slice(0,4)]);
 if(tool==='전자레인지용 머그컵'&&nonStaples.length)add('steam',`냉장고 재료 간편찜`,'재료를 한 용기에 담아 나누어 익히는 간편 메뉴',nonStaples.slice(0,4));
 if(!pool.length)add('mix',`${ranked.slice(0,3).join('·')} 한 끼 요리`,'보유한 재료를 한 용기에서 익혀 만드는 기본 메뉴',ranked.slice(0,5));
 const fallback=tool==='프라이팬'?[
  ['mix','냉장고 재료 한 팬 볶음','여러 재료를 익는 순서에 맞춰 볶는 메뉴',nonStaples.length?nonStaples:ranked],
  ['roast','재료 듬뿍 노릇 구이','재료를 넓게 펼쳐 식감을 살리는 메뉴',nonStaples.length?nonStaples:ranked],
  ['saute','재료 순서대로 익힌 한 접시','보유한 재료를 한 번에 익혀 먹는 메뉴',nonStaples.length?nonStaples:ranked]
 ]:tool==='냄비'?[
  ['soup','냉장고 재료 한 냄비 국','여러 재료를 함께 끓이는 따뜻한 메뉴',nonStaples.length?nonStaples:ranked],
  ['braise','재료 듬뿍 자작 조림','적은 물로 재료의 맛을 살려 익히는 메뉴',nonStaples.length?nonStaples:ranked],
  ['mix','한 냄비 재료 요리','재료를 넣는 순서를 조절해 익히는 메뉴',nonStaples.length?nonStaples:ranked]
 ]:[
  ['steam','냉장고 재료 간편찜','재료를 한 용기에 담아 나누어 익히는 메뉴',nonStaples.length?nonStaples:ranked],
  ['mugMix','전자레인지 재료 익힘 요리','용기에 재료를 담아 중간 확인하며 익히는 메뉴',nonStaples.length?nonStaples:ranked],
  ['mix','머그컵 한 끼 요리','재료를 한 용기에서 간편하게 익히는 메뉴',nonStaples.length?nonStaples:ranked]
 ];
 for(const item of fallback){if(pool.length>=3)break;add(...item);}
 const selected=pool.slice(0,3);
 return selected.map((r,i)=>({
  id:`mix-${i}-${r.kind}-${r.items.map(normalizeIngredient).join('-')}`,
  title:r.title,summary:r.summary,cookTime:r.kind==='steam'?7:r.kind==='soup'?18:12,tool,
  required:r.items.map(name=>({name,qty:1})),seasonings:pantry.map(name=>({name,qty:1})),optional:[],
  steps:buildSteps(r.kind,r.items,pantry,tool),
  why:`보유 재료 ${r.items.join('·')} 활용${preferred.length?' · 선호 재료 우선 반영':''}`,
  source:{type:'재료 조합 추천',name:'한끼어때 조합 레시피',verified:false}
 }));
}
