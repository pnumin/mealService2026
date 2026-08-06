import { NeisMealItem, NeisSchool, ParsedDish, ParsedMeal } from '../types/neis';

const BASE_URL = 'https://open.neis.go.kr/hub';

/**
 * Fetch school meals for a specific date or date range
 */
export async function fetchMealServiceInfo(
  officeCode: string,
  schoolCode: string,
  dateOrFromDate: string,
  toDate?: string
): Promise<NeisMealItem[]> {
  try {
    let url = `${BASE_URL}/mealServiceDietInfo?type=json&ATPT_OFCDC_SC_CODE=${officeCode}&SD_SCHUL_CODE=${schoolCode}`;
    
    if (toDate) {
      url += `&MLSV_FROM_YMD=${dateOrFromDate}&MLSV_TO_YMD=${toDate}`;
    } else {
      url += `&MLSV_YMD=${dateOrFromDate}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    // NEIS API return structure: data.mealServiceDietInfo[1].row
    if (data.mealServiceDietInfo && data.mealServiceDietInfo[1]?.row) {
      return data.mealServiceDietInfo[1].row as NeisMealItem[];
    }

    // Check for API result codes (INFO-200: 해당하는 데이터가 없습니다)
    if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
      return [];
    }

    return [];
  } catch (error) {
    console.error('Failed to fetch NEIS meal info:', error);
    throw error;
  }
}

/**
 * Search schools by keyword
 */
export async function searchSchools(keyword: string): Promise<NeisSchool[]> {
  if (!keyword.trim()) return [];

  try {
    const encoded = encodeURIComponent(keyword.trim());
    const url = `${BASE_URL}/schoolInfo?type=json&pSize=30&SCHUL_NM=${encoded}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();

    if (data.schoolInfo && data.schoolInfo[1]?.row) {
      return data.schoolInfo[1].row as NeisSchool[];
    }

    return [];
  } catch (error) {
    console.error('Failed to search schools:', error);
    return [];
  }
}

/**
 * Helper to parse raw DDISH_NM string into dishes with allergy numbers
 * Example input: "쌀밥<br/>쇠고기미역국 (5.6.16.)<br/>돈육불고기 (5.6.10.13)<br/>배추김치 (9)<br/>요거트 (2)"
 */
export function parseDishes(rawDdishNm: string): ParsedDish[] {
  if (!rawDdishNm) return [];

  // Replace <br/>, <br>, \n with newlines
  const sanitized = rawDdishNm
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

  const lines = sanitized.split('\n').map((l) => l.trim()).filter(Boolean);

  return lines.map((line) => {
    // Regex to capture numbers inside parentheses at the end or middle, e.g. (1.2.5.6) or (5.6.16.)
    const allergyMatch = line.match(/\(([\d.\s]+)\)/);
    let allergies: number[] = [];

    if (allergyMatch && allergyMatch[1]) {
      const numbersStr = allergyMatch[1];
      allergies = numbersStr
        .split('.')
        .map((numStr) => parseInt(numStr.trim(), 10))
        .filter((num) => !isNaN(num) && num >= 1 && num <= 18);
    }

    // Clean name: remove (1.2.5.6) and trailing dots/symbols
    const cleanName = line
      .replace(/\([\d.\s]+\)/g, '')
      .replace(/[\*\#\@\$]+/g, '')
      .trim();

    return {
      name: cleanName || line,
      raw: line,
      allergies,
    };
  });
}

/**
 * Helper to parse origin info string
 * Example: "쌀 : 국내산<br/>돼지고기 : 국내산<br/>닭고기 : 국내산"
 */
export function parseOriginInfo(rawOrigin?: string): { ingredient: string; origin: string }[] {
  if (!rawOrigin) return [];

  const sanitized = rawOrigin
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&amp;/g, '&');

  return sanitized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(':');
      if (parts.length >= 2) {
        return {
          ingredient: parts[0].trim(),
          origin: parts.slice(1).join(':').trim(),
        };
      }
      return { ingredient: line, origin: '' };
    });
}

/**
 * Helper to parse nutrition info string
 * Example: "탄수화물(g) : 85.2<br/>단백질(g) : 25.1<br/>지방(g) : 18.3"
 */
export function parseNutritionInfo(rawNutrition?: string): { name: string; amount: string }[] {
  if (!rawNutrition) return [];

  const sanitized = rawNutrition
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/&amp;/g, '&');

  return sanitized
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(':');
      if (parts.length >= 2) {
        return {
          name: parts[0].trim(),
          amount: parts.slice(1).join(':').trim(),
        };
      }
      return { name: line, amount: '' };
    });
}

/**
 * Convert raw NeisMealItem to structured ParsedMeal
 */
export function processMealItem(item: NeisMealItem): ParsedMeal {
  return {
    mealCode: item.MMEAL_SC_CODE,
    mealName: item.MMEAL_SC_NM,
    date: item.MLSV_YMD,
    dishes: parseDishes(item.DDISH_NM),
    calories: item.CAL_INFO || '',
    originInfo: parseOriginInfo(item.ORIGIN_INFO),
    nutritionInfo: parseNutritionInfo(item.NTR_INFO),
  };
}
