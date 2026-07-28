'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { cn } from '@/lib/utils'

const faqs = [
  {
    q: 'How does Raggy prevent hallucinations?',
    a: 'Every answer is grounded in your uploaded documents using retrieval-augmented generation. If the answer can’t be found in your knowledge base, the chatbot follows your configured fallback behavior instead of guessing.',
  },
  {
    q: 'Which file types can I upload?',
    a: 'You can upload plain text (.txt), Markdown (.md), and Word documents (.docx). Raggy extracts the text, chunks it, generates embeddings, and indexes it for retrieval.',
  },
  {
    q: 'Can I use my own LLM provider?',
    a: 'Yes. Choose from hosted models like OpenAI, Claude, Gemini, Groq, Together AI, and OpenRouter — or bring your own provider with a custom endpoint, API key, and model name.',
  },
  {
    q: 'How do I add the chatbot to my site?',
    a: 'Copy a JavaScript snippet or install the React component from npm. You can customize the widget appearance, suggested prompts, and domain allowlist before publishing.',
  },
  {
    q: 'Is my data secure?',
    a: 'API keys are encrypted at rest, requests are rate-limited and domain-restricted, and you control data retention. Enterprise plans add SSO, audit logs, and custom compliance controls.',
  },
]

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="border-b border-border py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 divide-y divide-border rounded-xl border border-border bg-card">
          {faqs.map((item, i) => {
            const isOpen = open === i
            return (
              <div key={item.q}>
                <button
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  <span className="font-medium">{item.q}</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform',
                      isOpen && 'rotate-180',
                    )}
                  />
                </button>
                {isOpen && (
                  <p className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground">
                    {item.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function CTA() {
  return (
    <section className="border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center gap-6 rounded-2xl border border-border bg-primary px-6 py-14 text-center text-primary-foreground">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Ship your first AI chatbot today
          </h2>
          <p className="max-w-xl text-pretty text-primary-foreground/80">
            Upload your docs, connect a model, and embed a grounded assistant in minutes. Free to
            start.
          </p>
          <Button
            size="lg"
            variant="secondary"
            nativeButton={false}
            render={<Link href="/signup" />}
            data-icon="inline-end"
          >
            Get started free
            <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  )
}

const footerCols = [
  { title: 'Product', links: ['Features', 'Pricing', 'Integrations', 'Changelog'] },
  { title: 'Developers', links: ['Documentation', 'API reference', 'React SDK', 'Status'] },
  { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
  { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'DPA'] },
]

export function SiteFooter() {
  return (
    <footer className="py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="lg:col-span-1">
            <Logo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              Self-service RAG chatbots built on your own knowledge.
            </p>
          </div>
          {footerCols.map((col) => (
            <div key={col.title}>
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <ul className="mt-3 space-y-2">
                {col.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>© 2026 Raggy, Inc. All rights reserved.</p>
          <p>Made for builders.</p>
        </div>
      </div>
    </footer>
  )
}
