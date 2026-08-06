import { EducationOffice } from '../types/neis';

export interface AllergyInfo {
  code: number;
  name: string;
  category: string;
  iconName?: string;
}

export const ALLERGY_MAP: Record<number, AllergyInfo> = {
  1: { code: 1, name: '난류', category: '알레르기 (계란/달걀)' },
  2: { code: 2, name: '우유', category: '알레르기' },
  3: { code: 3, name: '메밀', category: '알레르기' },
  4: { code: 4, name: '땅콩', category: '견과류' },
  5: { code: 5, name: '대두', category: '콩류' },
  6: { code: 6, name: '밀', category: '곡류' },
  7: { code: 7, name: '게', category: '갑각류' },
  8: { code: 8, name: '새우', category: '갑각류' },
  9: { code: 9, name: '돼지고기', category: '육류' },
  10: { code: 10, name: '복숭아', category: '과일' },
  11: { code: 11, name: '토마토', category: '채소' },
  12: { code: 12, name: '아황산류', category: '첨가물' },
  13: { code: 13, name: '호두', category: '견과류' },
  14: { code: 14, name: '닭고기', category: '육류' },
  15: { code: 15, name: '쇠고기', category: '육류' },
  16: { code: 16, name: '오징어', category: '해산물' },
  17: { code: 17, name: '조개류', category: '해산물 (굴/전복/홍합)' },
  18: { code: 18, name: '잣', category: '견과류' },
};

export const EDUCATION_OFFICES: EducationOffice[] = [
  { code: 'B10', name: '서울특별시교육청', region: '서울' },
  { code: 'C10', name: '부산광역시교육청', region: '부산' },
  { code: 'D10', name: '대구광역시교육청', region: '대구' },
  { code: 'E10', name: '인천광역시교육청', region: '인천' },
  { code: 'F10', name: '광주광역시교육청', region: '광주' },
  { code: 'G10', name: '대전광역시교육청', region: '대전' },
  { code: 'H10', name: '울산광역시교육청', region: '울산' },
  { code: 'I10', name: '세종특별자치시교육청', region: '세종' },
  { code: 'J10', name: '경기도교육청', region: '경기' },
  { code: 'K10', name: '강원특별자치도교육청', region: '강원' },
  { code: 'M10', name: '충청북도교육청', region: '충북' },
  { code: 'N10', name: '충청남도교육청', region: '충남' },
  { code: 'P10', name: '전북특별자치도교육청', region: '전북' },
  { code: 'Q10', name: '전라남도교육청', region: '전남' },
  { code: 'R10', name: '경상북도교육청', region: '경북' },
  { code: 'S10', name: '경상남도교육청', region: '경남' },
  { code: 'T10', name: '제주특별자치도교육청', region: '제주' },
];

// Default school provided:
// ATPT_OFCDC_SC_CODE=C10, SD_SCHUL_CODE=7150114 (신도고등학교)
export const DEFAULT_SCHOOL = {
  ATPT_OFCDC_SC_CODE: 'C10',
  ATPT_OFCDC_SC_NM: '부산광역시교육청',
  SD_SCHUL_CODE: '7150114',
  SCHUL_NM: '신도고등학교',
  SCHUL_KND_SC_NM: '고등학교',
  ORG_RDNMA: '부산광역시 해운대구 좌동순환로 15',
};
