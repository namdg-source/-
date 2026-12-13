import { normalizeIngredient } from '../data/synonyms.js';

const cleanItems = (items = []) => {
  const seen = new Set();
  return items.map(x => typeof x === 'string' ? x : x?.name).filter(Boolean)
    .map(x => String(x).trim()).filter(Boolean)
    .filter(x => {
      const key = normalizeIngredient(x);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
};
const norm = value => normalizeIngredient(String(value || '').trim());
const has = (items, words) => items.some(item => words.some(word => norm(item).includes(norm(word))));
const pick = (items, words, limit = 8) => items.filter(item => words.some(word => norm(item).includes(norm(word)))).slice(0, limit);
const first = (items, words) => pick(items, words, 1)[0];
const same = (a, b) => norm(a) === norm(b);

const GROUPS = {
  rice: ['밥','즉석밥','햇반','공깃밥','찬밥'],
  egg: ['계란','달걀'],
  kimchi: ['김치','배추김치','묵은지'],
  tofu: ['두부'],
  sausage: ['소시지','비엔나','햄'],
  tuna: ['참치'],
  chicken: ['닭','닭고기','닭가슴살'],
  pork: ['돼지고기','삼겹살','목살','앞다리살','돼지'],
  beef: ['소고기','불고기용 소고기','차돌박이','우삼겹'],
  seafood: ['새우','오징어','문어','조개','홍합','생선','연어','고등어'],
  potato: ['감자','고구마'],
  noodles: ['라면','우동','국수','소면','당면','쌀국수','파스타','스파게티','면'],
  pasta: ['파스타','스파게티'],
  flour: ['부침가루','밀가루','튀김가루'],
  tomato: ['토마토','방울토마토'],
  onion: ['양파'],
  cabbage: ['양배추','배추'],
  pepper: ['파프리카','피망'],
  mushroom: ['버섯','표고','새송이','팽이'],
  greens: ['시금치','상추','깻잎','청경채','부추','대파','쪽파'],
  carrot: ['당근'],
  zucchini: ['애호박','호박'],
  sprouts: ['콩나물','숙주'],
  cheese: ['치즈','모짜렐라'],
  milk: ['우유','생크림'],
  bread: ['식빵','빵'],
  tortilla: ['또띠아','토르티야'],
  curry: ['카레','카레가루','카레블록'],
  riceCake: ['떡볶이떡','떡국떡']
};
const group = (items, key) => pick(items, GROUPS[key] || [key], 5);
const firstGroup = (items, key) => group(items, key)[0];
const hasSeason = (seasonings, words) => has(seasonings, words);

function chooseUsed(items, keys, optionalKeys = []) {
  return cleanItems([...keys.flatMap(key => group(items, key).slice(0, key === 'vegetables' ? 3 : 2)), ...optionalKeys.flatMap(key => group(items, key).slice(0, 2))]);
}
const vegWords = [...GROUPS.onion, ...GROUPS.cabbage, ...GROUPS.pepper, ...GROUPS.mushroom, ...GROUPS.greens, ...GROUPS.carrot, ...GROUPS.zucchini, ...GROUPS.sprouts, '브로콜리','가지','오이'];
const vegetables = items => pick(items, vegWords, 8);
const preferenceScore = (used, preferred) => preferred.filter(p => used.some(x => same(x, p))).length;

function makeSteps(kind, used, seasonings) {
  const veg = vegetables(used);
  const egg = firstGroup(used,'egg');
  const rice = firstGroup(used,'rice');
  const noodles = firstGroup(used,'noodles') || firstGroup(used,'pasta');
  const protein = firstGroup(used,'sausage') || firstGroup(used,'chicken') || firstGroup(used,'pork') || firstGroup(used,'beef') || firstGroup(used,'seafood') || firstGroup(used,'tofu') || firstGroup(used,'tuna');
  const oil = hasSeason(seasonings,['식용유','올리브유']);
  const soy = hasSeason(seasonings,['간장']);
  const gochu = hasSeason(seasonings,['고추장','고춧가루']);
  const doenjang = hasSeason(seasonings,['된장']);
  const garlic = hasSeason(seasonings,['마늘','다진마늘']);
  const sesame = hasSeason(seasonings,['참기름','참깨']);
  const ketchup = hasSeason(seasonings,['케첩']);
  const mayo = hasSeason(seasonings,['마요네즈']);
  const sugar = hasSeason(seasonings,['설탕']);
  const saltPepper = hasSeason(seasonings,['소금','후추']) ? '소금과 후추' : '보유한 양념';
  const seasonText = seasonings.length ? seasonings.join(', ') : '소금 등 기본 간';
  const prep = {
    title:'재료 손질',
    instruction:`${used.join(', ')}을 꺼내 씻을 재료는 흐르는 물에 씻고 물기를 제거합니다. 채소는 익는 시간이 비슷하도록 한입 크기로 썰어 주세요. 단단한 재료는 조금 얇게, 잎채소는 큼직하게 썹니다.`,
    timerSeconds:120
  };
  const step = (title,instruction,timerSeconds=120)=>({title,instruction,timerSeconds});
  const fry = oil ? '식용유를 1큰술 두르고' : '팬을 예열한 뒤 물 1~2큰술을 넣고';
  const addSeason = soy ? '간장을 팬 가장자리에 둘러 향을 낸 뒤' : gochu ? '고추장 또는 고춧가루를 소량 넣고' : saltPepper + '로';
  switch(kind) {
    case 'kimchiRice': return [prep,step('김치 볶기',`팬을 중불로 예열하고 ${fry} 잘게 썬 김치를 2~3분 볶습니다. 신김치라면 설탕을 조금 넣으면 신맛이 부드러워집니다.`,180),step('밥 넣기',`밥을 넣고 주걱으로 덩어리를 풀어가며 김치와 골고루 섞습니다. 팬 바닥에 눌어붙지 않게 중불에서 볶아 주세요.`,150),step('간 맞추기',`${sugar?'설탕은 이미 넣었다면 추가하지 말고 ':''}${addSeason}간을 조절합니다. 밥알까지 뜨겁게 데워지고 수분이 날아가면 불을 끕니다.`,60)];
    case 'eggRice': return [prep,step('달걀 익히기','팬에 기름을 두르고 풀어 둔 달걀을 넣습니다. 가장자리가 익으면 크게 저어 부드러운 스크램블 상태로 만든 뒤 잠시 덜어 둡니다.',90),step('파와 채소 볶기',`같은 팬에 ${fry} 대파와 ${veg.filter(x=>!same(x,firstGroup(used,'greens'))).join(', ')||'준비한 채소'}를 넣고 1~2분 볶습니다.`,120),step('밥과 섞기',`밥과 달걀을 다시 넣고 밥알을 풀어가며 볶습니다. ${soy?'간장을 팬 가장자리에 둘러':'소금과 후추로'} 간을 맞추고 전체가 뜨거워지면 완성합니다.`,180)];
    case 'omurice': return [prep,step('볶음밥 만들기',`팬에 기름을 두르고 잘게 썬 ${veg.join(', ')||'채소'}를 볶습니다. 밥을 넣고 ${ketchup?'케첩을 1~2큰술 넣어':'소금과 후추로 간해'} 고루 섞은 뒤 접시에 타원형으로 담습니다.`,240),step('달걀 부치기','달걀을 풀어 약불의 팬에 붓습니다. 젓가락으로 가장자리만 천천히 저어 반숙 스크램블처럼 만들고, 윗면이 살짝 촉촉할 때 불을 끕니다.',90),step('밥 덮기','달걀을 볶음밥 위에 조심스럽게 올립니다. 남은 케첩을 곁들이고 달걀이 충분히 익었는지 확인해 마무리합니다.',30)];
    case 'omelette': return [prep,step('달걀물 준비','달걀을 풀고 소금과 후추를 넣습니다. 채소는 물기가 많지 않도록 얇게 썰고 치즈가 있다면 준비해 둡니다.',45),step('약불에서 익히기','팬에 기름을 얇게 두르고 약불로 낮춥니다. 달걀물을 붓고 가장자리가 익기 시작하면 주걱으로 가운데로 부드럽게 모아 줍니다.',90),step('속재료 넣고 접기','달걀이 반 정도 익었을 때 채소와 치즈를 한쪽에 올립니다. 반으로 접어 속까지 익히되 달걀이 흐르지 않는지 확인하고 접시에 담습니다.',90)];
    case 'spanishTortilla': return [prep,step('감자 익히기','감자를 얇게 썰고 양파가 있다면 함께 썹니다. 팬에 기름을 두르고 약불에서 뚜껑을 덮어 감자가 부드러워질 때까지 익힙니다.',360),step('달걀물 붓기','달걀을 풀어 소금으로 간한 뒤 감자 위에 붓습니다. 가장자리가 익을 때까지 약불을 유지합니다.',180),step('뒤집어 익히기','넓은 접시를 이용해 조심스럽게 뒤집거나 뚜껑을 덮어 윗면까지 익힙니다. 가운데 달걀이 흐르지 않는지 확인해 완성합니다.',180)];
    case 'eggToast': return [prep,step('빵 굽기','팬에 식용유나 버터를 아주 조금 두르고 식빵 양면을 약불에서 노릇하게 굽습니다. 탄 부분이 생기지 않도록 자주 확인합니다.',120),step('달걀 익히기','같은 팬에 달걀을 깨 넣고 노른자와 흰자가 충분히 익도록 굽습니다. 스크램블을 원하면 풀어서 저어 익혀도 됩니다.',120),step('토스트 완성','구운 빵 위에 달걀과 치즈를 올립니다. 치즈가 있다면 팬에 잠깐 뚜껑을 덮어 녹이고 뜨거울 때 먹습니다.',60)];
    case 'quesadilla': return [prep,step('속재료 준비','또띠아에 넣을 채소와 단백질 재료를 작게 썹니다. 생고기가 있다면 팬에서 먼저 완전히 익혀 둡니다.',150),step('또띠아 채우기','팬에 또띠아를 올리고 한쪽 절반에 치즈와 준비한 재료를 고르게 올립니다. 너무 많이 넣으면 접을 때 속이 빠지므로 얇게 펴 주세요.',60),step('접어서 굽기','또띠아를 반으로 접고 중약불에서 양면을 각각 1~2분 굽습니다. 치즈가 녹고 겉면이 노릇해지면 꺼내 먹기 좋은 크기로 자릅니다.',180)];
    case 'thaiStir': return [prep,step('단백질 익히기','팬에 기름을 두르고 다진 마늘이 있으면 짧게 볶아 향을 냅니다. 돼지고기나 닭고기를 넣어 덩어리를 풀며 속까지 완전히 익힙니다.',240),step('바질과 채소 넣기','채소를 넣고 센 불에서 빠르게 볶습니다. 불을 끄기 직전에 바질을 넣어 향이 날아가지 않게 짧게 섞습니다.',90),step('간 맞추기','피시소스를 조금씩 넣어 간을 맞춥니다. 짜지 않게 맛을 보며 조절하고 밥과 곁들여 냅니다.',30)];
    case 'oyakodon': return [prep,step('닭고기 익히기','팬에 물 100ml와 간장 1큰술, 설탕 약간을 넣고 끓입니다. 양파와 닭고기를 넣어 중불에서 닭고기 중심까지 익힙니다.',300),step('달걀 넣기','달걀을 풀어 닭고기와 양파 위에 둘러 붓습니다. 뚜껑을 덮고 약불에서 흰자가 완전히 익을 때까지 익힙니다.',120),step('밥 위에 올리기','밥을 그릇에 담고 팬의 닭고기와 달걀을 국물과 함께 올립니다. 닭고기 속까지 익었는지 확인해 마무리합니다.',30)];
    case 'tomatoEgg': return [prep,step('달걀 먼저 익히기','달걀을 풀어 소금 한 꼬집을 넣습니다. 팬에 기름을 두르고 중불에서 크게 저어 반 정도 익으면 접시에 잠시 덜어 둡니다.',90),step('토마토 볶기','같은 팬에 토마토를 넣고 1~2분 볶습니다. 토마토가 부드러워지며 즙이 나오면 불을 중약불로 낮춥니다.',120),step('함께 익히기','달걀을 다시 넣고 토마토와 가볍게 섞습니다. 소금과 후추로 간을 맞추고 달걀이 완전히 익으면 불을 끕니다. 밥과 곁들이기 좋습니다.',60)];
    case 'tofuKimchi': return [prep,step('김치 볶기',`팬에 기름을 조금 두르고 김치를 중불에서 3분 볶습니다. 김치가 마르면 물 1큰술을 더해 타지 않게 합니다.`,180),step('두부 데우기','두부는 물기를 빼고 도톰하게 썰어 팬 한쪽에 넣습니다. 부서지지 않도록 뒤집으며 2분 데웁니다.',120),step('마무리','김치와 두부를 한쪽에 보기 좋게 담습니다. 김치 간을 먼저 보고 필요할 때만 간장이나 참기름을 소량 더합니다.',30)];
    case 'tunaRice': return [prep,step('참치 준비','참치는 캔의 기름이나 물을 충분히 빼고 포크로 잘게 풀어 둡니다. 양파가 있다면 잘게 다져 주세요.',30),step('밥과 섞기',`따뜻한 밥에 참치와 ${mayo?'마요네즈를 조금씩':'간장과 참기름을 소량'} 넣고 섞습니다. 양념은 적게 시작해 맛을 보며 조절합니다.`,90),step('마무리','준비한 채소를 곁들여 한 그릇에 담습니다. 참치가 차갑다면 전자레인지 사용 가능 용기에 옮겨 짧게 데우거나 팬에서 충분히 데워 먹습니다.',60)];
    case 'sausageStir': return [prep,step('단백질 재료 굽기',`팬을 중불로 예열하고 ${fry} 소시지나 고기를 먼저 넣어 겉면을 노릇하게 익힙니다. 생고기는 중심까지 완전히 익혀 주세요.`,180),step('채소 볶기',`단단한 채소부터 넣고 1분 볶은 뒤 나머지 ${veg.join(', ')||'채소'}를 넣습니다. 숨이 살짝 죽을 때까지 2~3분 더 볶습니다.`,180),step('양념 마무리',`${soy?'간장 1작은술':gochu?'고추장 또는 고춧가루를 소량':'소금과 후추'}로 간을 맞춥니다. 재료에 양념이 고루 묻고 속까지 익었는지 확인합니다.`,60)];
    case 'potatoHash': return [prep,step('감자 익히기','감자를 0.5cm 두께로 얇게 썹니다. 팬에 기름을 두르고 중약불에서 3~4분 굽거나 물 2큰술을 넣고 뚜껑을 덮어 부드럽게 익힙니다.',240),step('다른 재료 추가','양파나 채소, 햄이 있으면 넣고 감자와 함께 볶습니다. 감자가 부서지지 않도록 뒤집개로 크게 뒤집어 주세요.',180),step('달걀과 간 맞추기',`${egg?'빈 공간에 달걀을 깨 넣고 뚜껑을 덮어 흰자가 익을 때까지 익힙니다.':''} 소금과 후추로 간을 맞추고 감자 중심까지 부드럽게 익으면 완성합니다.`,120)];
    case 'pancake': return [prep,step('반죽 만들기','부침가루 또는 밀가루에 물을 조금씩 넣어 묽은 반죽을 만듭니다. 김치나 채소를 넣고 재료에 반죽이 얇게 묻도록 섞습니다.',90),step('앞면 굽기','팬을 중불로 예열하고 식용유를 넉넉히 두릅니다. 반죽을 얇고 넓게 펴서 가장자리가 바삭해질 때까지 2~3분 굽습니다.',180),step('뒤집어 마무리','뒤집어서 반대쪽도 노릇하게 굽습니다. 가운데 반죽까지 익었는지 확인하고 기름을 빼 잠시 식힌 뒤 먹습니다.',180)];
    case 'pasta': return [prep,step('면 삶기','넓은 팬에 물을 넉넉히 끓여 소금을 넣고 파스타를 포장지 표시 시간보다 1분 짧게 삶습니다. 면수는 조금 남기고 물을 따라낸 뒤 같은 팬을 계속 사용합니다.',480),step('향 내기','팬에 올리브유나 식용유를 두르고 마늘을 약불에서 천천히 볶습니다. 마늘이 갈색으로 타기 전에 토마토나 채소를 넣어 익힙니다.',180),step('면과 소스 섞기','삶은 면과 면수 2~3큰술을 팬에 넣고 1분간 섞습니다. 소금과 후추로 간하고 치즈가 있으면 마지막에 뿌려 마무리합니다.',90)];
    case 'noodleSoup': return [prep,step('국물 끓이기','냄비에 물을 붓고 제품 조리법에 맞춰 국물 양념을 풀어 끓입니다. 채소 중 단단한 재료를 먼저 넣어 2분 익힙니다.',180),step('면 넣기','면을 넣고 포장지에 표시된 시간에 맞춰 끓입니다. 면이 뭉치지 않도록 젓가락으로 풀어 주세요.',240),step('마지막 재료 익히기','달걀·잎채소·두부처럼 빨리 익는 재료를 넣고 마저 끓입니다. 고기나 해산물이 있다면 속까지 완전히 익었는지 확인합니다.',90)];
    case 'noodleStir': return [prep,step('면 준비','면을 제품 표시대로 삶거나 불린 뒤 물기를 빼 둡니다. 너무 퍼지지 않도록 표시 시간보다 약간 짧게 익힙니다.',240),step('건더기 볶기',`팬에 기름을 두르고 ${protein||''}과 ${veg.join(', ')||'채소'}를 넣어 익힙니다. 생고기와 해산물은 완전히 익혀 주세요.`,180),step('면과 양념 섞기',`면을 넣고 ${soy?'간장과 물 1큰술':'보유한 양념'}을 더해 센 불에서 빠르게 섞습니다. 면에 양념이 고루 묻으면 불을 끕니다.`,90)];
    case 'curryRice': return [prep,step('채소 볶기','팬에 기름을 두르고 양파와 감자처럼 단단한 채소부터 2~3분 볶습니다. 나머지 채소도 넣어 가볍게 익힙니다.',180),step('카레 소스 끓이기','물 180~220ml와 카레가루를 넣고 덩어리가 없도록 풀어 줍니다. 약불에서 저어가며 4~5분 끓여 채소가 부드럽게 익고 소스가 걸쭉해지도록 합니다.',300),step('밥과 담기','따뜻한 밥 위에 카레를 부어 담습니다. 감자와 당근 등 단단한 재료가 속까지 익었는지 확인하고 마무리합니다.',30)];
    case 'curryStew': return [prep,step('채소 볶기','냄비에 기름을 조금 두르고 양파와 감자처럼 단단한 채소부터 2~3분 볶습니다. 기름을 쓰지 않는다면 물을 조금 넣고 볶듯이 익혀 주세요.',180),step('카레 국물 끓이기','물 350~450ml를 붓고 카레가루나 카레 블록을 넣어 잘 풀어 줍니다. 끓기 시작하면 약불로 줄이고 저어가며 5~7분 끓입니다.',420),step('농도와 익힘 확인','감자와 당근이 부드럽게 익고 국물이 걸쭉해지면 불을 끕니다. 너무 되직하면 물을 조금 더 넣고, 밥과 함께 먹습니다.',60)];
    case 'tomatoStew': return [prep,step('토마토 익히기','냄비에 토마토와 양파를 넣고 중약불에서 천천히 익힙니다. 토마토에서 즙이 나오면 물 150~200ml를 더합니다.',180),step('채소 넣고 끓이기','준비한 채소와 버섯을 넣고 끓입니다. 감자나 당근처럼 단단한 재료가 있다면 먼저 넣고 충분히 익혀 주세요.',360),step('간 맞추기','소금과 후추, 마늘이 있으면 조금씩 넣어 간을 맞춥니다. 국물이 너무 묽으면 뚜껑을 열고 잠시 졸여 마무리합니다.',120)];
    case 'beefPepper': return [prep,step('소고기 먼저 익히기','팬을 센 불로 달구고 기름을 조금 두릅니다. 소고기를 펼쳐 넣고 겉면 색이 변할 때까지 빠르게 볶습니다.',120),step('채소 볶기','피망과 양파를 넣고 1~2분 볶습니다. 채소가 너무 물러지지 않도록 센 불에서 빠르게 저어 주세요.',120),step('굴소스로 마무리','굴소스를 1작은술부터 넣고 재료에 고루 묻도록 볶습니다. 소고기 중심까지 익었는지 확인하고 불을 끕니다.',60)];
    case 'garlicShrimp': return [prep,step('마늘 향 내기','팬에 올리브유나 식용유를 두르고 다진 마늘을 약불에서 볶습니다. 마늘이 갈색으로 타기 전에 다음 단계로 넘어갑니다.',60),step('새우 익히기','새우를 넣고 중불에서 양면을 익힙니다. 새우 살이 불투명해지고 중심까지 익을 때까지 볶아 주세요.',180),step('간 맞추기','소금과 후추로 간을 맞추고 채소가 있다면 마지막에 넣어 짧게 볶습니다. 새우가 과하게 익어 질겨지기 전에 불을 끕니다.',60)];
    case 'stew': return [prep,step('향채 볶기','냄비에 기름을 조금 두르고 양파와 마늘이 있으면 1분 볶아 향을 냅니다. 기름이 없다면 물을 조금 넣고 끓여도 됩니다.',90),step('국물 끓이기',`물 350~450ml를 붓고 ${doenjang?'된장을 풀어':'김치나 준비한 양념을 넣어'} 끓입니다. 감자·당근처럼 단단한 재료를 먼저 넣습니다.`,300),step('나머지 재료 익히기','두부와 잎채소 등 나머지 재료를 넣고 3~5분 더 끓입니다. 가장 두꺼운 재료가 충분히 익었는지 확인하고 간을 조절합니다.',240)];
    case 'soup': return [prep,step('국물 베이스 만들기',`냄비에 물 450ml를 붓고 끓입니다. ${doenjang?'된장을 물에 풀어':'간장이나 소금으로 기본 간을'} 맞춥니다.`,180),step('단단한 재료 익히기','감자·당근·양파 등 단단한 재료부터 넣고 4~5분 끓입니다. 끓어 넘치지 않도록 중불을 유지합니다.',300),step('마지막 재료 넣기','두부와 잎채소, 달걀처럼 빨리 익는 재료를 넣고 2~3분 더 끓입니다. 재료가 익고 국물 간이 맞으면 불을 끕니다.',180)];
    case 'steam': return [prep,step('용기에 담기','전자레인지 사용 가능 용기에 재료를 담고 물 1~2큰술을 더합니다. 뚜껑은 완전히 밀폐하지 말고 증기가 빠질 틈을 둡니다.',30),step('나누어 가열하기','700W 기준 1분 가열한 뒤 꺼내 상태를 확인하고 섞습니다. 이후 30~60초씩 추가 가열합니다. 용기와 증기가 매우 뜨거우니 조심하세요.',90),step('익힘 확인','가장 두꺼운 재료를 잘라 중심까지 뜨거운지 확인합니다. 달걀이나 고기 등은 완전히 익혀야 하며 덜 익었다면 30초씩 추가 가열합니다.',60)];
    default: return [prep,step('재료 익히기',`팬을 중불로 예열하고 ${fry} 손질한 재료를 넣어 익힙니다. 단단한 재료부터 넣어 주세요.`,180),step('함께 조리하기','재료가 타지 않도록 중간중간 저어 주고, 팬이 마르면 물을 한 큰술씩 보충합니다.',180),step('간 맞추기',`${seasonText}으로 조금씩 간을 맞춥니다. 재료의 가장 두꺼운 부분까지 충분히 익었는지 확인하고 마무리합니다.`,60)];
  }
}

function buildCandidates(items, seasonings, tool) {
  const candidates = [];
  const add = (rule) => {
    if (!rule.when()) return;
    const used = cleanItems(rule.used());
    if (used.length < (rule.minItems ?? 1)) return;
    if (!used.some(x => items.some(i => same(i,x)))) return;
    candidates.push({
      family:rule.family, cuisine:rule.cuisine, method:rule.method, kind:rule.kind,
      title:rule.title, summary:rule.summary, used,
      score:rule.baseScore || 0,
      tool
    });
  };
  const g = key => group(items,key);
  const hasG = key => g(key).length>0;
  const veg = vegetables(items);
  const rice=g('rice')[0], egg=g('egg')[0], kimchi=g('kimchi')[0], tofu=g('tofu')[0];
  const sausage=g('sausage')[0], tuna=g('tuna')[0], potato=g('potato')[0];
  const tomato=g('tomato')[0], pasta=g('pasta')[0], noodles=g('noodles')[0];
  const ramen=first(items,['라면']), udon=first(items,['우동']);
  const flour=g('flour')[0], chicken=g('chicken')[0], pork=g('pork')[0], beef=g('beef')[0];
  const cheese=first(items,['치즈','모짜렐라']), tortilla=first(items,['또띠아','토르티야']), basil=first(items,['바질']), bread=first(items,['식빵','빵']);
  const hasOil=hasSeason(seasonings,['식용유','올리브유']);
  const hasSoy=hasSeason(seasonings,['간장']);
  const hasGochu=hasSeason(seasonings,['고추장','고춧가루']);
  const hasMayo=hasSeason(seasonings,['마요네즈']);
  const hasKetchup=hasSeason(seasonings,['케첩']);
  const hasGarlic=hasSeason(seasonings,['마늘','다진마늘']);
  const hasDoenjang=hasSeason(seasonings,['된장']);
  const hasVinegar=hasSeason(seasonings,['식초']);
  const hasFishSauce=hasSeason(seasonings,['피시소스','피쉬소스','액젓']);
  const curryIngredient=firstGroup(items,'curry');
  const hasCurry=hasSeason(seasonings,['카레','카레가루','카레블록'])||!!curryIngredient;
  const canPan=tool==='프라이팬';
  const canPot=tool==='냄비';
  const canMicro=tool==='전자레인지용 머그컵';

  if(canPan) {
    add({family:'kimchi-fried-rice',cuisine:'한식',method:'볶음',kind:'kimchiRice',title:'김치볶음밥',summary:'김치의 감칠맛을 밥에 입혀 한 팬으로 만드는 한 그릇 요리',when:()=>!!(rice&&kimchi),used:()=>[rice,kimchi,egg,...g('greens').slice(0,1)],baseScore:7});
    add({family:'egg-fried-rice',cuisine:'중식',method:'볶음',kind:'eggRice',title:'계란볶음밥',summary:'달걀을 먼저 익힌 뒤 밥알을 고슬하게 볶는 기본 볶음밥',when:()=>!!(rice&&egg),used:()=>[rice,egg,...g('greens').slice(0,1),...g('onion').slice(0,1)],baseScore:6});
    add({family:'omurice',cuisine:'일식·경양식',method:'볶음·부침',kind:'omurice',title:'오므라이스',summary:'케첩 볶음밥에 부드럽게 익힌 달걀을 올리는 메뉴',when:()=>!!(rice&&egg&&hasKetchup),used:()=>[rice,egg,...veg.slice(0,2)],baseScore:7});
    add({family:'tomato-egg',cuisine:'중식',method:'볶음',kind:'tomatoEgg',title:'토마토 달걀볶음',summary:'토마토의 산뜻한 즙과 달걀을 함께 익히는 중국 가정식',when:()=>!!(tomato&&egg),used:()=>[tomato,egg,...g('greens').slice(0,1)],baseScore:7});
    add({family:'french-omelette',cuisine:'프랑스식',method:'오믈렛',kind:'omelette',title:'채소 오믈렛',summary:'달걀에 채소나 치즈를 넣어 약불에서 접어 익히는 프랑스식 달걀 요리',when:()=>!!(egg&&(veg.length||cheese)),used:()=>[egg,...veg.slice(0,2),cheese].filter(Boolean),baseScore:6});
    add({family:'spanish-tortilla',cuisine:'스페인식',method:'두툼한 팬구이',kind:'spanishTortilla',title:'스페인식 감자 토르티야',summary:'감자와 달걀을 두툼하게 부쳐 만드는 스페인식 가정 요리',when:()=>!!(potato&&egg),used:()=>[potato,egg,...g('onion').slice(0,1)],baseScore:7});
    add({family:'oyakodon',cuisine:'일식',method:'덮밥·조림',kind:'oyakodon',title:'오야코동',summary:'닭고기와 달걀을 간장 국물에 익혀 밥 위에 올리는 일본식 덮밥',when:()=>!!(rice&&chicken&&egg&&hasSoy),used:()=>[rice,chicken,egg,...g('onion').slice(0,1)],baseScore:9});
    add({family:'quesadilla',cuisine:'멕시코식',method:'또띠아 구이',kind:'quesadilla',title:'치즈 퀘사디아',summary:'또띠아 사이에 치즈와 채소 또는 단백질 재료를 넣어 굽는 멕시코 요리',when:()=>!!(tortilla&&cheese),used:()=>[tortilla,cheese,...veg.slice(0,2),sausage||chicken||tuna].filter(Boolean),baseScore:8});
    add({family:'thai-basil',cuisine:'태국식',method:'센 불 볶음',kind:'thaiStir',title:chicken?'태국식 바질 치킨볶음':'태국식 바질 돼지고기볶음',summary:'바질과 피시소스로 향을 내는 태국식 고기 볶음',when:()=>!!(basil&&(chicken||pork)&&hasFishSauce),used:()=>[chicken||pork,basil,...g('pepper').slice(0,1)],baseScore:9});
    add({family:'egg-toast',cuisine:'서양식',method:'토스트·부침',kind:'eggToast',title:'에그 토스트',summary:'식빵과 달걀을 팬에서 함께 익히는 간단한 아침 메뉴',when:()=>!!(bread&&egg),used:()=>[bread,egg,cheese].filter(Boolean),baseScore:5});
    add({family:'tofu-kimchi',cuisine:'한식',method:'볶음·데침',kind:'tofuKimchi',title:'두부김치',summary:'볶은 김치와 따뜻하게 데운 두부를 곁들이는 한식',when:()=>!!(tofu&&kimchi),used:()=>[tofu,kimchi,...g('pork').slice(0,1)],baseScore:7});
    add({family:'tuna-rice',cuisine:'한식·퓨전',method:'비빔',kind:'tunaRice',title:'참치마요 덮밥',summary:'참치와 마요네즈를 밥에 곁들이는 간단한 덮밥',when:()=>!!(rice&&tuna&&hasMayo),used:()=>[rice,tuna,...veg.slice(0,1)],baseScore:7});
    add({family:'sausage-stir',cuisine:'한식·중식',method:'볶음',kind:'sausageStir',title:'소시지 채소볶음',summary:'소시지와 채소를 익는 순서대로 볶는 밥반찬',when:()=>!!(sausage&&veg.length),used:()=>[sausage,...veg.slice(0,3)],baseScore:3});
    add({family:'potato-hash',cuisine:'서양식',method:'팬구이',kind:'potatoHash',title:'감자채 팬구이',summary:'얇게 썬 감자를 노릇하게 굽고 채소나 달걀을 곁들이는 메뉴',when:()=>!!(potato&&(egg||sausage||veg.length)),used:()=>[potato,egg,sausage,...veg.slice(0,1)],baseScore:5});
    add({family:'kimchi-pancake',cuisine:'한식',method:'부침',kind:'pancake',title:'김치전',summary:'김치와 부침가루로 가장자리를 바삭하게 부치는 전',when:()=>!!(kimchi&&flour),used:()=>[kimchi,flour,...g('greens').slice(0,1)],baseScore:7});
    add({family:'vegetable-pancake',cuisine:'한식',method:'부침',kind:'pancake',title:'채소전',summary:'남은 채소를 잘게 썰어 얇게 부치는 간단한 전',when:()=>!!(flour&&veg.length>=2),used:()=>[flour,...veg.slice(0,3)],baseScore:4});
    add({family:'garlic-pasta',cuisine:'이탈리아식',method:'오일 파스타',kind:'pasta',title:'알리오 올리오',summary:'마늘과 오일로 면에 향을 입히는 기본 파스타',when:()=>!!(pasta&&hasGarlic&&hasOil),used:()=>[pasta,...g('greens').slice(0,1)],minItems:1,baseScore:8});
    add({family:'tomato-pasta',cuisine:'이탈리아식',method:'토마토 파스타',kind:'pasta',title:'토마토 파스타',summary:'토마토를 익혀 간단한 소스를 만들어 면과 버무리는 파스타',when:()=>!!(pasta&&tomato&&(hasGarlic||hasOil)),used:()=>[pasta,tomato,...g('mushroom').slice(0,1)],baseScore:8});
    add({family:'soy-noodle',cuisine:'동아시아식',method:'볶음면',kind:'noodleStir',title:'간장 채소볶음면',summary:'면과 채소를 간장으로 빠르게 볶아내는 한 팬 면 요리',when:()=>!!(noodles&&!same(noodles,'라면')&&hasSoy&&veg.length),used:()=>[noodles,...veg.slice(0,3)],baseScore:5});
    add({family:'chicken-stir',cuisine:'중식풍',method:'볶음',kind:'sausageStir',title:'닭고기 채소볶음',summary:'닭고기와 채소를 한 팬에서 충분히 익혀 만드는 볶음',when:()=>!!(chicken&&veg.length),used:()=>[chicken,...veg.slice(0,3)],baseScore:6});
    add({family:'beef-pepper',cuisine:'중식',method:'굴소스 볶음',kind:'beefPepper',title:'소고기 피망볶음',summary:'소고기와 피망을 굴소스로 빠르게 볶는 중식풍 요리',when:()=>!!(beef&&g('pepper').length&&hasSeason(seasonings,['굴소스'])),used:()=>[beef,...g('pepper').slice(0,1),...g('onion').slice(0,1)],baseScore:8});
    add({family:'garlic-shrimp',cuisine:'지중해식',method:'갈릭 오일 볶음',kind:'garlicShrimp',title:'마늘 새우볶음',summary:'새우와 마늘을 오일에 짧게 볶아내는 간단한 해산물 요리',when:()=>!!(g('seafood').some(x=>norm(x).includes('새우'))&&hasGarlic&&hasOil),used:()=>[g('seafood').find(x=>norm(x).includes('새우')),...g('greens').slice(0,1)],baseScore:8});
    add({family:'pork-stir',cuisine:'중식풍',method:'볶음',kind:'sausageStir',title:'돼지고기 양파볶음',summary:'돼지고기와 양파를 익혀 밥반찬으로 먹는 간단한 볶음',when:()=>!!(pork&&g('onion').length),used:()=>[pork,...g('onion').slice(0,1),...g('pepper').slice(0,1)],baseScore:6});
    add({family:'curry-rice',cuisine:'일본식',method:'카레',kind:'curryRice',title:'카레라이스',summary:'채소를 볶아 카레 소스로 끓인 뒤 밥에 곁들이는 한 그릇 요리',when:()=>!!(rice&&hasCurry&&veg.length>=1),used:()=>[rice,...veg.slice(0,3),potato,curryIngredient].filter(Boolean),minItems:2,baseScore:8});
  }
  if(canPot) {
    add({family:'ramen',cuisine:'한국식',method:'국물면',kind:'noodleSoup',title:'채소 달걀 라면',summary:'봉지라면에 채소와 달걀을 더해 한 냄비로 끓이는 메뉴',when:()=>!!(ramen&&(egg||veg.length)),used:()=>[ramen,egg,...veg.slice(0,2)],baseScore:7});
    add({family:'udon-soup',cuisine:'일식',method:'국물면',kind:'noodleSoup',title:'채소 우동',summary:'우동 면과 채소를 맑은 국물에 끓이는 간단한 면 요리',when:()=>!!(udon&&veg.length),used:()=>[udon,...veg.slice(0,3)],baseScore:7});
    add({family:'tofu-stew',cuisine:'한식',method:'찌개',kind:'stew',title:hasDoenjang?'두부 된장찌개':'두부 채소찌개',summary:'두부와 채소를 넣고 한 냄비에서 끓이는 찌개',when:()=>!!(tofu&&(kimchi||hasDoenjang)&&veg.length),used:()=>[tofu,kimchi,...veg.slice(0,2)],baseScore:7});
    add({family:'potato-soup',cuisine:'한식',method:'국',kind:'soup',title:'감자 채소국',summary:'감자와 채소를 푹 끓여 담백하게 만드는 국',when:()=>!!(potato&&veg.length>=1),used:()=>[potato,...veg.slice(0,2)],baseScore:4});
    add({family:'egg-drop',cuisine:'중식풍',method:'국',kind:'soup',title:'달걀 채소국',summary:'채소 국물에 달걀물을 풀어 부드럽게 익히는 국',when:()=>!!(egg&&veg.length>=1),used:()=>[egg,...veg.slice(0,2)],baseScore:5});
    add({family:'curry-stew',cuisine:'일본식',method:'카레',kind:'curryStew',title:'일본식 채소 카레',summary:'카레와 채소를 냄비에서 천천히 익혀 밥과 먹는 요리',when:()=>!!(hasCurry&&veg.length),used:()=>[...veg.slice(0,3),potato,curryIngredient].filter(Boolean),minItems:1,baseScore:8});
    add({family:'tomato-stew',cuisine:'지중해식',method:'토마토 스튜',kind:'tomatoStew',title:'토마토 채소 스튜',summary:'토마토와 채소를 뭉근히 끓이는 담백한 서양식 스튜',when:()=>!!(tomato&&veg.length>=2),used:()=>[tomato,...veg.slice(0,3)],baseScore:6});
    add({family:'miso-soup',cuisine:'일식',method:'맑은 국',kind:'soup',title:'두부 된장국',summary:'된장과 두부, 채소를 넣어 가볍게 끓이는 국',when:()=>!!(tofu&&hasDoenjang&&veg.length),used:()=>[tofu,...veg.slice(0,2)],baseScore:5});
  }
  if(canMicro) {
    add({family:'steamed-egg',cuisine:'한식',method:'전자레인지 찜',kind:'steam',title:'전자레인지 달걀찜',summary:'달걀물에 물을 섞어 용기 하나로 익히는 부드러운 찜',when:()=>!!egg,used:()=>[egg,...g('greens').slice(0,1)],minItems:1,baseScore:6});
    add({family:'steamed-potato',cuisine:'서양식',method:'전자레인지 익힘',kind:'steam',title:'전자레인지 감자찜',summary:'감자를 얇게 썰어 수분을 더해 익히는 간단한 곁들임',when:()=>!!potato,used:()=>[potato],minItems:1,baseScore:4});
    add({family:'tofu-steam',cuisine:'동아시아식',method:'전자레인지 찜',kind:'steam',title:'두부 채소찜',summary:'두부와 채소를 담아 수분으로 익히는 간편 찜',when:()=>!!(tofu&&veg.length),used:()=>[tofu,...veg.slice(0,2)],baseScore:5});
  }
  return candidates;
}

export function matchRecipes({ingredients=[],seasonings=[],tool='프라이팬',prefer=[]}={}) {
  const all=cleanItems(ingredients.filter(x=>typeof x==='string'||x?.status!=='rejected'));
  const pantry=cleanItems(seasonings);
  if(!all.length)return [];
  const preferred=cleanItems(prefer).filter(p=>all.some(x=>same(x,p)));
  const candidates=buildCandidates(all,pantry,tool);
  // 선택한 우선 재료가 해당 요리에 자연스럽게 들어갈 수 있으면 보조 재료로도 반영합니다.
  const flexibleVegetableFamilies=new Set(['kimchi-fried-rice','egg-fried-rice','omurice','sausage-stir','potato-hash','vegetable-pancake','soy-noodle','chicken-stir','pork-stir','garlic-pasta','tomato-pasta','french-omelette','quesadilla','beef-pepper','garlic-shrimp','tofu-kimchi','tomato-stew','potato-soup','egg-drop','tofu-stew','miso-soup']);
  for(const candidate of candidates){
    if(flexibleVegetableFamilies.has(candidate.family)){
      for(const p of preferred){
        if(vegWords.some(word=>norm(p).includes(norm(word)))&&!candidate.used.some(x=>same(x,p)))candidate.used.push(p);
      }
    }
  }
  const ranked=candidates.map(candidate=>{
    const pref=preferenceScore(candidate.used,preferred);
    const matched=candidate.used.length;
    return {...candidate,score:candidate.score+pref*100+Math.min(matched,4)*2};
  }).sort((a,b)=>b.score-a.score);

  // 한 메뉴군의 이름만 바꾼 추천을 방지: 요리 계열·조리법·주요 재료 구성을 동시에 비교합니다.
  const selected=[];
  const usedFamilies=new Set(),usedMethods=new Set(),usedCuisines=new Set(),usedMainIngredients=new Set();
  const ingredientSimilarity=(a,b)=>{
    const left=new Set(a.used.map(norm)),right=new Set(b.used.map(norm));
    const intersection=[...left].filter(x=>right.has(x)).length;
    const union=new Set([...left,...right]).size;
    return union?intersection/union:0;
  };
  const diversityCost=(candidate)=>{
    let cost=0;
    if(usedFamilies.has(candidate.family))cost+=1000;
    if(usedMethods.has(candidate.method))cost+=15;
    if(usedCuisines.has(candidate.cuisine))cost+=10;
    const main=candidate.used[0];
    if(usedMainIngredients.has(norm(main)))cost+=18;
    // 재료 구성이 거의 같은 두 메뉴(예: 오므라이스와 계란볶음밥)는 동시에 뽑지 않습니다.
    if(selected.some(existing=>ingredientSimilarity(candidate,existing)>=0.8))cost+=50;
    return cost;
  };
  while(selected.length<3&&ranked.length) {
    let bestIndex=-1,bestScore=-Infinity;
    for(let i=0;i<ranked.length;i++){
      const c=ranked[i];
      if(usedFamilies.has(c.family))continue;
      const score=c.score-diversityCost(c);
      if(score>bestScore){bestScore=score;bestIndex=i;}
    }
    if(bestIndex<0)break;
    const [chosen]=ranked.splice(bestIndex,1);
    selected.push(chosen);
    usedFamilies.add(chosen.family);
    usedMethods.add(chosen.method);
    usedCuisines.add(chosen.cuisine);
    usedMainIngredients.add(norm(chosen.used[0]));
  }

  // 조합이 제한적일 때 억지로 이름만 바꾼 가짜 메뉴를 만들지 않습니다.
  return selected.map((recipe,index)=>({
    id:`pantry-${index}-${recipe.family}-${recipe.used.map(norm).sort().join('-').replace(/[^a-z0-9가-힣-]/gi,'')}`,
    title:recipe.title,
    summary:recipe.summary,
    cookTime:recipe.kind==='pasta'?18:recipe.kind==='stew'||recipe.kind==='soup'?15:recipe.kind==='noodleSoup'?10:recipe.kind==='pancake'?12:10,
    tool,
    required:recipe.used.map(name=>({name,qty:1})),
    seasonings:pantry.map(name=>({name,qty:1})),
    optional:[],
    steps:makeSteps(recipe.kind,recipe.used,pantry),
    why:`${recipe.cuisine} · ${recipe.method}${preferred.length&&recipe.used.some(x=>preferred.some(p=>same(x,p)))?' · 먼저 먹을 재료 우선 반영':''} · 보유 재료 ${recipe.used.join('·')} 활용`,
    source:{type:'재료 조합 추천',name:'한끼어때 레시피 조합 엔진',verified:false}
  }));
}
