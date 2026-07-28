import Link from 'next/link'
import { Logo } from '@/components/logo'

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string
  subtitle: string
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col px-4 py-6 sm:px-8">
        <Link href="/" aria-label="Raggy home" className="inline-flex">
          <Logo />
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
            </div>
            {children}
            {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          </div>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-primary lg:block">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, rgba(255,255,255,0.4), transparent 40%), radial-gradient(circle at 80% 60%, rgba(255,255,255,0.25), transparent 45%)',
          }}
          aria-hidden="true"
        />
        <div className="relative flex h-full flex-col justify-between p-10 text-primary-foreground">
          <div />
          <blockquote className="max-w-md">
            <p className="text-2xl font-medium leading-snug text-balance">
              “We launched a support bot trained on our docs in an afternoon. Deflection is up 40%
              and answers actually cite sources.”
            </p>
            <footer className="mt-5 text-sm text-primary-foreground/80">
              Maria Chen · Head of Support, Acme
            </footer>
          </blockquote>
          <div className="flex items-center gap-6 text-sm text-primary-foreground/80">
            <span>Trusted by 4,000+ teams</span>
            <span>·</span>
            <span>SOC 2 Type II</span>
          </div>
        </div>
      </div>
    </div>
  )
}
