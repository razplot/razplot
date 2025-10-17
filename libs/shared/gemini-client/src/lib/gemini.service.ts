// libs/shared/gemini-client/src/lib/gemini.service.ts

import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

// Definimos los modelos disponibles para tener autocompletado y evitar errores.
export type GeminiModel = 'gemini-1.5-pro-latest' | 'gemini-1.5-flash-latest' | 'gemini-pro';

class GeminiService {
  private googleAI: GoogleGenerativeAI;
  private defaultModel: GeminiModel = 'gemini-1.5-flash-latest'; // Un default sensato

  constructor() {
    // 1. GESTIÓN DE SEGURIDAD: La clave de API se lee de las variables de entorno del servidor.
    // Nunca se debe exponer esta clave en el código del cliente.
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY no está definida en las variables de entorno.');
    }

    this.googleAI = new GoogleGenerativeAI(apiKey);
  }

  /**
   * Obtiene una instancia del modelo generativo.
   * @param modelName - El modelo específico a utilizar (opcional, usa el default si no se provee).
   */
  private getModel(modelName?: GeminiModel): GenerativeModel {
    return this.googleAI.getGenerativeModel({ model: modelName || this.defaultModel });
  }

  /**
   * Método principal para generar contenido a partir de un prompt.
   * @param prompt - El texto de entrada para la IA.
   * @param model - El modelo de Gemini que se desea utilizar para esta llamada específica.
   * @returns El texto generado por la IA.
   */
  public async generateText(prompt: string, model?: GeminiModel): Promise<string> {
    try {
      const generativeModel = this.getModel(model);
      const result = await generativeModel.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error al generar contenido con Gemini:', error);
      // Aquí puedes manejar el error de forma más robusta si es necesario
      throw new Error('No se pudo comunicar con el servicio de IA.');
    }
  }

  // Aquí podrías añadir más métodos en el futuro, como `startChatSession()` o `generateImage()`.
}

// Exportamos una única instancia del servicio (Patrón Singleton) para que sea reutilizable
// en todo el proyecto sin necesidad de crear nuevas instancias.
export const geminiService = new GeminiService();
