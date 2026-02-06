
import { GoogleGenAI, Type } from "@google/genai";
import { BrandInfo, MarketingPost } from "../types";

// Helper to handle API errors and provide descriptive messages
const handleApiError = (error: any) => {
  console.error("Gemini API Error:", error);
  if (error?.message?.includes('quota') || error?.status === 'RESOURCE_EXHAUSTED' || error?.code === 429) {
    throw new Error("API Quota Exceeded. Please try again in a few minutes or switch to a custom API key in the settings.");
  }
  throw error;
};

export const analyzeBusiness = async (description: string, websiteUrl?: string, imageUrl?: string): Promise<BrandInfo> => {
  // Create instance right before call as per guidelines for dynamic API keys
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const contents = [
    { text: `Analyze this business based on the following:
      Description: ${description}
      Website: ${websiteUrl || 'Not provided'}
      Extract brand identity, name, tone, primary colors (hex), and target audience. 
      
      IF an image is provided, it is the user's authentic brand logo. Analyze its shapes, colors, and text carefully.
      Describe the logo exactly as seen in the image. 
      If no image is provided, describe what their brand logo likely looks like based on their industry (CCTV/Security) and identity.` }
  ];

  if (imageUrl) {
    contents.push({ 
      inlineData: { 
        mimeType: 'image/jpeg', 
        data: imageUrl.split(',')[1] 
      } 
    } as any);
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts: contents } as any,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            domain: { type: Type.STRING },
            tone: { type: Type.STRING },
            colors: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            logoDescription: { type: Type.STRING, description: "A precise visual description of the provided brand logo." }
          },
          required: ["name", "tone", "colors", "description", "logoDescription"]
        }
      }
    });

    const data = JSON.parse(response.text || '{}');
    return { ...data, websiteUrl, logoData: imageUrl };
  } catch (error) {
    return handleApiError(error);
  }
};

export const generateMarketingPosts = async (brand: BrandInfo, count: number = 3): Promise<MarketingPost[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `Generate ${count} social media marketing campaign posts for ${brand.name}, an Indian-made security and CCTV brand. 
  Brand Context: ${brand.description}. 
  Tone: ${brand.tone}. 
  Target Audience: ${brand.targetAudience}.
  
  CRITICAL PRODUCT FOCUS:
  The CCTV camera itself must be the centerpiece. Show it being used in a realistic Indian setting (shops, homes, corporate offices).
  
  Provide unique captions and image generation prompts for each.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              platform: { type: Type.STRING, enum: ['Instagram', 'LinkedIn', 'X', 'Facebook'] },
              caption: { type: Type.STRING },
              hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
              imagePrompt: { type: Type.STRING }
            },
            required: ["platform", "caption", "imagePrompt"]
          }
        }
      }
    });

    const rawPosts = JSON.parse(response.text || '[]');
    
    const postsWithImages = await Promise.all(rawPosts.map(async (p: any) => {
      const imageParts: any[] = [
        { text: `PHOTOREALISTIC PRODUCT PHOTOGRAPHY. 
          Main Subject: A high-end CCTV security camera. 
          Environment: ${p.imagePrompt}. 
          MANDATORY LOGO INTEGRATION: Use the EXACT logo from the provided reference image. 
          Do not change the logo's color, shape, or text. Place it perfectly on the camera body or as a crisp, non-obstructive watermark. 
          The logo must be identical to the user-provided reference. 
          Setting: Authentic Indian context, high detail, cinematic lighting, 8k resolution.` }
      ];

      if (brand.logoData) {
        imageParts.push({
          inlineData: {
            mimeType: 'image/jpeg',
            data: brand.logoData.split(',')[1]
          }
        });
      }
      
      const imgResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: imageParts },
        config: { imageConfig: { aspectRatio: "1:1" } }
      });
      
      let imageUrl = '';
      for (const part of imgResponse.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      return {
        id: Math.random().toString(36).substr(2, 9),
        platform: p.platform,
        caption: p.caption,
        hashtags: p.hashtags || [],
        imageUrl: imageUrl,
        scheduledTime: new Date(Date.now() + Math.random() * 1000000000).toISOString(),
        status: 'Draft' as const
      };
    }));

    return postsWithImages;
  } catch (error) {
    return handleApiError(error);
  }
};
