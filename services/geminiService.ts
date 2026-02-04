
import { GoogleGenAI, Type } from "@google/genai";
import { PosterData } from "../types";

export const polishPosterContent = async (data: PosterData): Promise<PosterData> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    作为海智在线的资深营销专家，请优化以下供应商海报内容。
    要求：
    1. 增强科技感和专业度。
    2. 语言更具冲击力，突出“精密制造”与“极速响应”。
    3. 优化“标杆案例”的描述，使其更有叙事感和对比感。
    4. 优化“工厂硬实力”字段，使其专业、简洁、可量化。
    5. 特别强化“设备清单”字段，请确保列出具体的、有明细感的工业设备列表。
       格式要求：使用“● [品牌][型号/类型] ([数量])”这种列表形式，以换行符分隔。
    6. 结果以JSON格式返回。

    当前数据: ${JSON.stringify(data)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING },
            positioning: { type: Type.STRING },
            slogan: { type: Type.STRING },
            sloganSub: { type: Type.STRING },
            profile: { type: Type.STRING },
            mainProducts: { type: Type.STRING },
            industryClients: { type: Type.STRING },
            equipment: { type: Type.STRING, description: "具体且带有品牌数量的工业设备清单明细，每行一个设备" },
            scale: { type: Type.STRING },
            otherAdvantages: { type: Type.STRING },
            caseTitle: { type: Type.STRING },
            caseChallenge: { type: Type.STRING },
            caseAction: { type: Type.STRING },
            caseResult: { type: Type.STRING },
            footerTagline: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text || '{}';
    const polished = JSON.parse(text);
    return { ...data, ...polished };
  } catch (error) {
    console.error("Gemini polishing failed:", error);
    return data;
  }
};

export const optimizeFieldContent = async (fieldName: string, value: string): Promise<string> => {
  if (!value || value.trim() === '') return value;
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    你是一个工业营销文案专家。请对以下字段内容进行优化。
    字段名称：${fieldName}
    当前内容：${value}
    
    要求：
    1. 保持专业、工业感。
    2. 如果是设备清单明细，请使用“● 设备名 (数量/品牌)”的列表格式，并保持简洁。
    3. 精简并缩写，使其更适合海报紧凑排版。
    4. 直接返回优化后的文本。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text?.trim() || value;
  } catch (error) {
    console.error(`Optimize field ${fieldName} failed:`, error);
    return value;
  }
};

export const identifyPosterDataFromFiles = async (files: { data: string, mimeType: string }[]): Promise<Partial<PosterData>> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    分析提供的这一组文件（可能包含PDF、Word、画册、名片或宣传图）。
    
    任务：
    1. 扫描并综合所有文件信息。
    2. 提取并提炼：供应商全称、市场定位、口号、简介、主营产品、核心客户、高精尖工业设备清单明细、规模、优势及一个标杆案例。
    3. 特别注意：在文件中寻找具体的设备型号和品牌，将其整理为清晰的、带有项目符号的“设备清单”。
    4. 结果请以严格的 JSON 格式返回。
  `;

  try {
    const fileParts = files.map(f => {
      const base64Data = f.data.includes('base64,') ? f.data.split('base64,')[1] : f.data;
      return {
        inlineData: {
          data: base64Data,
          mimeType: f.mimeType
        }
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          ...fileParts,
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            companyName: { type: Type.STRING },
            positioning: { type: Type.STRING },
            slogan: { type: Type.STRING },
            sloganSub: { type: Type.STRING },
            profile: { type: Type.STRING },
            mainProducts: { type: Type.STRING },
            industryClients: { type: Type.STRING },
            equipment: { type: Type.STRING, description: "具体带有品牌型号的设备明细列表" },
            scale: { type: Type.STRING },
            otherAdvantages: { type: Type.STRING },
            caseTitle: { type: Type.STRING },
            caseChallenge: { type: Type.STRING },
            caseAction: { type: Type.STRING },
            caseResult: { type: Type.STRING },
            footerTagline: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text || '{}';
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini identification failed:", error);
    throw new Error("AI 解析失败，请检查网络连接或尝试减少上传的文件数量。");
  }
};
