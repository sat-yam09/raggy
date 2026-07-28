"use client"

import { useState } from "react"
import {
  Cpu,
  Key,
  Zap,
  Settings,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { PageHeader } from "@/components/dashboard/page-header"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

const providers = [
  {
    id: "openai",
    name: "OpenAI",
    color: "bg-emerald-600",
    models: ["GPT-4o", "GPT-4o mini", "GPT-4 Turbo"],
  },
  {
    id: "anthropic",
    name: "Anthropic",
    color: "bg-amber-600",
    models: ["Claude 3.5 Sonnet", "Claude 3 Opus", "Claude 3 Haiku"],
  },
  {
    id: "google",
    name: "Google",
    color: "bg-blue-600",
    models: ["Gemini 1.5 Pro", "Gemini 1.5 Flash"],
  },
  {
    id: "groq",
    name: "Groq",
    color: "bg-orange-600",
    models: ["Llama 3.1 70B", "Mixtral 8x7B"],
  },
  {
    id: "together",
    name: "Together AI",
    color: "bg-violet-600",
    models: ["Llama 3.1 405B", "Mistral Large"],
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    color: "bg-cyan-600",
    models: ["GPT-4o", "Claude 3.5 Sonnet", "Llama 3.1 70B", "Mixtral 8x7B"],
  },
]

export default function ModelsPage() {
  const [selectedProvider, setSelectedProvider] = useState("openai")
  const [selectedModel, setSelectedModel] = useState("GPT-4o")

  const [apiKey, setApiKey] = useState("")
  const [showApiKey, setShowApiKey] = useState(false)
  const [endpointUrl, setEndpointUrl] = useState("")
  const [modelName, setModelName] = useState("")

  const [showAdvanced, setShowAdvanced] = useState(false)
  const [temperature, setTemperature] = useState("0.7")
  const [topP, setTopP] = useState("1.0")
  const [maxTokens, setMaxTokens] = useState("2048")
  const [streaming, setStreaming] = useState(true)
  const [responseFormat, setResponseFormat] = useState("text")

  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<"success" | "error" | null>(null)

  const handleTestConnection = () => {
    setTesting(true)
    setTestResult(null)
    setTimeout(() => {
      setTesting(false)
      setTestResult("success")
    }, 1000)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Models"
        description="Configure the AI models that power your chatbots."
      />

      <Tabs defaultValue="hosted">
        <TabsList>
          <TabsTrigger value="hosted">Hosted Providers</TabsTrigger>
          <TabsTrigger value="byo">Bring Your Own</TabsTrigger>
        </TabsList>

        <TabsContent value="hosted" className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {providers.map((provider) => (
              <Card
                key={provider.id}
                className={cn(
                  "cursor-pointer transition-shadow hover:shadow-md",
                  selectedProvider === provider.id && "ring-2 ring-primary"
                )}
                onClick={() => {
                  setSelectedProvider(provider.id)
                  setSelectedModel(provider.models[0])
                }}
              >
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex size-10 items-center justify-center rounded-full text-white text-sm font-bold",
                        provider.color
                      )}
                    >
                      {provider.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold">{provider.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {provider.models.length} models available
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {provider.models.map((model) => (
                      <Badge
                        key={model}
                        variant={
                          selectedProvider === provider.id && selectedModel === model
                            ? "default"
                            : "secondary"
                        }
                      >
                        {selectedProvider === provider.id && selectedModel === model && (
                          <CheckCircle className="size-3" />
                        )}
                        {model}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Selected Model</CardTitle>
              <CardDescription>
                The model currently active for all your chatbots.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Cpu className="size-5 text-muted-foreground" />
                <span className="font-medium">{selectedModel}</span>
                <Badge variant="success">Active</Badge>
                <span className="text-sm text-muted-foreground">
                  by {providers.find((p) => p.id === selectedProvider)?.name}
                </span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="byo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Custom Model Configuration</CardTitle>
              <CardDescription>
                Connect your own AI model endpoint.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="api-key">API Key</Label>
                <div className="relative">
                  <Input
                    id="api-key"
                    type={showApiKey ? "text" : "password"}
                    placeholder="sk-..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showApiKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="endpoint-url">Endpoint URL</Label>
                <Input
                  id="endpoint-url"
                  placeholder="https://api.example.com/v1/chat/completions"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="model-name">Model Name</Label>
                <Input
                  id="model-name"
                  placeholder="my-custom-model"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                />
              </div>

              <Separator />

              <div>
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  <Settings className="size-4" />
                  Advanced Settings
                  {showAdvanced ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )}
                </button>

                {showAdvanced && (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="temperature">Temperature</Label>
                      <Input
                        id="temperature"
                        type="number"
                        min="0"
                        max="2"
                        step="0.1"
                        value={temperature}
                        onChange={(e) => setTemperature(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">0-2, controls randomness</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="top-p">Top P</Label>
                      <Input
                        id="top-p"
                        type="number"
                        min="0"
                        max="1"
                        step="0.05"
                        value={topP}
                        onChange={(e) => setTopP(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">0-1, nucleus sampling</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="max-tokens">Max Tokens</Label>
                      <Input
                        id="max-tokens"
                        type="number"
                        min="1"
                        value={maxTokens}
                        onChange={(e) => setMaxTokens(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="response-format">Response Format</Label>
                      <Select
                        id="response-format"
                        value={responseFormat}
                        onChange={(e) => setResponseFormat(e.target.value)}
                      >
                        <option value="text">Text</option>
                        <option value="json">JSON Mode</option>
                      </Select>
                    </div>

                    <div className="flex items-center gap-3 sm:col-span-2">
                      <Switch
                        checked={streaming}
                        onCheckedChange={setStreaming}
                      />
                      <Label>Enable streaming responses</Label>
                    </div>
                  </div>
                )}
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={testing}
                >
                  {testing ? (
                    <RefreshCw className="size-4 animate-spin" />
                  ) : (
                    <Zap className="size-4" />
                  )}
                  {testing ? "Testing..." : "Test Connection"}
                </Button>
                <Button>Save Configuration</Button>

                {testResult === "success" && (
                  <div className="flex items-center gap-1.5 text-sm text-emerald-600">
                    <CheckCircle className="size-4" />
                    Connection successful
                  </div>
                )}
                {testResult === "error" && (
                  <div className="flex items-center gap-1.5 text-sm text-destructive">
                    <AlertCircle className="size-4" />
                    Connection failed
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
