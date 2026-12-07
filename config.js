// ===== 게임 기본 설정 =====
const GAME = { W: 320, H: 180, TILE: 16, SPEED: 44, season: 'winter' }; // season: 'winter'(동복) / 'summer'(하복)

// ===== 입주민 23명 (반 번호 = ID) =====
// style: short 짧은머리 / bob 단발 / mid 중단발 / long 장발 / pony 포니테일 / longpony 장발 포니테일
//        bowl 바가지 / buzz 까까머리 / perm 파마 / messy 헝클어진 / shortbangs 앞머리 짧음 / tinybangs 앞머리 아주 짧음
//        part 가르마 / slick 넘긴머리 / me 시율(카페 노바나 도트)
// headAnimal: 머리 위에 올라가는 동물 (동물이 2개 이상인 친구만)
const BLACK = '#2E2522', BROWN = '#7A5234', DARKBROWN = '#3B2A20';
const R_ = (id, name, hair, style, glasses, animals, bio, extra) =>
  Object.assign({ id: String(id).padStart(2, '0'), name, hair, style, glasses, animals, bio, skin: '#FFE4CD', outfit: 'gym' }, extra || {});
const RESIDENTS = [
  R_(2,  '은빈',   BLACK, 'pony',       true,  ['웰시코기'], '귀엽다 · 2학기 회장'),
  R_(3,  '가현',   BROWN, 'bob',        false, ['치와와'], '매일 :> 표정'),
  R_(4,  '나현',   BLACK, 'longpony',   true,  ['한국용'], '이빨이 보이게 웃는다 · 키가 크다'),
  R_(5,  '보미',   BLACK, 'mid',        false, ['악어'], '키가 크다 · 예쁘다'),
  R_(6,  '성훈',   BLACK, 'bowl',       false, ['판다'], '2학기 회장'),
  R_(7,  '예빈',   BLACK, 'pony',       false, ['뱀'], '1학기 회장 · 공부를 잘한다'),
  R_(8,  '윤',     BLACK, 'buzz',       true,  ['고양이'], '축구부 · 키가 작다'),
  R_(9,  '건영',   BLACK, 'short',      true,  ['람쥐썬더'], '번개다람쥐'),
  R_(10, '시율',   DARKBROWN, 'me',     false, ['기니피그'], '뮤지컬과 밴드를 좋아한다', { outfit: 'gray' }),
  R_(11, '우빈',   BLACK, 'perm',       true,  ['레서판다', '까마귀'], '키가 매우 크다 · 펀치머신 9987', { headAnimal: 'redpanda' }),
  R_(12, '태민',   BLACK, 'shortbangs', true,  ['범고래'], '허리를 펴면 170'),
  R_(13, '지훈',   BLACK, 'short',      true,  [], '키가 매우 크다'),
  R_(14, '은결',   BLACK, 'part',       true,  ['라쿤', '토끼', '해달'], '공부를 잘한다 · 1학기 회장', { headAnimal: 'raccoon' }),
  R_(15, '도현',   BLACK, 'messy',      true,  ['파파고 앵무새'], ''),
  R_(16, '유주',   BLACK, 'mid',        false, ['포메라니안'], '예쁘다 · 키가 크다'),
  R_(17, '수윤',   BLACK, 'slick',      true,  ['비둘기'], '야구를 좋아한다'),
  R_(18, '재용',   BLACK, 'bowl',       true,  ['수달'], '삼성 라이온즈 팬'),
  R_(19, '주승',   BLACK, 'short',      false, ['원숭이', '서양 드래곤'], '파쿠르를 한다', { headAnimal: 'monkey' }),
  R_(21, '재연',   BLACK, 'shortbangs', false, ['올빼미'], '종이접기를 잘한다'),
  R_(22, '다니엘', BLACK, 'tinybangs',  false, [], '축구부'),
  R_(23, '지우',   BLACK, 'perm',       false, ['고양이'], '아는 게 많다'),
  R_(24, '윤슬',   BROWN, 'long',       true,  ['개'], '사람이다'),
  R_(25, '정우',   BLACK, 'short',      true,  ['크레스티드 게코'], '도마뱀 집사'),
];
