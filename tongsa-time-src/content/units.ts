export type Unit = { id: string; book: 1 | 2; no: number; name: string; short: string; gist: string };

// 2022 개정 교육과정 통합사회1·2의 내용 영역
export const units: Unit[] = [
  { id: "view", book: 1, no: 1, name: "통합적 관점", short: "통합적 관점", gist: "시간·공간·사회·윤리, 네 개의 렌즈" },
  { id: "happy", book: 1, no: 2, name: "인간, 사회, 환경과 행복", short: "행복", gist: "행복의 기준과 조건" },
  { id: "nature", book: 1, no: 3, name: "자연환경과 인간", short: "자연환경", gist: "기후·지형과 생활, 자연관, 환경 문제" },
  { id: "culture", book: 1, no: 4, name: "문화와 다양성", short: "문화", gist: "문화권, 문화 변동, 상대주의, 다문화" },
  { id: "space", book: 1, no: 5, name: "생활공간과 사회", short: "생활공간", gist: "산업화·도시화, 교통·통신, 지역 변화" },
  { id: "rights", book: 2, no: 1, name: "인권 보장과 헌법", short: "인권", gist: "인권의 확장, 기본권, 시민 불복종" },
  { id: "justice", book: 2, no: 2, name: "사회정의와 불평등", short: "정의", gist: "분배 기준, 자유주의와 공동체주의, 불평등" },
  { id: "market", book: 2, no: 3, name: "시장경제와 지속가능발전", short: "시장경제", gist: "자본주의, 합리적 선택, 금융, 무역" },
  { id: "global", book: 2, no: 4, name: "세계화와 평화", short: "세계화", gist: "세계화의 양상, 평화, 국제 행위 주체" },
  { id: "future", book: 2, no: 5, name: "미래와 지속가능한 삶", short: "미래", gist: "인구, 자원, 지속가능한 발전" },
];
export const unitOf = (id: string) => units.find((u) => u.id === id)!;
