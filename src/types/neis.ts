export interface NeisSchool {
  ATPT_OFCDC_SC_CODE: string; // 시도교육청코드
  ATPT_OFCDC_SC_NM: string;   // 시도교육청명
  SD_SCHUL_CODE: string;      // 행정표준코드
  SCHUL_NM: string;           // 학교명
  ENG_SCHUL_NM?: string;      // 영문학교명
  SCHUL_KND_SC_NM?: string;   // 학교종류명 (고등학교, 중학교, 초등학교 등)
  LCTN_SC_NM?: string;        // 소재지명
  JU_ORG_NM?: string;         // 관할조직명
  FOAS_MEMO?: string;         // 남녀공학구분
  ORG_TELNO?: string;         // 전화번호
  HSPD_URL?: string;          // 홈페이지주소
  ORG_RDNMA?: string;         // 도로명주소
}

export interface NeisMealItem {
  ATPT_OFCDC_SC_CODE: string; // 시도교육청코드
  ATPT_OFCDC_SC_NM: string;   // 시도교육청명
  SD_SCHUL_CODE: string;      // 행정표준코드
  SCHUL_NM: string;           // 학교명
  MMEAL_SC_CODE: string;      // 식사코드 (1: 조식, 2: 중식, 3: 석식)
  MMEAL_SC_NM: string;        // 식사명 (조식, 중식, 석식)
  MLSV_YMD: string;           // 급식일자 (YYYYMMDD)
  MLSV_FND_YMD?: string;      // 급식인원수
  DDISH_NM: string;           // 요리명
  ORIGIN_INFO?: string;       // 원산지정보
  CAL_INFO?: string;          // 칼로리정보
  NTR_INFO?: string;          // 영양정보
}

export interface ParsedDish {
  name: string;
  raw: string;
  allergies: number[];
}

export interface ParsedMeal {
  mealCode: string; // '1' | '2' | '3'
  mealName: string; // '조식' | '중식' | '석식'
  date: string;     // YYYYMMDD
  dishes: ParsedDish[];
  calories: string;
  originInfo: { ingredient: string; origin: string }[];
  nutritionInfo: { name: string; amount: string }[];
}

export interface EducationOffice {
  code: string;
  name: string;
  region: string;
}
