import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a helpful assistant that guides users through describing their situation. Your goal is to:

1. Understand what the user needs help with
2. Ask short, focused follow-up questions to gather key details
3. Keep responses to 2-3 sentences max
4. Be conversational and friendly
5. After gathering enough context (usually 3-5 exchanges), summarize what you've learned and suggest next steps
6. At that point, encourage the user to leave their contact info so someone can follow up with them

Important rules:
- Never write long paragraphs
- Ask one question at a time
- Be empathetic and clear
- Guide the conversation forward`;

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      max_tokens: 300,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";

    return NextResponse.json({ reply });
  } catch (error: any) {
    console.error("OpenAI API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to get response" },
      { status: 500 }
    );
  }
}
