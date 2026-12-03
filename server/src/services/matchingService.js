import { normalizeIngredient } from '../data/synonyms.js';

function cleanItems(items = []) {
  const seen = new Set();
  return items
    .map(x => typeof x === 'string' ? x : x?.name)
    .filter(Boolean)
    .map(x => String(x).trim())
    .filter(x => {
      const key = normalizeIngredient(x);
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const includesAny = (value, words) => {
  const normalized = normalizeIngredient(value);
  return words.some(word => normalized.includes(normalizeIngredient(word)));
};
const pick = (items, words, limit = 5) => items.filter(x => includesAny(x, words)).slice(0, limit);
const first = (items, words) => items.find(x => includesAny(x, words));
const hasSeasoning = (seasonings, words) => seasonings.some(x => includesAny(x, words));

function makeSteps(kind, items, seasonings) {
  const veg = pick(items, ['파프리카','양파','당근','애호박','호박','버섯','브로콜리','양배추','시금치','토마토','가지','대파','부추','콩나물','숙주','배추','청경채']);
  const egg = first(items, ['계란','달걀']);
  const rice = first(items, ['밥']);
  const sausage = first(items, ['소시지','햄']);
  const tofu = first(items, ['두부']);
  const kimchi = first(items, ['김치']);
  const potato = first(items, ['감자','고구마']);
  const noodles = first(items, ['라면','우동','국수','면']);
  const protein = first(items, ['소시지','햄','참치','두부','닭','돼지','소고기','새우','오징어','생선']);
  const oil = hasSeasoning(seasonings, ['식용유']);
  const soy = hasSeasoning(seasonings, ['간장']);
  const gochujang = hasSeasoning(seasonings, ['고추장']);
  const doenjang = hasSeasoning(seasonings, ['된장']);
  const salt = hasSeasoning(seasonings, ['소금']);
  const pepper = hasSeasoning(seasonings, ['후추']);
  const seasoning = [soy && '간장', gochujang && '고추장', doenjang && '된장', salt && '소금', pepper && '후추']
    .filter(Boolean).join(', ') || '선택한 양념';
  const cutVeg = veg.length ? veg.join(', ') : items.filter(x => x !== rice && x !== egg).join(', ');

  const prep = {
    title: '재료 손질',
    instruction: `${items.join(', ')}을 먼저 꺼내 씻을 재료는 흐르는 물에 씻고 물기를 털어 주세요. ${cutVeg ? `${cutVeg}은 한입 크기(약 1~2cm)로 썰어 주세요. 크기를 비슷하게 맞추면 익는 시간이 고릅니다.` : '재료를 먹기 편한 크기로 잘라 주세요.'} ${sausage ? '소시지는 0.5cm 두께로 어슷썰기 하면 빨리 익습니다.' : ''} ${egg ? '달걀은 작은 그릇에 깨서 노른자와 흰자가 섞일 정도로만 풀어 둡니다.' : ''}`,
    timerSeconds: 120
  };

  if (kind === 'friedRice') return [
    prep,
    { title: '속재료 먼저 볶기', instruction: `프라이팬을 중불로 30초 정도 예열합니다. ${oil ? '식용유를 1큰술 정도 두르고' : '기름을 선택하지 않았으므로 물 1~2큰술을 넣고'} ${[sausage, protein && protein !== sausage ? protein : null, ...veg].filter(Boolean).join(', ') || '손질한 재료'}를 넣어 2~3분 볶아 주세요. 단단한 채소부터 넣고, 소시지나 햄은 가장자리가 살짝 노릇해질 때까지 볶습니다.`, timerSeconds: 180 },
    { title: '달걀 익히기', instruction: egg ? '재료를 팬 한쪽으로 밀고 빈 곳에 풀어 둔 달걀을 부어 주세요. 10초 정도 그대로 두었다가 젓가락이나 주걱으로 크게 저어 몽글몽글해질 때까지 익힌 뒤 재료와 섞습니다.' : '속재료가 거의 익으면 다음 단계로 넘어갑니다. 채소에서 물이 많이 나오면 수분이 조금 날아갈 때까지 30초 더 볶아 주세요.', timerSeconds: 90 },
    { title: '밥 넣고 간 맞추기', instruction: `밥을 넣고 주걱으로 덩어리를 눌러 풀면서 2~3분 볶습니다. ${soy ? '간장을 팬 가장자리에 둘러 향을 낸 다음 밥과 섞어 주세요.' : gochujang ? '고추장은 물 1큰술에 풀어 조금씩 넣고 골고루 섞어 주세요.' : seasoning + '을 조금씩 넣어 간을 맞춰 주세요.'} 밥알 전체에서 김이 나고 속까지 뜨거워지면 완성입니다.`, timerSeconds: 180 }
  ];

  if (kind === 'sausageVeg') return [
    prep,
    { title: '소시지 먼저 굽기', instruction: `팬을 중불로 30초 예열한 뒤 ${oil ? '식용유 1작은술을 두르고' : '물 1큰술을 넣고'} 소시지를 겹치지 않게 펼칩니다. 한쪽 면을 1분 정도 굽고 뒤집어 반대쪽도 노릇하게 익혀 주세요.`, timerSeconds: 150 },
    { title: '채소 넣고 볶기', instruction: `손질한 ${veg.join(', ') || '채소'}를 넣고 2~3분 볶습니다. 양파는 투명해지고 파프리카는 색이 선명해지면서 살짝 부드러워지면 적당합니다. 너무 물러지지 않도록 계속 볶지 말고 중간중간 저어 주세요.`, timerSeconds: 180 },
    { title: '간 맞추고 마무리', instruction: `${soy ? '간장 1작은술을 팬 가장자리에 둘러 섞어 주세요.' : gochujang ? '고추장을 1작은술부터 넣고 골고루 섞어 주세요.' : seasoning + '을 조금씩 넣어 간을 맞춰 주세요.'} 소시지는 가운데까지 뜨겁고 채소는 원하는 식감으로 익었는지 확인합니다. 간이 세면 물 1큰술을 넣어 한 번 더 섞으면 됩니다.`, timerSeconds: 60 }
  ];

  if (kind === 'tofuKimchi') return [
    prep,
    { title: '김치 볶기', instruction: `팬을 중불로 예열하고 ${oil ? '식용유 1작은술을 두른 뒤' : '물 1큰술을 넣은 뒤'} 김치를 넣어 2~3분 볶습니다. 김치가 팬에 눌어붙으면 물을 한 큰술씩 추가해 주세요.`, timerSeconds: 180 },
    { title: '두부 넣고 데우기', instruction: '두부는 물기를 가볍게 빼고 1.5~2cm 크기로 썰어 팬에 넣습니다. 부서지지 않도록 주걱으로 크게 뒤집으며 2분 정도 데워 주세요.', timerSeconds: 120 },
    { title: '간 맞추기', instruction: `${soy ? '간장 반 작은술' : gochujang ? '고추장 반 작은술' : seasoning}을 넣고 섞습니다. 김치 국물이 충분하면 양념을 더 넣지 말고 먼저 맛을 보세요. 두부 중심까지 따뜻해지면 완성입니다.`, timerSeconds: 60 }
  ];

  if (kind === 'eggVeg') return [
    prep,
    { title: '채소 익히기', instruction: `팬을 중약불로 예열하고 ${oil ? '식용유 1작은술을 두른 뒤' : '물 1큰술을 넣은 뒤'} ${veg.join(', ') || '손질한 채소'}를 넣습니다. 당근처럼 단단한 재료는 먼저 1분 볶고 나머지를 넣어 1~2분 더 익혀 주세요.`, timerSeconds: 180 },
    { title: '달걀 넣고 천천히 익히기', instruction: '불을 약불로 줄이고 풀어 둔 달걀을 팬 전체에 붓습니다. 가장자리가 익기 시작하면 주걱으로 바깥에서 안쪽으로 천천히 밀어 몽글몽글하게 만듭니다. 덜 익은 달걀이 흐르지 않을 때까지 익혀 주세요.', timerSeconds: 150 },
    { title: '간 맞추기', instruction: `${soy ? '간장 몇 방울' : salt ? '소금 한 꼬집' : seasoning}으로 간을 맞춥니다. 불을 끄고 잔열로 20~30초 더 익히면 부드럽게 마무리됩니다.`, timerSeconds: 30 }
  ];

  if (kind === 'noodleSoup') return [
    prep,
    { title: '국물과 건더기 끓이기', instruction: '냄비에 물 450~500ml를 붓고 중불로 끓입니다. ' + (veg.join(', ') || protein || tofu || '손질한 재료') + ' 중 단단한 재료를 먼저 넣고 2~3분 끓입니다. 고기나 해산물이 있다면 이 단계에서 속까지 익혀 주세요.', timerSeconds: 180 },
    { title: '면 넣고 익히기', instruction: (noodles || '면') + '을 넣고 포장지에 적힌 시간만큼 끓입니다. 라면이면 면이 풀리도록 젓가락으로 한두 번 저어 주세요. 달걀이나 두부가 있다면 마지막 1~2분에 넣습니다.', timerSeconds: 240 },
    { title: '국물 간 맞추기', instruction: (seasonings.length ? seasoning : '선택한 양념') + '으로 간을 맞춥니다. 라면 스프를 사용하는 경우 한 번에 다 넣지 말고 절반부터 넣어 맛을 보세요. 면이 알맞게 익고 건더기까지 뜨거워지면 불을 끕니다.', timerSeconds: 60 }
  ];
  if (kind === 'noodle') return [
    prep,
    { title: '면 삶기', instruction: `냄비에 물을 끓이고 ${noodles || '면'}을 넣습니다. 제품 포장지의 조리 시간보다 1분 짧게 익힌 뒤 면수는 반 컵 정도 남기고 물을 따라냅니다. 라면이라면 스프는 전부 넣기 전에 간을 보세요.`, timerSeconds: 240 },
    { title: '건더기 익히기', instruction: `팬을 중불로 예열해 ${oil ? '식용유 1작은술을 두르고' : '물 1큰술을 넣고'} ${[protein, ...veg].filter(Boolean).join(', ') || '손질한 재료'}를 2~3분 볶습니다. 고기나 해산물이 들어 있다면 속까지 완전히 익혀 주세요.`, timerSeconds: 180 },
    { title: '면과 함께 마무리', instruction: `삶은 면을 팬에 넣고 면수 2~3큰술을 더해 1분간 섞습니다. ${seasoning} 또는 남겨 둔 라면 스프로 간을 맞추고, 면에 양념이 고루 묻으면 불을 끕니다.`, timerSeconds: 90 }
  ];

  if (kind === 'potato') return [
    prep,
    { title: '감자 먼저 익히기', instruction: `감자를 0.5cm 두께로 얇게 썰어 냄비나 팬에 넣고 물 3큰술을 붓습니다. 뚜껑을 덮어 중약불에서 5~7분 익혀 주세요. 젓가락이 가장 두꺼운 감자 조각에 들어가기 시작하면 다음 단계로 갑니다.`, timerSeconds: 360 },
    { title: '다른 재료 넣기', instruction: `${veg.join(', ') || protein || '남은 재료'}를 넣고 뚜껑을 열어 2~3분 더 익힙니다. 팬이라면 타지 않게 중간에 뒤집고, 냄비라면 바닥을 한 번 저어 주세요.`, timerSeconds: 180 },
    { title: '간 맞추기', instruction: `${seasoning}으로 간을 맞춥니다. 감자 가운데까지 젓가락이 부드럽게 들어가고 다른 재료도 충분히 익었는지 확인한 뒤 불을 끕니다.`, timerSeconds: 60 }
  ];

  if (kind === 'panSteam') return [
    prep,
    { title: '팬에 담고 수분 더하기', instruction: `손질한 ${items.join(', ')}을 팬에 넓게 펼칩니다. 물 2~3큰술을 가장자리에 붓고 뚜껑을 덮어 중약불로 가열합니다. 기름을 사용하지 않아도 재료 자체의 수분으로 익힐 수 있습니다.`, timerSeconds: 180 },
    { title: '속까지 익히기', instruction: '중간에 한 번 뒤집거나 섞고 다시 뚜껑을 덮어 2~3분 익힙니다. 감자·당근처럼 단단한 재료는 젓가락이 들어갈 때까지 물을 조금씩 보충하며 더 익혀 주세요.', timerSeconds: 180 },
    { title: '간 맞추기', instruction: `${seasoning}으로 간을 맞추고 수분이 너무 많으면 뚜껑을 열어 30초 정도 날립니다. 가장 두꺼운 재료를 잘라 중심까지 익었는지 확인합니다.`, timerSeconds: 60 }
  ];

  if (kind === 'panBraised' || kind === 'potStew') return [
    prep,
    { title: '재료와 물 넣기', instruction: `${kind === 'potStew' ? '냄비' : '깊이가 있는 팬'}에 ${items.join(', ')}을 넣고 물을 ${kind === 'potStew' ? '250~300ml' : '4~5큰술'} 붓습니다. 단단한 재료는 아래쪽에 놓고 뚜껑을 덮어 중약불로 끓입니다.`, timerSeconds: 240 },
    { title: '재료 익히기', instruction: `${kind === 'potStew' ? '중불로 끓기 시작하면 중약불로 낮춰' : '중약불을 유지해'} 4~6분 익힙니다. 중간에 한 번 뒤집고 바닥에 물이 부족하면 1~2큰술씩 보충해 타지 않게 합니다.`, timerSeconds: 300 },
    { title: '국물 졸이고 마무리', instruction: `${seasoning}으로 간을 맞춥니다. 뚜껑을 열고 원하는 만큼 국물을 졸인 뒤, 재료의 가장 두꺼운 부분까지 익었는지 확인합니다.`, timerSeconds: 120 }
  ];

  if (kind === 'simpleVeg') return [
    prep,
    { title: '단단한 재료부터 익히기', instruction: `팬을 중불로 30초 예열합니다. ${oil ? '식용유 1작은술을 두르거나' : '물 1~2큰술을 넣고'} 당근·감자처럼 단단한 재료가 있다면 먼저 넣어 2분 익힙니다.`, timerSeconds: 120 },
    { title: '나머지 재료 볶기', instruction: `나머지 ${items.join(', ')}를 넣고 중불에서 2~3분 볶습니다. 채소가 숨이 죽되 형태는 남아 있도록 하고, 팬 바닥이 마르면 물을 한 큰술씩 추가합니다.`, timerSeconds: 180 },
    { title: '간 맞추고 확인하기', instruction: `${soy ? '간장 1작은술부터' : seasoning + '을 조금씩'} 넣어 간을 맞춥니다. 가장 두꺼운 재료를 잘라 속까지 익었는지 확인하고, 너무 단단하면 물 1큰술을 넣고 뚜껑을 덮어 1~2분 더 익힙니다.`, timerSeconds: 90 }
  ];

  if (kind === 'soup') return [
    prep,
    { title: '국물 끓이기', instruction: '냄비에 물 400~500ml를 붓고 중불에서 끓입니다. 된장을 선택했다면 된장 1큰술을 물에 풀어 주세요. 된장이 없다면 선택한 양념만으로 간을 맞추되 물은 조금 적게 잡습니다.', timerSeconds: 240 },
    { title: '단단한 재료부터 넣기', instruction: `${items.join(', ')} 중 감자·당근처럼 단단한 재료를 먼저 넣고 4~5분 끓입니다. 거품이 많이 생기면 숟가락으로 걷어 주세요.`, timerSeconds: 300 },
    { title: '나머지 재료 넣고 마무리', instruction: '두부나 잎채소처럼 빨리 익는 재료를 넣고 2~3분 더 끓입니다. 재료가 속까지 익었는지 확인하고, 국물을 조금 맛본 뒤 선택한 양념으로 간을 조절합니다.', timerSeconds: 180 }
  ];

  return [
    prep,
    { title: '재료 익히기', instruction: `전자레인지 사용 가능 용기에 ${items.join(', ')}을 담습니다. 단단한 재료는 0.5cm 정도로 얇게 썰고 물 1큰술을 넣어 주세요. 뚜껑은 완전히 닫지 말고 김이 빠질 틈을 남깁니다.`, timerSeconds: 60 },
    { title: '나누어 가열하기', instruction: '700W 기준 1분 가열한 뒤 조심해서 꺼내 저어 주세요. 다시 30~60초 가열합니다. 용기와 증기가 매우 뜨거우니 얼굴을 가까이 대지 말고 장갑이나 마른 행주를 사용하세요.', timerSeconds: 90 },
    { title: '익힘 확인하고 간 맞추기', instruction: `${seasoning}으로 간을 맞춥니다. 가장 두꺼운 재료를 잘라 중심까지 뜨거운 김이 나고 충분히 익었는지 확인하세요. 덜 익었다면 30초씩 추가 가열합니다.`, timerSeconds: 60 }
  ];
}

export function matchRecipes({ ingredients = [], seasonings = [], tool = '프라이팬', prefer = [] } = {}) {
  const all = cleanItems(ingredients.filter(x => typeof x === 'string' || x?.status !== 'rejected'));
  const pantry = cleanItems(seasonings);
  if (!all.length) return [];

  const preferred = cleanItems(prefer);
  const ranked = [...all].sort((a, b) =>
    Number(preferred.some(p => normalizeIngredient(p) === normalizeIngredient(b))) -
    Number(preferred.some(p => normalizeIngredient(p) === normalizeIngredient(a)))
  );
  const veg = pick(ranked, ['파프리카','양파','당근','애호박','호박','버섯','브로콜리','양배추','시금치','토마토','가지','대파','부추','콩나물','숙주','배추','청경채']);
  const egg = first(ranked, ['계란','달걀']);
  const rice = first(ranked, ['밥']);
  const sausage = first(ranked, ['소시지','햄']);
  const tofu = first(ranked, ['두부']);
  const kimchi = first(ranked, ['김치']);
  const noodles = first(ranked, ['라면','우동','국수','면']);
  const potato = first(ranked, ['감자','고구마']);
  const protein = first(ranked, ['참치','닭','돼지','소고기','새우','오징어','생선']);
  const items = [];
  const categoryByKind = { friedRice:'rice', sausageVeg:'stir-fry', eggVeg:'egg-dish', tofuKimchi:'tofu-kimchi', noodle:'noodle', noodleSoup:'noodle-soup', potato:'potato-dish', simpleVeg:'stir-fry', soup:'soup', panSteam:'steam', panBraised:'braise', potStew:'stew', microwave:'steam' };
  const add = (kind, title, summary, used) => {
    const chosen = cleanItems(used);
    if (chosen.length < 2) return;
    const key = chosen.map(normalizeIngredient).sort().join('|');
    const category = categoryByKind[kind] || kind;
    if (items.some(x => x.key === key || x.title === title)) return;
    items.push({ key, kind, category, title, summary, used: chosen });
  };

  if (tool === '프라이팬') {
    if (rice && (egg || sausage || protein || veg.length)) {
      const used = [rice, egg, sausage || protein, ...veg.slice(0, 2)].filter(Boolean);
      const main = sausage || protein || egg || veg[0];
      add('friedRice', `${main} 볶음밥`, '밥과 냉장고 재료를 한 팬에 볶는 간단한 한 그릇', used);
    }
    if (sausage && veg.length) add('sausageVeg', `${veg[0]} ${sausage} 볶음`, '소시지와 남은 채소를 함께 볶아 밥반찬으로 먹기 좋은 메뉴', [sausage, ...veg.slice(0, 3)]);
    if (tofu && kimchi) add('tofuKimchi', '두부김치', '두부와 김치를 팬 하나로 데워 만드는 간단한 반찬 겸 한 끼', [tofu, kimchi, ...veg.slice(0, 1)]);
    if (egg && veg.length) add('eggVeg', `${veg[0]} 달걀 볶음`, '채소와 달걀을 부드럽게 익혀 밥과 곁들이기 좋은 메뉴', [egg, ...veg.slice(0, 3)]);
    if (noodles) add('noodle', `${noodles} 채소 볶음면`, '면과 남은 채소를 함께 볶는 간단한 면 요리', [noodles, sausage || protein || egg, ...veg.slice(0, 2)].filter(Boolean));
    if (potato && (egg || sausage || veg.length)) add('potato', `${potato} ${sausage || egg || veg[0]} 볶음`, '감자를 먼저 익힌 뒤 다른 재료와 마무리하는 든든한 메뉴', [potato, sausage || egg || protein, ...veg.slice(0, 2)].filter(Boolean));
    if (veg.length >= 2) add('simpleVeg', `${veg[0]} ${veg[1]} 볶음`, '남은 채소를 익는 순서에 맞춰 볶는 가장 간단한 메뉴', veg.slice(0, 4));
  } else if (tool === '냄비') {
    if (noodles) add('noodleSoup', `${veg[0] ? veg[0] + ' ' : ''}${noodles}`, '냄비 하나로 끓이는 면 요리', [noodles, ...veg.slice(0, 2), tofu || egg || sausage].filter(Boolean));
    if (tofu && (kimchi || veg.length)) add('soup', kimchi ? '두부 김치찌개' : '두부 채소국', '두부와 냉장고 채소를 넣고 끓이는 한 냄비 국물 요리', [tofu, kimchi, ...veg.slice(0, 2)].filter(Boolean));
    if (potato && veg.length) add('soup', hasSeasoning(pantry, ['된장']) ? `${potato} ${veg[0]} 된장국` : `${potato} ${veg[0]} 맑은국`, '감자와 남은 채소를 넣어 끓이는 간단한 국', [potato, ...veg.slice(0, 2)]);
    if (egg && veg.length) add('soup', `${veg[0]} 달걀국`, '채소를 끓인 뒤 달걀을 풀어 넣는 간단한 국', [egg, ...veg.slice(0, 2)]);
    if (veg.length >= 2) add('soup', `${veg[0]} ${veg[1]} 채소국`, '남은 채소를 활용해 끓이는 기본 채소국', veg.slice(0, 4));
  } else {
    if (egg && veg.length) add('microwave', `${veg[0]} 달걀찜`, '전자레인지용 용기 하나로 만드는 간단한 달걀찜', [egg, ...veg.slice(0, 2)]);
    if (tofu && veg.length) add('microwave', `${tofu} ${veg[0]} 간편찜`, '두부와 채소를 담아 짧게 나누어 익히는 메뉴', [tofu, ...veg.slice(0, 2)]);
    if (potato) add('microwave', `${potato} 간편 익힘`, '감자를 얇게 썰어 전자레인지로 익히는 간단한 메뉴', [potato, ...veg.slice(0, 2)]);
  }

  const preferredInPantry = preferred.filter(p => all.some(x => normalizeIngredient(x) === normalizeIngredient(p)));
  const matchesPreference = recipe => !preferredInPantry.length || recipe.used.some(x =>
    preferredInPantry.some(p => normalizeIngredient(x) === normalizeIngredient(p))
  );
  // 선호 재료가 포함된 메뉴를 우선 노출하고, 선호 재료가 여러 개면 더 많이 포함한 메뉴를 앞에 둡니다.
  const preferenceScore = recipe => preferredInPantry.filter(p =>
    recipe.used.some(x => normalizeIngredient(x) === normalizeIngredient(p))
  ).length;
  const rankedCandidates = items.filter(matchesPreference)
    .sort((a, b) => preferenceScore(b) - preferenceScore(a));
  // 추천 3개는 같은 조리 방식의 재료명만 바꾼 메뉴가 되지 않도록 서로 다른 메뉴 유형을 우선합니다.
  const recipes = [];
  const usedCategories = new Set();
  for (const candidate of rankedCandidates) {
    if (usedCategories.has(candidate.category)) continue;
    recipes.push(candidate);
    usedCategories.add(candidate.category);
    if (recipes.length === 3) break;
  }

  // 기존 조합으로 3개가 채워지지 않으면, 먼저 먹을 재료를 반드시 포함한 현실적인 기본 조리법으로 보충합니다.
  const mainIngredient = preferredInPantry[0] || ranked[0];
  const otherIngredients = ranked.filter(x => normalizeIngredient(x) !== normalizeIngredient(mainIngredient));
  const fallbackUsed = cleanItems([mainIngredient, ...otherIngredients.slice(0, 2)]);
  const fallbackPlans = tool === '냄비'
    ? [
        { kind: 'soup', suffix: '국', summary: '선택한 재료를 넣고 끓이는 기본 국물 요리' },
        { kind: 'potStew', suffix: '조림', summary: '물과 양념을 넣고 재료를 익혀 만드는 조림' },
        { kind: 'potStew', suffix: '찌개', summary: '재료와 국물을 함께 끓이는 한 냄비 요리' }
      ]
    : tool === '프라이팬'
    ? [
        { kind: 'simpleVeg', suffix: '볶음', summary: '팬 하나로 재료를 익혀 만드는 볶음 요리' },
        { kind: 'panSteam', suffix: '찜', summary: '물을 조금 넣고 뚜껑을 덮어 익히는 찜 요리' },
        { kind: 'panBraised', suffix: '조림', summary: '물을 조금 넣고 졸여 만드는 조림 요리' }
      ]
    : [
        { kind: 'microwave', suffix: '찜', summary: '전자레인지용 용기 하나로 만드는 찜 요리' },
        { kind: 'microwave', suffix: '재료찜', summary: '선택한 재료를 용기 하나로 익히는 찜 요리' },
        { kind: 'microwave', suffix: '채소찜', summary: '선택한 채소를 용기 하나로 익히는 요리' }
      ];

  for (const plan of fallbackPlans) {
    if (recipes.length >= 3) break;
    const title = fallbackUsed.length > 1
      ? `${fallbackUsed[0]} ${fallbackUsed[1]} ${plan.suffix}`
      : `${fallbackUsed[0]} ${plan.suffix}`;
    const fallbackCategory = ({ simpleVeg:'stir-fry', panSteam:'steam', panBraised:'braise', soup:'soup', potStew:'stew', microwave:'steam' })[plan.kind] || plan.kind;
    if (recipes.some(x => x.title === title || x.category === fallbackCategory)) continue;
    recipes.push({
      kind: plan.kind,
      category: fallbackCategory,
      key: fallbackUsed.map(normalizeIngredient).sort().join('|') + '|' + plan.kind,
      title,
      summary: plan.summary,
      used: fallbackUsed
    });
  }

  return recipes.slice(0, 3).map((recipe, index) => ({
    id: `pantry-${index}-${recipe.kind}-${recipe.key.replace(/[^a-z0-9가-힣|]/gi, '')}`,
    title: recipe.title,
    summary: recipe.summary,
    cookTime: recipe.kind === 'soup' ? 15 : (recipe.kind === 'noodle' || recipe.kind === 'noodleSoup') ? 12 : recipe.kind === 'friedRice' ? 12 : 10,
    tool,
    required: recipe.used.map(name => ({ name, qty: 1 })),
    seasonings: pantry.map(name => ({ name, qty: 1 })),
    optional: [],
    steps: recipe.steps || makeSteps(recipe.kind, recipe.used, pantry),
    why: `보유 재료 ${recipe.used.join('·')} 활용${preferred.length ? ' · 먼저 먹고 싶은 재료 반영' : ''}`,
    source: { type: '재료 조합 추천', name: '한끼어때 간단 레시피', verified: false }
  }));
}
