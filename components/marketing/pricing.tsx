import Link from 'next/link'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const integrations = [
  'OpenAI',
  'Anthropic',
  'Gemini',
  'Groq',
  'Together AI',
  'OpenRouter',
  'React',
  'JavaScript',
]

export function Integrations() {
  return (
    <section id="integrations" className="border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Works with the tools you already use
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground">
          Connect hosted models or bring your own provider. Embed with a snippet or the React SDK.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {integrations.map((name) => (
            <span
              key={name}
              className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-muted-foreground"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: '/mo',
    desc: 'For side projects and evaluation.',
    features: ['1 chatbot', '1,000 messages / mo', '50 MB knowledge', 'Community support'],
    cta: 'Start free',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/mo',
    desc: 'For growing products and teams.',
    features: [
      '10 chatbots',
      '50,000 messages / mo',
      '5 GB knowledge',
      'Bring your own LLM',
      'Analytics & lead capture',
      'Remove Raggy branding',
    ],
    cta: 'Start 14-day trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For scale, security, and compliance.',
    features: [
      'Unlimited chatbots',
      'Volume pricing',
      'SSO & audit logs',
      'Custom data retention',
      'Dedicated support',
    ],
    cta: 'Contact sales',
    highlight: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="border-b border-border py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground">
            Start free. Upgrade when you’re ready. Cancel anytime.
          </p>
        </div>
        <div className="mt-12 grid items-start gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <Card
              key={plan.name}
              className={
                plan.highlight
                  ? 'relative border-primary p-6 shadow-md ring-1 ring-primary'
                  : 'p-6'
              }
            >
              {plan.highlight && (
                <Badge className="absolute -top-3 left-6">Most popular</Badge>
              )}
              <h3 className="font-semibold">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
                <span className="text-sm text-muted-foreground">{plan.period}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{plan.desc}</p>
              <Button
                className="mt-5 w-full"
                variant={plan.highlight ? 'default' : 'outline'}
                nativeButton={false}
                render={<Link href="/signup" />}
              >
                {plan.cta}
              </Button>
              <ul className="mt-6 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
