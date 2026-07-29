"use client"

import { useState, useEffect } from "react"
import { MessageSquare, Users, CheckCircle, BookOpen, Clock, Zap, Coins, TrendingUp } from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { StatCard } from "@/components/dashboard/stat-card"
import { BarChart } from "@/components/dashboard/bar-chart"
import { LineChart } from "@/components/dashboard/line-chart"
import { DonutChart } from "@/components/dashboard/donut-chart"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select } from "@/components/ui/select"
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("30d")
  const [conversationTrend, setConversationTrend] = useState<{ label: string; value: number }[]>([])
  const [tokenUsageTrend, setTokenUsageTrend] = useState<{ label: string; value: number }[]>([])
  const [dailyCostTrend, setDailyCostTrend] = useState<{ label: string; value: number }[]>([])
  const [modelUsageData, setModelUsageData] = useState<{ label: string; value: number }[]>([])
  const [knowledgeUsageData, setKnowledgeUsageData] = useState<{ label: string; value: number }[]>([])
  const [topDocuments, setTopDocuments] = useState<{ name: string; citations: number; conversations: number }[]>([])
  const [unansweredQuestions, setUnansweredQuestions] = useState<{ question: string; count: number; botId: string }[]>([])

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((data) => {
        setConversationTrend(data.conversationTrend ?? [])
        setTokenUsageTrend(data.tokenUsageTrend ?? [])
        setDailyCostTrend(data.dailyCostTrend ?? [])
        setModelUsageData(data.modelUsageData ?? [])
        setKnowledgeUsageData(data.knowledgeUsageData ?? [])
        setTopDocuments(data.topDocuments ?? [])
        setUnansweredQuestions(data.unansweredQuestions ?? [])
      })
  }, [])

  const avgCost = dailyCostTrend.length > 0
    ? Math.round(dailyCostTrend.reduce((s, d) => s + d.value, 0) / dailyCostTrend.length)
    : 0

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="Track the performance and usage of your chatbots."
        action={
          <Select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="today">Today</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All time</option>
          </Select>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total conversations" value="18,204" change={12.5} icon={MessageSquare} />
        <StatCard label="Unique users" value="12,480" change={8.3} icon={Users} />
        <StatCard label="Resolution rate" value="84.2%" change={2.1} icon={CheckCircle} />
        <StatCard label="Avg. response time" value="1.2s" change={-4.3} invertChange icon={Clock} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Citation usage" value="67.8%" change={5.2} icon={BookOpen} />
        <StatCard label="Total tokens" value="2.84M" change={15.7} icon={Zap} />
        <StatCard label="Estimated cost" value="$426" change={9.3} icon={Coins} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Conversation trend</CardTitle>
              <CardDescription>Daily conversations across all chatbots</CardDescription>
            </div>
            <div className="flex items-center gap-1 text-sm font-medium text-chart-3">
              <TrendingUp className="size-4" />
              +12.5%
            </div>
          </CardHeader>
          <CardContent>
            <LineChart data={conversationTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Model usage</CardTitle>
            <CardDescription>Conversations by model</CardDescription>
          </CardHeader>
          <CardContent>
            <DonutChart data={modelUsageData} size={160} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Token usage</CardTitle>
            <CardDescription>Daily token consumption</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChart data={tokenUsageTrend} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Daily cost</CardTitle>
              <CardDescription>Estimated daily spend</CardDescription>
            </div>
            <span className="text-sm font-medium text-muted-foreground">Avg. ${avgCost}/day</span>
          </CardHeader>
          <CardContent>
            <LineChart data={dailyCostTrend} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top documents by citation</CardTitle>
          <CardDescription>Most referenced knowledge base documents</CardDescription>
        </CardHeader>
        <CardContent>
          <BarChart data={knowledgeUsageData} height={220} />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top documents</CardTitle>
            <CardDescription>Documents driving the most value</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead className="text-right">Citations</TableHead>
                  <TableHead className="text-right">Conversations</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topDocuments.map((doc) => (
                  <TableRow key={doc.name}>
                    <TableCell className="font-medium">{doc.name}</TableCell>
                    <TableCell className="text-right">{doc.citations.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{doc.conversations.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unanswered questions</CardTitle>
            <CardDescription>Questions users asked without a confident answer</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Question</TableHead>
                  <TableHead className="text-right">Count</TableHead>
                  <TableHead className="text-right">Chatbot</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unansweredQuestions.map((q) => (
                  <TableRow key={q.question}>
                    <TableCell className="font-medium">
                      <span className="block max-w-[280px] truncate" title={q.question}>
                        {q.question}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{q.count}</TableCell>
                    <TableCell className="text-right text-muted-foreground">{q.botId}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
