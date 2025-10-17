// apps/public-website/src/app/api/ai-assistant/route.ts

import { NextResponse } from 'next/server';
// ¡LA MAGIA DEL MONOREPO! Importamos el servicio desde nuestra librería compartida.
import { geminiService, GeminiModel } from '@razplot/shared/gemini-client';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { prompt, model } = body;

    if (!prompt) {
      return NextResponse.json({ error: 'El prompt es requerido' }, { status: 400 });
    }

    // Usamos nuestro servicio, permitiendo que el frontend elija el modelo.
    // Si no se especifica, el servicio usará su default.
    const aiResponse = await geminiService.generateText(prompt, model as GeminiModel);

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
