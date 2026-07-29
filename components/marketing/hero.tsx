import Link from 'next/link'
import { ArrowRight, Sparkles, FileText, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] opacity-60"
        style={{
          background:
            'radial-gradient(60% 100% at 50% 0%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <Badge variant="outline" className="gap-1.5 bg-background py-1">
            <Sparkles className="text-primary" />
            RAG chatbots, without the backend
          </Badge>
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Turn your documents into an AI chatbot
          </h1>
          <p className="max-w-lg text-pretty text-lg leading-relaxed text-muted-foreground">
            Raggy lets you upload your knowledge, connect any LLM, and embed a grounded AI
            assistant on your site in minutes. It answers only from your content — no
            hallucinations.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" nativeButton={false} render={<Link href="/dashboard" />} data-icon="inline-end">
              Enter Workspace
              <ArrowRight />
            </Button>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/dashboard/playground" />}>
              Try Playground
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            No credit card required · 1,000 free messages / month
          </p>
        </div>

        <div className="relative">
          <div className="rounded-2xl border border-border bg-card p-2 shadow-xl">
            <div className="flex items-center gap-1.5 px-3 py-2">
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="ml-2 text-xs text-muted-foreground">Support Assistant · Playground</span>
            </div>
            <div className="space-y-3 rounded-xl bg-muted/40 p-4">
              <div className="flex justify-end">
                <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                  How do I rotate my API key?
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-sm">
                  Go to Settings → API Keys, then click <strong>Rotate</strong>. Your old key stays
                  valid for 24 hours so you can migrate safely.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">
                    <FileText className="size-3 text-primary" />
                    api-reference.md
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">
                    <FileText className="size-3 text-primary" />
                    security.txt
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2">
                <span className="flex-1 text-sm text-muted-foreground">Ask a question…</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Send className="size-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
