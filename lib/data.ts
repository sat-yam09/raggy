export type ChatbotStatus = 'published' | 'draft' | 'training' | 'staging' | 'archived'

export type Chatbot = {
  id: string
  name: string
  description: string
  status: ChatbotStatus
  model: string
  conversations: number
  knowledgeSize: string
  documents: number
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

export const chatbots: Chatbot[] = [
  {
    id: 'support-assistant',
    name: 'Support Assistant',
    description: 'Answers product and troubleshooting questions from the help center.',
    status: 'published',
    model: 'GPT-4o mini',
    conversations: 8421,
    knowledgeSize: '42.3 MB',
    documents: 128,
    lastUpdated: '2h ago',
    defaultLanguage: 'English',
    timezone: 'America/New_York',
    systemPrompt: 'You are a helpful support assistant for Acme Inc. Answer questions based on the knowledge base. Always cite your sources.',
    responseTone: 'Professional',
    maxTokens: 1024,
    citationEnabled: true,
    confidenceThreshold: 0.7,
    fallbackBehavior: 'Escalate to human support',
  },
  {
    id: 'sales-copilot',
    name: 'Sales Copilot',
    description: 'Qualifies leads and answers pricing questions on the marketing site.',
    status: 'published',
    model: 'Claude 3.5 Sonnet',
    conversations: 3140,
    knowledgeSize: '11.8 MB',
    documents: 34,
    lastUpdated: 'Yesterday',
    defaultLanguage: 'English',
    timezone: 'America/Los_Angeles',
    systemPrompt: 'You are a friendly sales assistant. Help visitors understand our pricing and features.',
    responseTone: 'Friendly',
    maxTokens: 512,
    citationEnabled: false,
    confidenceThreshold: 0.6,
    fallbackBehavior: 'Show contact form',
  },
  {
    id: 'docs-bot',
    name: 'Developer Docs Bot',
    description: 'Helps developers navigate the API reference and guides.',
    status: 'training',
    model: 'Gemini 1.5 Pro',
    conversations: 1290,
    knowledgeSize: '88.1 MB',
    documents: 412,
    lastUpdated: '5m ago',
    defaultLanguage: 'English',
    timezone: 'UTC',
    systemPrompt: 'You are a technical documentation assistant. Help developers find API references and code examples.',
    responseTone: 'Technical',
    maxTokens: 2048,
    citationEnabled: true,
    confidenceThreshold: 0.8,
    fallbackBehavior: 'Suggest related docs',
  },
  {
    id: 'hr-helpdesk',
    name: 'HR Helpdesk',
    description: 'Internal bot for company policies, benefits, and onboarding.',
    status: 'draft',
    model: 'Llama 3.1 70B',
    conversations: 0,
    knowledgeSize: '6.4 MB',
    documents: 22,
    lastUpdated: '3d ago',
    defaultLanguage: 'English',
    timezone: 'America/Chicago',
    systemPrompt: 'You are an HR assistant. Answer questions about company policies, benefits, and procedures.',
    responseTone: 'Professional',
    maxTokens: 1024,
    citationEnabled: true,
    confidenceThreshold: 0.75,
    fallbackBehavior: 'Redirect to HR team',
  },
]

export type DocStatus = 'ready' | 'processing' | 'failed' | 'queued'

export type KnowledgeDoc = {
  id: string
  name: string
  type: string
  size: string
  uploaded: string
  status: DocStatus
  chunks: number
  lastIndexed: string
  stage: number // 0-5 in pipeline
}

export const knowledgeDocs: KnowledgeDoc[] = [
  {
    id: '1',
    name: 'getting-started.md',
    type: 'Markdown',
    size: '48 KB',
    uploaded: 'Apr 12, 2026',
    status: 'ready',
    chunks: 62,
    lastIndexed: '2h ago',
    stage: 5,
  },
  {
    id: '2',
    name: 'billing-faq.docx',
    type: 'Word',
    size: '212 KB',
    uploaded: 'Apr 11, 2026',
    status: 'ready',
    chunks: 148,
    lastIndexed: '2h ago',
    stage: 5,
  },
  {
    id: '3',
    name: 'api-reference.md',
    type: 'Markdown',
    size: '1.2 MB',
    uploaded: 'Apr 12, 2026',
    status: 'processing',
    chunks: 0,
    lastIndexed: '—',
    stage: 3,
  },
  {
    id: '4',
    name: 'security-whitepaper.txt',
    type: 'Text',
    size: '96 KB',
    uploaded: 'Apr 10, 2026',
    status: 'ready',
    chunks: 84,
    lastIndexed: '1d ago',
    stage: 5,
  },
  {
    id: '5',
    name: 'legacy-manual.docx',
    type: 'Word',
    size: '3.4 MB',
    uploaded: 'Apr 9, 2026',
    status: 'failed',
    chunks: 0,
    lastIndexed: '—',
    stage: 1,
  },
  {
    id: '6',
    name: 'product-roadmap.md',
    type: 'Markdown',
    size: '24 KB',
    uploaded: 'Apr 12, 2026',
    status: 'ready',
    chunks: 32,
    lastIndexed: '1h ago',
    stage: 5,
  },
  {
    id: '7',
    name: 'integration-guide.docx',
    type: 'Word',
    size: '520 KB',
    uploaded: 'Apr 11, 2026',
    status: 'ready',
    chunks: 96,
    lastIndexed: '3h ago',
    stage: 5,
  },
  {
    id: '8',
    name: 'pricing-details.txt',
    type: 'Text',
    size: '12 KB',
    uploaded: 'Apr 10, 2026',
    status: 'ready',
    chunks: 18,
    lastIndexed: '1d ago',
    stage: 5,
  },
]

export const pipelineStages = [
  'Uploaded',
  'Extracted',
  'Chunked',
  'Embedded',
  'Indexed',
  'Ready',
]

export type Conversation = {
  id: string
  user: string
  channel: string
  preview: string
  messages: number
  feedback: 'positive' | 'negative' | 'none'
  resolved: boolean
  escalated: boolean
  date: string
  botId?: string
  tokens?: number
  latency?: string
  rating?: number
  metadata?: Record<string, string>
}

export const conversations: Conversation[] = [
  {
    id: 'c-9021',
    user: 'Anonymous · US',
    channel: 'Website widget',
    preview: 'How do I reset my API key?',
    messages: 6,
    feedback: 'positive',
    resolved: true,
    escalated: false,
    date: 'Apr 12, 2026 · 14:22',
    botId: 'support-assistant',
    tokens: 1240,
    latency: '1.2s',
    rating: 5,
  },
  {
    id: 'c-9020',
    user: 'maria@acme.io',
    channel: 'Website widget',
    preview: 'Do you support SSO on the team plan?',
    messages: 4,
    feedback: 'none',
    resolved: true,
    escalated: false,
    date: 'Apr 12, 2026 · 13:58',
    botId: 'sales-copilot',
    tokens: 860,
    latency: '0.9s',
    rating: 4,
  },
  {
    id: 'c-9019',
    user: 'Anonymous · DE',
    channel: 'React SDK',
    preview: 'The chatbot could not find pricing for enterprise.',
    messages: 3,
    feedback: 'negative',
    resolved: false,
    escalated: true,
    date: 'Apr 12, 2026 · 13:11',
    botId: 'support-assistant',
    tokens: 620,
    latency: '1.5s',
    rating: 2,
  },
  {
    id: 'c-9018',
    user: 'devon@startup.com',
    channel: 'Website widget',
    preview: 'Where can I download invoices?',
    messages: 5,
    feedback: 'positive',
    resolved: true,
    escalated: false,
    date: 'Apr 12, 2026 · 12:40',
    botId: 'support-assistant',
    tokens: 980,
    latency: '1.1s',
    rating: 5,
  },
  {
    id: 'c-9017',
    user: 'Anonymous · UK',
    channel: 'API',
    preview: 'What data retention options are available?',
    messages: 8,
    feedback: 'none',
    resolved: true,
    escalated: false,
    date: 'Apr 12, 2026 · 11:05',
    botId: 'docs-bot',
    tokens: 2100,
    latency: '1.8s',
    rating: 4,
  },
  {
    id: 'c-9016',
    user: 'james@enterprise.co',
    channel: 'Website widget',
    preview: 'Can we schedule a demo for our team?',
    messages: 4,
    feedback: 'positive',
    resolved: true,
    escalated: true,
    date: 'Apr 12, 2026 · 10:30',
    botId: 'sales-copilot',
    tokens: 740,
    latency: '0.8s',
    rating: 5,
  },
  {
    id: 'c-9015',
    user: 'Anonymous · JP',
    channel: 'React SDK',
    preview: 'How do I handle rate limiting in the API?',
    messages: 6,
    feedback: 'positive',
    resolved: true,
    escalated: false,
    date: 'Apr 11, 2026 · 16:45',
    botId: 'docs-bot',
    tokens: 1560,
    latency: '1.3s',
    rating: 4,
  },
  {
    id: 'c-9014',
    user: 'sarah@design.io',
    channel: 'Website widget',
    preview: 'What are the customization options for the widget?',
    messages: 3,
    feedback: 'none',
    resolved: true,
    escalated: false,
    date: 'Apr 11, 2026 · 14:20',
    botId: 'support-assistant',
    tokens: 680,
    latency: '1.0s',
    rating: 4,
  },
  {
    id: 'c-9013',
    user: 'Anonymous · BR',
    channel: 'API',
    preview: 'Is there a sandbox environment for testing?',
    messages: 5,
    feedback: 'positive',
    resolved: true,
    escalated: false,
    date: 'Apr 11, 2026 · 11:10',
    botId: 'docs-bot',
    tokens: 1120,
    latency: '1.4s',
    rating: 5,
  },
  {
    id: 'c-9012',
    user: 'alex@partner.net',
    channel: 'Website widget',
    preview: 'Do you offer white-label solutions?',
    messages: 2,
    feedback: 'none',
    resolved: false,
    escalated: false,
    date: 'Apr 11, 2026 · 09:05',
    botId: 'sales-copilot',
    tokens: 420,
    latency: '0.7s',
  },
]

export type ConversationMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  sources?: { title: string; snippet: string; relevance: number }[]
}

export const conversationMessages: Record<string, ConversationMessage[]> = {
  'c-9021': [
    { id: 'm1', role: 'user', content: 'How do I reset my API key?', timestamp: '14:22' },
    {
      id: 'm2',
      role: 'assistant',
      content:
        'To reset your API key, follow these steps:\n\n1. Go to **Settings → API Keys** in your dashboard\n2. Click the **Rotate** button next to the key you want to reset\n3. Confirm the rotation — your old key will be invalidated immediately\n4. Copy the new key and update your integrations\n\nNote: Any applications using the old key will stop working until you update them.',
      timestamp: '14:22',
      sources: [
        { title: 'API Reference', snippet: 'API keys can be rotated from the settings page...', relevance: 0.95 },
        { title: 'Getting Started', snippet: 'After creating an account, generate your first API key...', relevance: 0.72 },
      ],
    },
    { id: 'm3', role: 'user', content: 'Will this affect my current integrations?', timestamp: '14:23' },
    {
      id: 'm4',
      role: 'assistant',
      content:
        'Yes, rotating your API key will immediately invalidate the old key. Any active integrations using the previous key will need to be updated with the new one. We recommend:\n\n1. Generate the new key first\n2. Update all your integrations\n3. Test them\n4. Then rotate the old key\n\nThis ensures zero downtime for your services.',
      timestamp: '14:23',
      sources: [
        { title: 'API Reference', snippet: 'When a key is rotated, the previous key is immediately disabled...', relevance: 0.88 },
      ],
    },
    { id: 'm5', role: 'user', content: 'Got it, thanks!', timestamp: '14:24' },
    {
      id: 'm6',
      role: 'assistant',
      content: "You're welcome! Is there anything else I can help you with?",
      timestamp: '14:24',
    },
  ],
}

export const teamMembers = [
  { name: 'Alex Rivera', email: 'alex@raggy.ai', role: 'Owner', status: 'Active', initials: 'AR' },
  { name: 'Maria Chen', email: 'maria@raggy.ai', role: 'Admin', status: 'Active', initials: 'MC' },
  { name: 'Devon Park', email: 'devon@raggy.ai', role: 'Editor', status: 'Active', initials: 'DP' },
  { name: 'Sam Okafor', email: 'sam@raggy.ai', role: 'Viewer', status: 'Invited', initials: 'SO' },
]

export const conversationTrend = [
  { label: 'Mon', value: 420 },
  { label: 'Tue', value: 512 },
  { label: 'Wed', value: 488 },
  { label: 'Thu', value: 640 },
  { label: 'Fri', value: 712 },
  { label: 'Sat', value: 388 },
  { label: 'Sun', value: 296 },
]

export const analyticsMetrics = {
  totalConversations: 18204,
  uniqueUsers: 12480,
  resolutionRate: 84.2,
  citationUsage: 67.8,
  avgLatency: 1.2,
  totalTokens: 2840000,
  estimatedCost: 426.0,
}

export const tokenUsageTrend = [
  { label: 'Mon', value: 380000 },
  { label: 'Tue', value: 420000 },
  { label: 'Wed', value: 390000 },
  { label: 'Thu', value: 510000 },
  { label: 'Fri', value: 560000 },
  { label: 'Sat', value: 290000 },
  { label: 'Sun', value: 220000 },
]

export const dailyCostTrend = [
  { label: 'Mon', value: 57 },
  { label: 'Tue', value: 63 },
  { label: 'Wed', value: 58 },
  { label: 'Thu', value: 76 },
  { label: 'Fri', value: 84 },
  { label: 'Sat', value: 43 },
  { label: 'Sun', value: 33 },
]

export const modelUsageData = [
  { label: 'GPT-4o mini', value: 9800 },
  { label: 'Claude 3.5', value: 5200 },
  { label: 'Gemini 1.5', value: 2100 },
  { label: 'Llama 3.1', value: 1104 },
]

export const knowledgeUsageData = [
  { label: 'getting-started.md', value: 3200 },
  { label: 'api-reference.md', value: 2800 },
  { label: 'billing-faq.docx', value: 1900 },
  { label: 'integration-guide.docx', value: 1400 },
  { label: 'security-whitepaper.txt', value: 900 },
]

export const topDocuments = [
  { name: 'getting-started.md', citations: 3200, conversations: 1840 },
  { name: 'api-reference.md', citations: 2800, conversations: 1560 },
  { name: 'billing-faq.docx', citations: 1900, conversations: 1120 },
  { name: 'integration-guide.docx', citations: 1400, conversations: 840 },
  { name: 'security-whitepaper.txt', citations: 900, conversations: 520 },
]

export const unansweredQuestions = [
  { question: 'How do I set up SSO with Okta?', count: 24, botId: 'support-assistant' },
  { question: 'What is the rate limit for the API?', count: 18, botId: 'docs-bot' },
  { question: 'Do you support HIPAA compliance?', count: 15, botId: 'sales-copilot' },
  { question: 'Can I export conversation history?', count: 12, botId: 'support-assistant' },
  { question: 'How does billing work for overages?', count: 9, botId: 'sales-copilot' },
]

export const invoices = [
  { id: 'INV-2026-04', date: 'Apr 1, 2026', amount: 49.0, status: 'Paid' },
  { id: 'INV-2026-03', date: 'Mar 1, 2026', amount: 49.0, status: 'Paid' },
  { id: 'INV-2026-02', date: 'Feb 1, 2026', amount: 49.0, status: 'Paid' },
  { id: 'INV-2026-01', date: 'Jan 1, 2026', amount: 49.0, status: 'Paid' },
  { id: 'INV-2025-12', date: 'Dec 1, 2025', amount: 29.0, status: 'Paid' },
]

export const apiKeys = [
  { id: 'key-1', name: 'Production', key: 'rg_prod_•••••••••••••k9x2', created: 'Jan 15, 2026', lastUsed: '2h ago', usage: '12,400 calls' },
  { id: 'key-2', name: 'Staging', key: 'rg_stg_•••••••••••••m4p7', created: 'Feb 3, 2026', lastUsed: '1d ago', usage: '3,200 calls' },
  { id: 'key-3', name: 'Development', key: 'rg_dev_•••••••••••••j8w1', created: 'Mar 20, 2026', lastUsed: '5m ago', usage: '860 calls' },
]

export const deploymentVersions = [
  { version: 'v1.4.2', date: 'Apr 12, 2026 · 14:30', status: 'Published', author: 'Alex Rivera' },
  { version: 'v1.4.1', date: 'Apr 10, 2026 · 09:15', status: 'Archived', author: 'Maria Chen' },
  { version: 'v1.4.0', date: 'Apr 8, 2026 · 16:45', status: 'Archived', author: 'Alex Rivera' },
  { version: 'v1.3.0', date: 'Mar 28, 2026 · 11:00', status: 'Archived', author: 'Devon Park' },
]

export const widgetConfig = {
  welcomeMessage: "Hi! I'm Raggy, your AI assistant. How can I help you today?",
  suggestedQuestions: [
    'How do I get started?',
    'What pricing plans are available?',
    'How do I contact support?',
  ],
  theme: 'primary',
  position: 'bottom-right',
  launcherStyle: 'bubble',
  avatarUrl: '',
  width: 400,
  height: 600,
  borderRadius: 12,
  allowedDomains: ['acme.com', '*.acme.com'],
  rateLimit: 30,
}
