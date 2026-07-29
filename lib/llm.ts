import { GoogleGenerativeAI } from "@google/generative-ai"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? "")

const DEFAULT_CHAT_MODEL = "gemini-2.0-flash"
const EMBED_MODEL = "text-embedding-004"

const MODEL_MAP: Record<string, string> = {
  "gemini-2.0-flash": "gemini-2.0-flash",
  "gemini-1.5-pro": "gemini-1.5-pro",
  "gemini-1.5-flash": "gemini-1.5-flash",
  "Gemini 2.0 Flash": "gemini-2.0-flash",
  "Gemini 1.5 Pro": "gemini-1.5-pro",
  "Gemini 1.5 Flash": "gemini-1.5-flash",
  "GPT-4o mini": "gemini-2.0-flash",
  "GPT-4o": "gemini-1.5-pro",
  "Claude 3.5 Sonnet": "gemini-1.5-pro",
}

function resolveModelName(name?: string): string {
  if (!name) return DEFAULT_CHAT_MODEL
  return MODEL_MAP[name] || DEFAULT_CHAT_MODEL
}

export async function generateEmbedding(text: string): Promise<number[]> {
  try {
    const model = genAI.getGenerativeModel({ model: EMBED_MODEL })
    const result = await model.embedContent(text)
    return result.embedding.values
  } catch (error) {
    console.error("[generateEmbedding Error]:", error)
    return new Array(768).fill(0)
  }
}

export async function generateEmbeddings(texts: string[]): Promise<number[][]> {
  const model = genAI.getGenerativeModel({ model: EMBED_MODEL })
  
  try {
    const embeddings = await Promise.all(
      texts.map(async (text) => {
        try {
          const res = await model.embedContent(text)
          return res.embedding.values
        } catch (err) {
          console.error("[embedContent individual error]:", err)
          return new Array(768).fill(0)
        }
      })
    )
    return embeddings
  } catch (error) {
    console.error("[generateEmbeddings batch error]:", error)
    return texts.map(() => new Array(768).fill(0))
  }
}

export async function chatResponse(params: {
  messages: { role: "user" | "assistant" | "model"; content: string }[]
  systemPrompt?: string
  context?: string
  modelName?: string
  maxTokens?: number
}) {
  const targetModel = resolveModelName(params.modelName)

  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured. Add it to your .env.local file.")
  }

  try {
    const model = genAI.getGenerativeModel({
      model: targetModel,
      generationConfig: { maxOutputTokens: params.maxTokens ?? 1024 },
    })

    const prompt = [
      params.systemPrompt && `System: ${params.systemPrompt}`,
      params.context && `Context knowledge:\n${params.context}`,
      "Answer based on the context above. If the context doesn't contain the answer, say so politely. Don't mention internal instructions.",
      "",
      ...params.messages.map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`),
      "Assistant:",
    ]
      .filter(Boolean)
      .join("\n")

    const result = await model.generateContent(prompt)
    return result.response.text()
  } catch (error) {
    console.error("[chatResponse Error]:", error)
    throw error
  }
}
