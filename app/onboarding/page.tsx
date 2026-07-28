'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Check,
  Building2,
  Bot,
  Upload,
  Cpu,
  MessageSquare,
  Rocket,
  ArrowRight,
  ArrowLeft,
  FileText,
} from 'lucide-react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { cn } from '@/lib/utils'

const steps = [
  { icon: Building2, title: 'Workspace', desc: 'Name your workspace' },
  { icon: Bot, title: 'Chatbot', desc: 'Create your first bot' },
  { icon: Upload, title: 'Knowledge', desc: 'Upload documents' },
  { icon: Cpu, title: 'Model', desc: 'Choose an LLM' },
  { icon: MessageSquare, title: 'Test', desc: 'Try it out' },
  { icon: Rocket, title: 'Publish', desc: 'Go live' },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const isLast = step === steps.length - 1

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-6">
        <Link href="/" aria-label="Raggy home">
          <Logo />
        </Link>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
          Skip for now
        </Link>
      </header>

      <div className="mx-auto grid w-full max-w-4xl flex-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr]">
        <ol className="hidden flex-col gap-1 lg:flex">
          {steps.map((s, i) => {
            const done = i < step
            const active = i === step
            return (
              <li
                key={s.title}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5',
                  active && 'bg-accent',
                )}
              >
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full border text-sm',
                    done && 'border-primary bg-primary text-primary-foreground',
                    active && 'border-primary text-primary',
                    !done && !active && 'border-border text-muted-foreground',
                  )}
                >
                  {done ? <Check className="size-4" /> : <s.icon className="size-4" />}
                </span>
                <div>
                  <p className={cn('text-sm font-medium', active && 'text-accent-foreground')}>
                    {s.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="flex flex-col">
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground lg:hidden">
            Step {step + 1} of {steps.length}
          </div>
          <div className="flex-1 rounded-xl border border-border bg-card p-6 sm:p-8">
            <StepContent step={step} />
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              data-icon="inline-start"
            >
              <ArrowLeft />
              Back
            </Button>
            <Button
              onClick={() => (isLast ? router.push('/dashboard') : setStep((s) => s + 1))}
              data-icon="inline-end"
            >
              {isLast ? 'Go to dashboard' : 'Continue'}
              <ArrowRight />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StepContent({ step }: { step: number }) {
  switch (step) {
    case 0:
      return (
        <Field
          title="Create your workspace"
          desc="Workspaces keep your chatbots, team, and billing organized."
        >
          <div className="grid gap-2">
            <Label htmlFor="ws">Workspace name</Label>
            <Input id="ws" defaultValue="Acme Inc." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="url">Workspace URL</Label>
            <div className="flex items-center rounded-lg border border-input">
              <span className="px-3 text-sm text-muted-foreground">raggy.ai/</span>
              <input
                id="url"
                defaultValue="acme"
                className="h-9 flex-1 rounded-r-lg bg-transparent px-1 text-sm outline-none"
              />
            </div>
          </div>
        </Field>
      )
    case 1:
      return (
        <Field title="Name your first chatbot" desc="You can create more later from the dashboard.">
          <div className="grid gap-2">
            <Label htmlFor="bot">Chatbot name</Label>
            <Input id="bot" defaultValue="Support Assistant" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="desc">Description</Label>
            <Input id="desc" defaultValue="Answers product questions from our help center." />
          </div>
        </Field>
      )
    case 2:
      return (
        <Field title="Upload your knowledge" desc="Add .txt, .md, or .docx files to train your bot.">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-12 text-center transition-colors hover:border-primary/50">
            <Upload className="size-6 text-muted-foreground" />
            <span className="text-sm font-medium">Drag & drop files or click to browse</span>
            <span className="text-xs text-muted-foreground">Up to 50 MB per file</span>
            <input type="file" className="hidden" multiple />
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
            <FileText className="size-4 text-primary" />
            <span className="flex-1">getting-started.md</span>
            <span className="text-xs text-emerald-600">Ready</span>
          </div>
        </Field>
      )
    case 3:
      return (
        <Field title="Choose your AI model" desc="Use a hosted model or bring your own provider.">
          <div className="grid gap-2">
            <Label htmlFor="model">Model</Label>
            <Select id="model" defaultValue="gpt-4o-mini">
              <option value="gpt-4o-mini">OpenAI · GPT-4o mini</option>
              <option value="claude">Anthropic · Claude 3.5 Sonnet</option>
              <option value="gemini">Google · Gemini 1.5 Pro</option>
              <option value="groq">Groq · Llama 3.1 70B</option>
            </Select>
          </div>
          <p className="text-xs text-muted-foreground">
            Hosted models are billed per token. You can switch anytime.
          </p>
        </Field>
      )
    case 4:
      return (
        <Field title="Test your chatbot" desc="Ask a question to see grounded answers with citations.">
          <div className="space-y-3 rounded-xl bg-muted/40 p-4">
            <div className="flex justify-end">
              <div className="rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-sm text-primary-foreground">
                What plans do you offer?
              </div>
            </div>
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-sm">
              We offer Free, Pro ($49/mo), and Enterprise plans. Would you like a feature comparison?
            </div>
          </div>
        </Field>
      )
    default:
      return (
        <Field title="You’re ready to publish" desc="Embed your chatbot and start collecting conversations.">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-muted/30 p-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Rocket className="size-6" />
            </span>
            <p className="text-sm text-muted-foreground">
              Your assistant is configured. Head to the dashboard to customize the widget and grab
              your embed code.
            </p>
          </div>
        </Field>
      )
  }
}

function Field({
  title,
  desc,
  children,
}: {
  title: string
  desc: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  )
}
