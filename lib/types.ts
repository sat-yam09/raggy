export type ChatbotStatus = "published" | "draft" | "training" | "staging" | "archived"

export interface Chatbot {
  id: string
  name: string
  description: string
  status: ChatbotStatus
  model: string
  conversations: number
  documents: number
  knowledgeSize: number
  lastUpdated: string
  defaultLanguage?: string
  timezone?: string
  systemPrompt?: string
  responseTone?: string
  maxTokens?: number
  citationEnabled?: boolean
  confidenceThreshold?: number
  fallbackBehavior?: string
}

export interface Conversation {
  id: string
  user: string
  channel: string
  preview: string
  messages: number
  feedback: string
  resolved: boolean
  escalated: boolean
  date: string
  botId?: string
  tokens?: number
  latency?: string
  rating?: number
}
