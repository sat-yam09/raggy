"use client"

import { useState } from "react"
import {
  CreditCard,
  Check,
  Download,
  ArrowUpRight,
  AlertCircle,
  Zap,
  FileText,
  Building2,
  Crown,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog"
import { invoices } from "@/lib/data"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    features: [
      "100 messages/mo",
      "1 chatbot",
      "5 documents",
      "Community support",
    ],
    current: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/month",
    features: [
      "Unlimited messages",
      "10 chatbots",
      "Unlimited documents",
      "Priority support",
      "Custom branding",
      "API access",
    ],
    current: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    features: [
      "Everything in Pro",
      "Unlimited chatbots",
      "SSO/SAML",
      "Dedicated support",
      "SLA guarantee",
      "Custom integrations",
      "Audit logs",
    ],
    current: false,
  },
]

const usage = [
  { label: "Messages", used: 31240, total: 50000, unit: "" },
  { label: "Chatbots", used: 4, total: 10, unit: "" },
  { label: "Storage", used: 150.8, total: 1024, unit: "MB", totalUnit: "GB", isStorage: true },
]

export default function BillingPage() {
  const [cancelOpen, setCancelOpen] = useState(false)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Manage your subscription and billing information."
      />

      <Card>
        <CardContent className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold">Pro Plan</h2>
              <Badge variant="success">Active</Badge>
            </div>
            <p className="text-3xl font-semibold">$49<span className="text-lg font-normal text-muted-foreground">/month</span></p>
            <p className="text-sm text-muted-foreground">
              Unlimited messages, 10 chatbots, priority support
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <ArrowUpRight className="size-4" />
              Upgrade Plan
            </Button>
            <Button
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => setCancelOpen(true)}
            >
              Cancel Subscription
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {usage.map((item) => {
          const percent = Math.round((item.used / item.total) * 100)
          return (
            <Card key={item.label}>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
                  <span className="text-sm font-medium">{percent}%</span>
                </div>
                <Progress value={percent} />
                <p className="text-xs text-muted-foreground">
                  {item.isStorage
                    ? `${item.used} MB / ${(item.total / 1024).toFixed(0)} GB`
                    : `${item.used.toLocaleString()} / ${item.total.toLocaleString()}`}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plans</CardTitle>
          <CardDescription>Compare plans and choose the one that fits your needs.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {plans.map((plan) => (
              <Card
                key={plan.name}
                className={cn(
                  "relative",
                  plan.current && "ring-2 ring-primary"
                )}
              >
                {plan.current && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge>Current Plan</Badge>
                  </div>
                )}
                <CardContent className="space-y-4 pt-6">
                  <div>
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="text-2xl font-bold">
                      {plan.price}
                      {plan.period && (
                        <span className="text-sm font-normal text-muted-foreground">
                          {plan.period}
                        </span>
                      )}
                    </p>
                  </div>
                  <Separator />
                  <ul className="space-y-2">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2 text-sm">
                        <Check className="size-4 mt-0.5 shrink-0 text-emerald-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    variant={plan.current ? "outline" : plan.name === "Enterprise" ? "default" : "outline"}
                    className="w-full"
                    disabled={plan.current}
                  >
                    {plan.current ? "Current Plan" : plan.name === "Enterprise" ? "Contact Sales" : "Downgrade"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
          <CardDescription>Your default payment method on file.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
              <CreditCard className="size-6 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Visa ending in 4242</p>
              <p className="text-sm text-muted-foreground">Expires 12/2027</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Billing email</p>
              <p className="text-sm text-muted-foreground">billing@acme.com</p>
            </div>
            <Button variant="outline">Update Payment Method</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Invoices</CardTitle>
            <CardDescription>Download your past invoices.</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            <Download className="size-4" />
            Download All
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Download</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice) => (
                <TableRow key={invoice.id}>
                  <TableCell className="font-medium">{invoice.id}</TableCell>
                  <TableCell>{invoice.date}</TableCell>
                  <TableCell>${invoice.amount.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={invoice.status === "Paid" ? "success" : "secondary"}>
                      {invoice.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon">
                      <Download className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Subscription"
        description="Are you sure you want to cancel your subscription? You will lose access to all Pro features at the end of your billing period."
        confirmLabel="Cancel Subscription"
        destructive
        onConfirm={() => {}}
      />
    </div>
  )
}
