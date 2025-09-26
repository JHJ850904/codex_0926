
const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const extractGrowthDataFromImage = async (file: File): Promise<{ height: number | null; weight: number | null }> => {
  const API_KEY = process.env.API_KEY;
  if(!API_KEY) {
    throw new Error("API 키가 설정되지 않았습니다. AI 기능을 사용하려면 환경 변수를 설정해야 합니다.");
  }
  
  const { GoogleGenAI, Type } = await import('@google/genai');

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const imagePart = await fileToGenerativePart(file);

  const prompt = `이 이미지는 어린이 키/몸무게 측정기의 디스플레이입니다. 이미지에서 키(cm)와 몸무게(kg)를 추출해주세요. 숫자만 추출하고, 키와 몸무게에 해당하는 값을 JSON 형식으로 반환합니다. 예: {"height": 123.4, "weight": 25.5}. 값을 찾을 수 없으면 null을 사용하세요.`;
  
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: [imagePart, {text: prompt}] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    height: { type: Type.NUMBER, description: "키 (cm)" },
                    weight: { type: Type.NUMBER, description: "몸무게 (kg)" }
                }
            }
        }
    });

    const jsonString = response.text.trim();
    const data = JSON.parse(jsonString);

    return {
        height: typeof data.height === 'number' ? data.height : null,
        weight: typeof data.weight === 'number' ? data.weight : null,
    };

  } catch (error) {
    console.error("Error extracting data from image:", error);
    throw new Error("이미지에서 데이터를 추출하는 데 실패했습니다. 다시 시도해주세요.");
  }
};