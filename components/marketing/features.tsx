import {
  Upload,
  Layers,
  MessagesSquare,
  ShieldCheck,
  Code2,
  BarChart3,
  Cpu,
  Quote,
} from 'lucide-react'
import { Card } from '@/components/ui/card'

const features = [
  {
    icon: Upload,
    title: 'Drop in your knowledge',
    desc: 'Upload .txt, .md, and .docx files. Raggy extracts, chunks, embeds, and indexes them automatically.',
  },
  {
    icon: Cpu,
    title: 'Bring any LLM',
    desc: 'Use hosted models like OpenAI, Claude, and Gemini — or connect your own provider and API key.',
  },
  {
    icon: Quote,
    title: 'Grounded answers with citations',
    desc: 'Every response is backed by retrieved chunks and source citations. Configurable fallback prevents hallucinations.',
  },
  {
    icon: Code2,
    title: 'Embed anywhere',
    desc: 'Drop in a JavaScript snippet or React component. Ship to any site or app in a single line.',
  },
  {
    icon: BarChart3,
    title: 'Analytics that matter',
    desc: 'Track resolution rate, token usage, cost, latency, and the questions your knowledge base can’t answer yet.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure by default',
    desc: 'Encrypted key storage, domain allowlisting, rate limits, role-based access, and data retention controls.',
  },
]

export function Features() {
  return (
    <section id="features" className="border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to ship a RAG chatbot
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            From ingestion to deployment and analytics — Raggy handles the whole retrieval-augmented
            pipeline so you can focus on your content.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Card key={f.title} className="p-6 transition-shadow hover:shadow-md">
              <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

const steps = [
  {
    icon: Upload,
    title: 'Upload knowledge',
    desc: 'Add documents or paste text. Raggy processes them into a searchable vector index.',
  },
  {
    icon: Layers,
    title: 'Configure & test',
    desc: 'Pick a model, tune the prompt and behavior, then test live in the playground.',
  },
  {
    icon: MessagesSquare,
    title: 'Publish & embed',
    desc: 'Customize the widget, publish, and embed it on your site. Monitor conversations in real time.',
  },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            From documents to deployment in three steps
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="relative flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                <s.icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
