'use client'

import { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import {
  FiLoader,
  FiX,
  FiRefreshCw,
  FiCheck,
  FiSend,
  FiChevronDown,
  FiChevronUp,
  FiAlertCircle,
  FiCopy,
  FiPlus,
  FiSearch,
  FiExternalLink,
  FiFileText,
  FiEdit,
  FiGrid,
  FiClock,
  FiImage,
  FiAlignLeft,
} from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Theme colors
const THEME_VARS = {
  '--background': '30 40% 98%',
  '--foreground': '20 40% 10%',
  '--card': '30 40% 96%',
  '--card-foreground': '20 40% 10%',
  '--popover': '30 40% 94%',
  '--popover-foreground': '20 40% 10%',
  '--primary': '24 95% 53%',
  '--primary-foreground': '30 40% 98%',
  '--secondary': '30 35% 92%',
  '--secondary-foreground': '20 40% 15%',
  '--accent': '12 80% 50%',
  '--accent-foreground': '30 40% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 98%',
  '--muted': '30 30% 90%',
  '--muted-foreground': '20 25% 45%',
  '--border': '30 35% 88%',
  '--input': '30 30% 80%',
  '--ring': '24 95% 53%',
  '--radius': '0.875rem',
} as React.CSSProperties

// Agent IDs
const CONTENT_WRITER_AGENT_ID = '698b840e26bf0b7cb0c78ff0'
const SEO_ANALYST_AGENT_ID = '698b841dc3d060e7fc69d0b3'
const GRAPHICS_GENERATOR_AGENT_ID = '698b842926bf0b7cb0c78ff4'
const MARKETING_COORDINATOR_AGENT_ID = '698b843cc842cd45cda56f63'

// Types
interface ProjectBrief {
  topic: string
  contentType: string
  audience: string
  tone: string
}

interface ContentData {
  title?: string
  content_type?: string
  body?: string
  key_points?: string
  call_to_action?: string
  hashtags?: string
  word_count?: number
  tone?: string
}

interface SEOData {
  seo_score?: number
  primary_keywords?: string
  secondary_keywords?: string
  long_tail_keywords?: string
  meta_title?: string
  meta_description?: string
  recommendations?: string
  content_structure_notes?: string
  linking_opportunities?: string
  action_items?: string
}

interface GraphicsData {
  response?: string
  images: Array<{ name: string; url: string }>
  design_elements?: string[]
}

interface ManagerData {
  content_summary?: string
  seo_summary?: string
  graphics_summary?: string
  package_status?: string
  quality_notes?: string
  recommendations?: string
}

interface ProjectResult {
  brief: ProjectBrief
  managerData?: ManagerData
  contentData?: ContentData
  seoData?: SEOData
  graphicsData?: GraphicsData
  timestamp: string
  id: string
  name: string
}

interface ActivityStep {
  label: string
  status: 'pending' | 'active' | 'done' | 'error'
  agentName?: string
}

// Sample data
const SAMPLE_CONTENT: ContentData = {
  title: 'How AI-Powered Marketing Automation Unlocks Growth for Small Businesses',
  content_type: 'blog_post',
  body: 'How AI-Powered Marketing Automation Unlocks Growth for Small Businesses\n\nIn the ever-evolving landscape of small business, every advantage counts. For entrepreneurs and small business owners, staying competitive requires both innovation and efficiency -- especially when trying to do more with less. AI-powered marketing automation is rapidly emerging as a game-changer, enabling small businesses to streamline workflows, drive highly targeted campaigns, and ultimately, supercharge growth.\n\nWhat Is AI-Powered Marketing Automation?\n\nAt its core, marketing automation uses technology to simplify and optimize marketing tasks -- think email campaigns, social media posting, or lead nurturing. When powered by artificial intelligence (AI), automation takes a quantum leap forward.\n\nWhy It Matters for Small Businesses\n\n1. Save Time and Resources\nSmall business owners often juggle multiple roles. AI-powered marketing automation frees up resources by handling time-consuming tasks.\n\n2. Deliver Personalized Experiences\nCustomers expect relevant communication. AI analyzes customer data to create personalized message flows.\n\n3. Improve Lead Generation and Nurturing\nWith AI, you can identify your most promising leads based on behavioral signals.\n\n4. Drive Data-Driven Decisions\nAI-powered platforms analyze large datasets quickly, surfacing actionable insights.',
  key_points: '- AI-powered marketing automation saves time and resources\n- Personalization drives engagement and conversions\n- AI improves lead generation and nurturing\n- Data-driven insights help optimize marketing efforts\n- Automation increases consistency and reduces errors\n- Scalable solutions enable small businesses to compete with larger companies',
  call_to_action: 'Start your journey with AI-powered marketing automation today. Explore platforms built for small businesses and see the difference streamlined marketing can make.',
  hashtags: '#AIMarketing #SmallBusinessGrowth #MarketingAutomation #AIforBusiness',
  word_count: 713,
  tone: 'Professional',
}

const SAMPLE_SEO: SEOData = {
  seo_score: 85,
  primary_keywords: 'AI marketing automation, marketing automation for small business',
  secondary_keywords: 'AI-powered marketing, small business marketing, automated marketing, marketing automation tools',
  long_tail_keywords: 'how to automate marketing with AI, best AI marketing automation for small business, AI marketing automation examples',
  meta_title: 'AI Marketing Automation: Boost Small Business Growth',
  meta_description: 'Discover how AI marketing automation can revolutionize your small business. Learn about the benefits, tools, and strategies to automate your marketing efforts and achieve significant growth.',
  recommendations: 'Incorporate primary and secondary keywords naturally throughout the content, especially in headings and subheadings. Ensure the content is well-structured with clear H1, H2, and H3 tags. Optimize image alt text with relevant keywords. Improve readability by using short paragraphs and bullet points.',
  content_structure_notes: 'Use H1 for the main title, H2 for key sections (e.g., Benefits, Tools, Strategies), and H3 for subsections. Ensure each heading includes relevant keywords.',
  linking_opportunities: 'Link internally to other blog posts on marketing strategies, lead generation, and customer relationship management. Link externally to reputable sources like HubSpot, Marketo, or specific AI tool providers.',
  action_items: '1. Conduct thorough keyword research using tools like SEMrush or Ahrefs.\n2. Optimize content with primary and secondary keywords.\n3. Structure the blog post with clear headings and subheadings.\n4. Add internal and external links.\n5. Optimize images with alt text.\n6. Promote the blog post on social media and relevant platforms.',
}

const SAMPLE_GRAPHICS: GraphicsData = {
  response: 'Professional blog header image created with modern, clean design and tech-inspired visuals.',
  images: [
    { name: 'Blog Header Image', url: 'https://url-shortner.studio.lyzr.ai/1f40006c' },
    { name: 'Social Media Banner', url: 'https://url-shortner.studio.lyzr.ai/84fefcf5' },
  ],
  design_elements: [
    'Futuristic background with blue and purple gradients',
    'Subtle circuit board and neural network patterns',
    'Abstract AI graphic (stylized brain/network nodes)',
    'Bold readable text overlay',
    'Minimalistic professional composition',
  ],
}

// Helper: render markdown text
function MarkdownRenderer({ text }: { text: string }) {
  if (!text) return null
  const lines = text.split('\n')
  return (
    <div className="space-y-2">
      {lines.map((line, i) => {
        const trimmed = line.trim()
        if (!trimmed) return <div key={i} className="h-2" />
        if (trimmed.startsWith('# ')) return <h1 key={i} className="text-2xl font-semibold text-foreground mt-4 mb-2">{trimmed.slice(2)}</h1>
        if (trimmed.startsWith('## ')) return <h2 key={i} className="text-xl font-semibold text-foreground mt-3 mb-1">{trimmed.slice(3)}</h2>
        if (trimmed.startsWith('### ')) return <h3 key={i} className="text-lg font-medium text-foreground mt-2 mb-1">{trimmed.slice(4)}</h3>
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 ml-4">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
              <span className="text-foreground/80">{renderInline(trimmed.slice(2))}</span>
            </div>
          )
        }
        if (/^\d+\.\s/.test(trimmed)) {
          const match = trimmed.match(/^(\d+)\.\s(.*)/)
          return (
            <div key={i} className="flex items-start gap-2 ml-4">
              <span className="text-primary font-semibold flex-shrink-0">{match?.[1]}.</span>
              <span className="text-foreground/80">{renderInline(match?.[2] ?? '')}</span>
            </div>
          )
        }
        return <p key={i} className="text-foreground/80 leading-relaxed">{renderInline(trimmed)}</p>
      })}
    </div>
  )
}

function renderInline(text: string): React.ReactNode {
  if (!text) return text
  const parts: React.ReactNode[] = []
  let remaining = text
  let key = 0
  const boldRegex = /\*\*(.+?)\*\*/
  while (remaining) {
    const match = boldRegex.exec(remaining)
    if (match && match.index !== undefined) {
      if (match.index > 0) {
        parts.push(<span key={key++}>{remaining.slice(0, match.index)}</span>)
      }
      parts.push(<strong key={key++} className="font-semibold text-foreground">{match[1]}</strong>)
      remaining = remaining.slice(match.index + match[0].length)
    } else {
      parts.push(<span key={key++}>{remaining}</span>)
      break
    }
  }
  return <>{parts}</>
}

// SEO Score Circle
function SEOScoreCircle({ score }: { score: number }) {
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const getColor = (s: number) => {
    if (s <= 40) return 'hsl(0 84% 60%)'
    if (s <= 70) return 'hsl(35 85% 55%)'
    return 'hsl(142 70% 45%)'
  }
  const getLabel = (s: number) => {
    if (s <= 40) return 'Needs Work'
    if (s <= 70) return 'Good'
    return 'Excellent'
  }
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius} fill="none"
          stroke={getColor(score)} strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          className="transition-all duration-1000"
        />
        <text x="50" y="46" textAnchor="middle" className="text-2xl font-bold fill-foreground" style={{ fontSize: '22px', fontWeight: 700 }}>{score}</text>
        <text x="50" y="62" textAnchor="middle" className="fill-muted-foreground" style={{ fontSize: '10px' }}>/100</text>
      </svg>
      <Badge variant="secondary" className="text-xs">{getLabel(score)}</Badge>
    </div>
  )
}

// Activity Panel for Manager operations
function ActivityPanel({ steps, isVisible }: { steps: ActivityStep[]; isVisible: boolean }) {
  if (!isVisible) return null
  return (
    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <FiLoader className="h-4 w-4 animate-spin text-primary" />
          Generating Marketing Package
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-3 text-sm">
              {step.status === 'pending' && <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 flex-shrink-0" />}
              {step.status === 'active' && <FiLoader className="h-4 w-4 animate-spin text-primary flex-shrink-0" />}
              {step.status === 'done' && <FiCheck className="h-4 w-4 text-green-500 flex-shrink-0" />}
              {step.status === 'error' && <FiAlertCircle className="h-4 w-4 text-destructive flex-shrink-0" />}
              <span className={step.status === 'active' ? 'text-foreground font-medium' : step.status === 'done' ? 'text-muted-foreground' : 'text-muted-foreground/60'}>
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

// Project Card for history/dashboard
function ProjectCard({ project, onClick }: { project: ProjectResult; onClick: () => void }) {
  return (
    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-[1.01] hover:border-primary/30" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-medium text-foreground text-sm line-clamp-1">{project?.name ?? 'Untitled Project'}</h3>
          <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">{project?.brief?.contentType ?? 'Content'}</Badge>
        </div>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{project?.brief?.topic ?? ''}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <FiFileText className="h-3 w-3" />
            <span>{project?.brief?.audience ?? 'General'}</span>
          </div>
          <span className="text-xs text-muted-foreground">{formatTimestamp(project?.timestamp)}</span>
        </div>
      </CardContent>
    </Card>
  )
}

function formatTimestamp(ts?: string): string {
  if (!ts) return ''
  try {
    const d = new Date(ts)
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return ''
  }
}

// Extract images from markdown links in graphics_summary
function extractImagesFromMarkdown(text?: string): Array<{ name: string; url: string }> {
  if (!text) return []
  const imageRegex = /\[([^\]]*)\]\((https?:\/\/[^)]+)\)/g
  const images: Array<{ name: string; url: string }> = []
  let match
  while ((match = imageRegex.exec(text)) !== null) {
    images.push({ name: match[1], url: match[2] })
  }
  return images
}

// Main App
export default function Home() {
  // Navigation state
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'workspace' | 'history'>('dashboard')
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // Project form state
  const [brief, setBrief] = useState<ProjectBrief>({
    topic: '',
    contentType: 'Blog Post',
    audience: '',
    tone: 'Professional',
  })

  // Results state
  const [managerData, setManagerData] = useState<ManagerData | null>(null)
  const [contentData, setContentData] = useState<ContentData | null>(null)
  const [seoData, setSeoData] = useState<SEOData | null>(null)
  const [graphicsData, setGraphicsData] = useState<GraphicsData | null>(null)
  const [activeResultTab, setActiveResultTab] = useState('content')

  // Loading and error states
  const [isGenerating, setIsGenerating] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [copyStatus, setCopyStatus] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Activity stream
  const [activitySteps, setActivitySteps] = useState<ActivityStep[]>([])
  const [showActivity, setShowActivity] = useState(false)

  // Project history
  const [projects, setProjects] = useState<ProjectResult[]>([])
  const [selectedProject, setSelectedProject] = useState<ProjectResult | null>(null)
  const [historySearch, setHistorySearch] = useState('')

  // Sidebar collapse
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('marketing_hub_projects')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setProjects(parsed)
        }
      }
    } catch {
      // ignore
    }
  }, [])

  // Save projects to localStorage
  const saveProjects = useCallback((updatedProjects: ProjectResult[]) => {
    setProjects(updatedProjects)
    try {
      localStorage.setItem('marketing_hub_projects', JSON.stringify(updatedProjects))
    } catch {
      // ignore
    }
  }, [])

  // Sample data toggle
  useEffect(() => {
    if (sampleDataOn) {
      setBrief({
        topic: 'The benefits of AI-powered marketing automation for small businesses',
        contentType: 'Blog Post',
        audience: 'Small business owners and entrepreneurs',
        tone: 'Professional',
      })
      setContentData(SAMPLE_CONTENT)
      setSeoData(SAMPLE_SEO)
      setGraphicsData(SAMPLE_GRAPHICS)
      setManagerData({
        content_summary: 'A 713-word professional blog post covering the transformative benefits of AI-powered marketing automation for small businesses.',
        seo_summary: 'SEO score: 85. Primary keywords: AI marketing automation, marketing automation for small business. Content structure and optimization recommendations provided.',
        graphics_summary: 'Professional blog header image created. [Blog Header Image](https://url-shortner.studio.lyzr.ai/1f40006c), [Social Banner](https://url-shortner.studio.lyzr.ai/84fefcf5)',
        package_status: 'All components present, aligned, and cohesive. Ready for publication.',
        quality_notes: 'Content matches professional tone. Visuals are modern and thematically aligned.',
        recommendations: 'Implement SEO suggestions: optimize header tags, incorporate keywords more naturally.',
      })
      setCurrentScreen('workspace')
    } else {
      setContentData(null)
      setSeoData(null)
      setGraphicsData(null)
      setManagerData(null)
      setBrief({ topic: '', contentType: 'Blog Post', audience: '', tone: 'Professional' })
    }
  }, [sampleDataOn])

  // Simulate activity steps
  const simulateActivity = useCallback(() => {
    const steps: ActivityStep[] = [
      { label: 'Analyzing marketing brief...', status: 'active', agentName: 'Marketing Coordinator' },
      { label: 'Content Writer: Drafting content...', status: 'pending', agentName: 'Content Writer' },
      { label: 'SEO Analyst: Analyzing keywords...', status: 'pending', agentName: 'SEO Analyst' },
      { label: 'Graphics Generator: Creating visuals...', status: 'pending', agentName: 'Graphics Generator' },
      { label: 'Aggregating results...', status: 'pending', agentName: 'Marketing Coordinator' },
    ]
    setActivitySteps(steps)
    setShowActivity(true)

    const timers: NodeJS.Timeout[] = []
    timers.push(setTimeout(() => {
      setActivitySteps(prev => prev.map((s, i) => i === 0 ? { ...s, status: 'done' as const } : i === 1 ? { ...s, status: 'active' as const } : s))
    }, 2000))
    timers.push(setTimeout(() => {
      setActivitySteps(prev => prev.map((s, i) => i === 1 ? { ...s, status: 'done' as const } : i === 2 ? { ...s, status: 'active' as const } : s))
    }, 5000))
    timers.push(setTimeout(() => {
      setActivitySteps(prev => prev.map((s, i) => i === 2 ? { ...s, status: 'done' as const } : i === 3 ? { ...s, status: 'active' as const } : s))
    }, 8000))
    timers.push(setTimeout(() => {
      setActivitySteps(prev => prev.map((s, i) => i === 3 ? { ...s, status: 'done' as const } : i === 4 ? { ...s, status: 'active' as const } : s))
    }, 11000))

    return timers
  }, [])

  // Generate marketing package
  const handleGenerate = useCallback(async () => {
    if (!brief.topic.trim()) {
      setError('Please enter a topic for your marketing project.')
      return
    }
    setError(null)
    setSuccessMsg(null)
    setIsGenerating(true)
    setContentData(null)
    setSeoData(null)
    setGraphicsData(null)
    setManagerData(null)
    setActiveResultTab('content')
    setCurrentScreen('workspace')

    const timers = simulateActivity()
    setActiveAgentId(MARKETING_COORDINATOR_AGENT_ID)

    const message = `Create a complete marketing package for the following:
Topic: ${brief.topic}
Content Type: ${brief.contentType}
Target Audience: ${brief.audience || 'General audience'}
Tone: ${brief.tone}

Please coordinate with all sub-agents to produce:
1. Written content (${brief.contentType.toLowerCase()})
2. SEO analysis and optimization recommendations
3. Marketing graphics and visuals`

    try {
      const apiResult = await callAIAgent(message, MARKETING_COORDINATOR_AGENT_ID)
      timers.forEach(t => clearTimeout(t))

      if (apiResult?.success && apiResult?.response) {
        const response = apiResult.response
        const resultData = response?.result
        const data = resultData?.data || resultData

        const mData: ManagerData = {
          content_summary: data?.content_summary ?? '',
          seo_summary: data?.seo_summary ?? '',
          graphics_summary: data?.graphics_summary ?? '',
          package_status: data?.package_status ?? '',
          quality_notes: data?.quality_notes ?? '',
          recommendations: data?.recommendations ?? '',
        }
        setManagerData(mData)

        // Extract images from graphics_summary
        const extractedImages = extractImagesFromMarkdown(mData.graphics_summary)
        if (extractedImages.length > 0) {
          setGraphicsData({
            response: mData.graphics_summary ?? '',
            images: extractedImages,
          })
        }

        // Try parsing the raw response for more structured data
        if (apiResult?.raw_response) {
          try {
            const rawParsed = typeof apiResult.raw_response === 'string' ? JSON.parse(apiResult.raw_response) : apiResult.raw_response
            if (rawParsed?.result?.data) {
              const rd = rawParsed.result.data
              if (rd.content_summary) setManagerData(prev => ({ ...prev, content_summary: rd.content_summary }))
            }
          } catch {
            // ignore parse error
          }
        }

        setActivitySteps(prev => prev.map(s => ({ ...s, status: 'done' as const })))

        // Save project
        const newProject: ProjectResult = {
          id: `proj_${Date.now()}`,
          name: brief.topic.length > 60 ? brief.topic.slice(0, 60) + '...' : brief.topic,
          brief: { ...brief },
          managerData: mData,
          graphicsData: extractedImages.length > 0 ? { response: mData.graphics_summary ?? '', images: extractedImages } : undefined,
          timestamp: new Date().toISOString(),
        }
        saveProjects([newProject, ...projects])

        setSuccessMsg('Marketing package generated successfully!')
        setTimeout(() => setSuccessMsg(null), 5000)
      } else {
        setError(apiResult?.error ?? 'Failed to generate marketing package. Please try again.')
        setActivitySteps(prev => prev.map((s, i) => i === prev.length - 1 ? { ...s, status: 'error' as const } : s))
      }
    } catch (err) {
      timers.forEach(t => clearTimeout(t))
      setError('An unexpected error occurred. Please try again.')
      setActivitySteps(prev => prev.map(s => s.status === 'active' ? { ...s, status: 'error' as const } : s))
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
      setTimeout(() => setShowActivity(false), 3000)
    }
  }, [brief, simulateActivity, projects, saveProjects])

  // Regenerate content
  const handleRegenerateContent = useCallback(async () => {
    setIsRegenerating('content')
    setError(null)
    setActiveAgentId(CONTENT_WRITER_AGENT_ID)

    const message = `Write a compelling ${brief.contentType.toLowerCase()} about ${brief.topic}. Target audience: ${brief.audience || 'General audience'}. Tone: ${brief.tone}. Content type: ${brief.contentType}.`

    try {
      const apiResult = await callAIAgent(message, CONTENT_WRITER_AGENT_ID)
      if (apiResult?.success && apiResult?.response) {
        const resultData = apiResult.response?.result
        const data = resultData?.data || resultData
        setContentData({
          title: data?.title ?? '',
          content_type: data?.content_type ?? brief.contentType,
          body: data?.body ?? '',
          key_points: data?.key_points ?? '',
          call_to_action: data?.call_to_action ?? '',
          hashtags: data?.hashtags ?? '',
          word_count: data?.word_count ?? 0,
          tone: data?.tone ?? brief.tone,
        })
        setSuccessMsg('Content regenerated successfully!')
        setTimeout(() => setSuccessMsg(null), 4000)
      } else {
        setError('Failed to regenerate content.')
      }
    } catch {
      setError('Error regenerating content.')
    } finally {
      setIsRegenerating(null)
      setActiveAgentId(null)
    }
  }, [brief])

  // Regenerate SEO
  const handleRegenerateSEO = useCallback(async () => {
    setIsRegenerating('seo')
    setError(null)
    setActiveAgentId(SEO_ANALYST_AGENT_ID)

    const message = `Analyze SEO opportunities for a ${brief.contentType.toLowerCase()} about ${brief.topic}. Provide keyword suggestions, meta tags, and an SEO score.`

    try {
      const apiResult = await callAIAgent(message, SEO_ANALYST_AGENT_ID)
      if (apiResult?.success && apiResult?.response) {
        const resultData = apiResult.response?.result
        const data = resultData?.data || resultData
        setSeoData({
          seo_score: data?.seo_score ?? 0,
          primary_keywords: data?.primary_keywords ?? '',
          secondary_keywords: data?.secondary_keywords ?? '',
          long_tail_keywords: data?.long_tail_keywords ?? '',
          meta_title: data?.meta_title ?? '',
          meta_description: data?.meta_description ?? '',
          recommendations: data?.recommendations ?? '',
          content_structure_notes: data?.content_structure_notes ?? '',
          linking_opportunities: data?.linking_opportunities ?? '',
          action_items: data?.action_items ?? '',
        })
        setSuccessMsg('SEO analysis regenerated successfully!')
        setTimeout(() => setSuccessMsg(null), 4000)
      } else {
        setError('Failed to regenerate SEO analysis.')
      }
    } catch {
      setError('Error regenerating SEO analysis.')
    } finally {
      setIsRegenerating(null)
      setActiveAgentId(null)
    }
  }, [brief])

  // Regenerate Graphics
  const handleRegenerateGraphics = useCallback(async () => {
    setIsRegenerating('graphics')
    setError(null)
    setActiveAgentId(GRAPHICS_GENERATOR_AGENT_ID)

    const message = `Create a professional ${brief.contentType.toLowerCase()} image for an article about ${brief.topic}. Use modern, clean design with relevant visuals.`

    try {
      const apiResult = await callAIAgent(message, GRAPHICS_GENERATOR_AGENT_ID)
      if (apiResult?.success && apiResult?.response) {
        const resp = apiResult.response
        // Image agent returns different format
        const moduleOutputs = resp?.result?.module_outputs || (resp as any)?.module_outputs
        const imageUrl = moduleOutputs?.image_url ?? ''
        const description = moduleOutputs?.description ?? ''
        const designElements = Array.isArray(moduleOutputs?.design_elements) ? moduleOutputs.design_elements : []
        const responseText = resp?.result?.response ?? resp?.message ?? ''

        // Also check for images in text response
        const textImages = extractImagesFromMarkdown(responseText)
        const allImages: Array<{ name: string; url: string }> = []
        if (imageUrl) {
          allImages.push({ name: description || 'Generated Image', url: imageUrl })
        }
        textImages.forEach(img => {
          if (!allImages.some(existing => existing.url === img.url)) {
            allImages.push(img)
          }
        })

        setGraphicsData({
          response: responseText,
          images: allImages,
          design_elements: designElements,
        })
        setSuccessMsg('Graphics regenerated successfully!')
        setTimeout(() => setSuccessMsg(null), 4000)
      } else {
        setError('Failed to regenerate graphics.')
      }
    } catch {
      setError('Error regenerating graphics.')
    } finally {
      setIsRegenerating(null)
      setActiveAgentId(null)
    }
  }, [brief])

  // Copy to clipboard
  const handleCopy = useCallback(async (text: string) => {
    const ok = await copyToClipboard(text)
    if (ok) {
      setCopyStatus('Copied!')
      setTimeout(() => setCopyStatus(null), 2000)
    }
  }, [])

  // Load project from history
  const loadProject = useCallback((project: ProjectResult) => {
    setSelectedProject(project)
    setBrief(project.brief)
    setManagerData(project.managerData ?? null)
    setContentData(project.contentData ?? null)
    setSeoData(project.seoData ?? null)
    setGraphicsData(project.graphicsData ?? null)
    setCurrentScreen('workspace')
  }, [])

  // Delete project
  const deleteProject = useCallback((id: string) => {
    const updated = projects.filter(p => p.id !== id)
    saveProjects(updated)
  }, [projects, saveProjects])

  // New project
  const handleNewProject = useCallback(() => {
    setBrief({ topic: '', contentType: 'Blog Post', audience: '', tone: 'Professional' })
    setManagerData(null)
    setContentData(null)
    setSeoData(null)
    setGraphicsData(null)
    setSelectedProject(null)
    setError(null)
    setSuccessMsg(null)
    setCurrentScreen('workspace')
  }, [])

  // Filter projects
  const filteredProjects = projects.filter(p => {
    if (!historySearch.trim()) return true
    const q = historySearch.toLowerCase()
    return (p?.name ?? '').toLowerCase().includes(q) ||
      (p?.brief?.topic ?? '').toLowerCase().includes(q) ||
      (p?.brief?.contentType ?? '').toLowerCase().includes(q)
  })

  const hasResults = !!(managerData || contentData || seoData || graphicsData)

  // Agent info
  const agents = [
    { id: MARKETING_COORDINATOR_AGENT_ID, name: 'Marketing Coordinator', purpose: 'Orchestrates all agents, assembles final package' },
    { id: CONTENT_WRITER_AGENT_ID, name: 'Content Writer', purpose: 'Creates written content (blogs, social, emails)' },
    { id: SEO_ANALYST_AGENT_ID, name: 'SEO Analyst', purpose: 'Keyword research, meta tags, SEO scoring' },
    { id: GRAPHICS_GENERATOR_AGENT_ID, name: 'Graphics Generator', purpose: 'Creates marketing visuals and images' },
  ]

  return (
    <div style={{ ...THEME_VARS }} className="min-h-screen bg-background text-foreground font-sans">
      <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, hsl(30 50% 97%) 0%, hsl(20 45% 95%) 35%, hsl(40 40% 96%) 70%, hsl(15 35% 97%) 100%)' }}>
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <aside className={`${sidebarCollapsed ? 'w-16' : 'w-64'} flex-shrink-0 bg-card/70 backdrop-blur-md border-r border-border/50 flex flex-col transition-all duration-300`}>
            {/* Sidebar Header */}
            <div className="p-4 border-b border-border/50">
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <FiFileText className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <span className="font-semibold text-foreground tracking-tight">Marketing Hub</span>
                </div>
              )}
              {sidebarCollapsed && (
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
                  <FiFileText className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-2 space-y-1">
              <button
                onClick={() => setCurrentScreen('dashboard')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${currentScreen === 'dashboard' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
                {!sidebarCollapsed && <span>Dashboard</span>}
              </button>
              <button
                onClick={() => setCurrentScreen('workspace')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${currentScreen === 'workspace' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
              >
                <FiFileText className="h-4 w-4 flex-shrink-0" />
                {!sidebarCollapsed && <span>Workspace</span>}
              </button>
              <button
                onClick={() => setCurrentScreen('history')}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${currentScreen === 'history' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                {!sidebarCollapsed && <span>History</span>}
              </button>
            </nav>

            {/* Recent Projects in sidebar */}
            {!sidebarCollapsed && projects.length > 0 && (
              <div className="p-3 border-t border-border/50">
                <p className="text-xs font-medium text-muted-foreground mb-2 px-1">Recent Projects</p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {projects.slice(0, 5).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => loadProject(p)}
                      className="w-full text-left px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-md transition-colors line-clamp-1"
                    >
                      {p?.name ?? 'Untitled'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Collapse toggle */}
            <div className="p-2 border-t border-border/50">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="w-full flex items-center justify-center p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary/50 transition-colors"
              >
                {sidebarCollapsed ? <ChevronDown className="h-4 w-4 rotate-[-90deg]" /> : <ChevronUp className="h-4 w-4 rotate-[-90deg]" />}
              </button>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {/* Top Header */}
            <header className="h-14 border-b border-border/50 bg-card/50 backdrop-blur-md flex items-center justify-between px-6 flex-shrink-0">
              <div className="flex items-center gap-3">
                <h1 className="text-lg font-semibold text-foreground tracking-tight">
                  {currentScreen === 'dashboard' && 'Dashboard'}
                  {currentScreen === 'workspace' && 'Project Workspace'}
                  {currentScreen === 'history' && 'Project History'}
                </h1>
              </div>
              <div className="flex items-center gap-4">
                {/* Sample Data Toggle */}
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground">Sample Data</Label>
                  <Switch id="sample-toggle" checked={sampleDataOn} onCheckedChange={setSampleDataOn} />
                </div>
                <Button variant="default" size="sm" onClick={handleNewProject} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <FiPlus className="h-4 w-4 mr-1" />
                  New Project
                </Button>
              </div>
            </header>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
              {/* Status Messages */}
              {error && (
                <div className="mx-6 mt-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 flex items-center gap-2 text-sm text-destructive">
                  <FiAlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{error}</span>
                  <button onClick={() => setError(null)} className="ml-auto"><FiX className="h-4 w-4" /></button>
                </div>
              )}
              {successMsg && (
                <div className="mx-6 mt-4 p-3 rounded-lg bg-green-500/10 border border-green-500/30 flex items-center gap-2 text-sm text-green-700">
                  <FiCheck className="h-4 w-4 flex-shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}
              {copyStatus && (
                <div className="fixed top-4 right-4 z-50 p-3 rounded-lg bg-foreground text-background text-sm shadow-lg flex items-center gap-2">
                  <FiCheck className="h-4 w-4" />
                  {copyStatus}
                </div>
              )}

              {/* DASHBOARD SCREEN */}
              {currentScreen === 'dashboard' && (
                <div className="p-6 space-y-6 max-w-6xl mx-auto">
                  {/* Welcome Section */}
                  <div className="space-y-1">
                    <h2 className="text-2xl font-semibold text-foreground tracking-tight">Welcome to Marketing Hub</h2>
                    <p className="text-muted-foreground">Create comprehensive marketing packages with AI-powered content, SEO analysis, and graphics -- all in one place.</p>
                  </div>

                  {/* Quick Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Total Projects</p>
                            <p className="text-2xl font-bold text-foreground mt-1">{projects.length}</p>
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <FiFileText className="h-5 w-5 text-primary" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Blog Posts</p>
                            <p className="text-2xl font-bold text-foreground mt-1">{projects.filter(p => p?.brief?.contentType === 'Blog Post').length}</p>
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M4 6h16M4 12h16M4 18h7" /></svg>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">AI Agents Active</p>
                            <p className="text-2xl font-bold text-foreground mt-1">4</p>
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <FiCheck className="h-5 w-5 text-green-500" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Quick Start */}
                  <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                    <CardHeader>
                      <CardTitle className="text-lg">Quick Start</CardTitle>
                      <CardDescription>Select a content type and jump into the workspace to create your marketing package.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {[
                          { type: 'Blog Post', desc: 'Long-form articles optimized for search', icon: FileText },
                          { type: 'Social Media', desc: 'Engaging posts for social platforms', icon: Send },
                          { type: 'Email Campaign', desc: 'Persuasive email marketing copy', icon: ExternalLink },
                        ].map(item => (
                          <button
                            key={item.type}
                            onClick={() => {
                              setBrief(prev => ({ ...prev, contentType: item.type }))
                              handleNewProject()
                            }}
                            className="p-4 rounded-xl border border-border/50 bg-background/50 hover:bg-primary/5 hover:border-primary/30 transition-all duration-300 text-left group"
                          >
                            <item.icon className="h-6 w-6 text-primary mb-3 group-hover:scale-110 transition-transform" />
                            <h3 className="font-medium text-foreground text-sm">{item.type}</h3>
                            <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
                          </button>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Recent Projects */}
                  {projects.length > 0 && (
                    <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Recent Projects</CardTitle>
                          <Button variant="ghost" size="sm" onClick={() => setCurrentScreen('history')} className="text-primary text-xs">View All</Button>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {projects.slice(0, 6).map(p => (
                            <ProjectCard key={p.id} project={p} onClick={() => loadProject(p)} />
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Agent Info */}
                  <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-muted-foreground">AI Agent Team</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {agents.map(agent => (
                          <div key={agent.id} className="flex items-center gap-3 p-2.5 rounded-lg bg-background/50">
                            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-green-500'}`} />
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{agent.name}</p>
                              <p className="text-xs text-muted-foreground truncate">{agent.purpose}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* WORKSPACE SCREEN */}
              {currentScreen === 'workspace' && (
                <div className="p-6 space-y-6 max-w-6xl mx-auto">
                  {/* Project Brief Form */}
                  <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                        Project Brief
                      </CardTitle>
                      <CardDescription>Define your marketing project and let AI generate a complete content package.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* Topic */}
                        <div className="lg:col-span-2 space-y-1.5">
                          <Label htmlFor="topic" className="text-sm font-medium">Topic / Subject <span className="text-destructive">*</span></Label>
                          <Textarea
                            id="topic"
                            placeholder="Describe the topic for your marketing content (e.g., 'Benefits of AI-powered marketing automation for small businesses')"
                            value={brief.topic}
                            onChange={(e) => setBrief(prev => ({ ...prev, topic: e.target.value.slice(0, 500) }))}
                            className="bg-background/60 border-border/50 min-h-[80px] resize-none"
                            maxLength={500}
                          />
                          <p className="text-xs text-muted-foreground text-right">{brief.topic.length}/500</p>
                        </div>

                        {/* Content Type */}
                        <div className="space-y-1.5">
                          <Label className="text-sm font-medium">Content Type</Label>
                          <Select value={brief.contentType} onValueChange={(val) => setBrief(prev => ({ ...prev, contentType: val }))}>
                            <SelectTrigger className="bg-background/60 border-border/50">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Blog Post">Blog Post</SelectItem>
                              <SelectItem value="Social Media">Social Media</SelectItem>
                              <SelectItem value="Email Campaign">Email Campaign</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Target Audience */}
                        <div className="space-y-1.5">
                          <Label htmlFor="audience" className="text-sm font-medium">Target Audience</Label>
                          <Input
                            id="audience"
                            placeholder="e.g., Small business owners, tech-savvy millennials"
                            value={brief.audience}
                            onChange={(e) => setBrief(prev => ({ ...prev, audience: e.target.value }))}
                            className="bg-background/60 border-border/50"
                          />
                        </div>

                        {/* Tone */}
                        <div className="lg:col-span-2 space-y-2">
                          <Label className="text-sm font-medium">Tone</Label>
                          <div className="flex flex-wrap gap-2">
                            {['Professional', 'Casual', 'Playful', 'Authoritative'].map(t => (
                              <button
                                key={t}
                                onClick={() => setBrief(prev => ({ ...prev, tone: t }))}
                                className={`px-4 py-2 rounded-lg text-sm border transition-all duration-200 ${brief.tone === t ? 'bg-primary text-primary-foreground border-primary shadow-md' : 'bg-background/60 text-foreground border-border/50 hover:border-primary/30 hover:bg-primary/5'}`}
                              >
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter className="pt-0">
                      <Button
                        onClick={handleGenerate}
                        disabled={isGenerating || !brief.topic.trim()}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-md w-full md:w-auto"
                        size="lg"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Generating Package...
                          </>
                        ) : (
                          <>
                            <FiSend className="h-4 w-4 mr-2" />
                            Generate Marketing Assets
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </Card>

                  {/* Activity Panel */}
                  {showActivity && <ActivityPanel steps={activitySteps} isVisible={showActivity} />}

                  {/* Results */}
                  {hasResults && !isGenerating && (
                    <div className="space-y-4">
                      {/* Manager Summary */}
                      {managerData && (
                        <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                          <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-base flex items-center gap-2">
                                <FiCheck className="h-4 w-4 text-green-500" />
                                Package Summary
                              </CardTitle>
                              <Badge variant="secondary" className="text-xs">{managerData?.package_status ?? 'Complete'}</Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="pt-0 space-y-3">
                            {managerData?.quality_notes && (
                              <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                                <p className="text-xs font-medium text-muted-foreground mb-1">Quality Notes</p>
                                <p className="text-sm text-foreground/80">{managerData.quality_notes}</p>
                              </div>
                            )}
                            {managerData?.recommendations && (
                              <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                                <p className="text-xs font-medium text-primary mb-1">Recommendations</p>
                                <p className="text-sm text-foreground/80">{managerData.recommendations}</p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Results Tabs */}
                      <Tabs value={activeResultTab} onValueChange={setActiveResultTab}>
                        <TabsList className="bg-card/80 border border-border/50">
                          <TabsTrigger value="content" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            <FiFileText className="h-4 w-4 mr-1.5" />
                            Content
                          </TabsTrigger>
                          <TabsTrigger value="seo" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            <FiSearch className="h-4 w-4 mr-1.5" />
                            SEO Analysis
                          </TabsTrigger>
                          <TabsTrigger value="graphics" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
                            Graphics
                          </TabsTrigger>
                        </TabsList>

                        {/* Content Tab */}
                        <TabsContent value="content" className="mt-4">
                          <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <div>
                                  <CardTitle className="text-lg">{contentData?.title ?? managerData?.content_summary?.slice(0, 60) ?? 'Generated Content'}</CardTitle>
                                  {contentData && (
                                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                                      {contentData?.word_count ? <Badge variant="secondary" className="text-xs">{contentData.word_count} words</Badge> : null}
                                      {contentData?.tone ? <Badge variant="secondary" className="text-xs">{contentData.tone}</Badge> : null}
                                      {contentData?.content_type ? <Badge variant="secondary" className="text-xs">{contentData.content_type}</Badge> : null}
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(contentData?.body ?? managerData?.content_summary ?? '')}
                                    className="border-border/50"
                                  >
                                    <FiCopy className="h-3.5 w-3.5 mr-1" />
                                    Copy
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRegenerateContent}
                                    disabled={isRegenerating === 'content'}
                                    className="border-border/50"
                                  >
                                    {isRegenerating === 'content' ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-1" />}
                                    Regenerate
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <ScrollArea className="max-h-[500px]">
                                {contentData?.body ? (
                                  <div className="space-y-4">
                                    <MarkdownRenderer text={contentData.body} />

                                    {contentData?.key_points && (
                                      <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                                        <h4 className="text-sm font-semibold text-primary mb-2">Key Points</h4>
                                        <MarkdownRenderer text={contentData.key_points} />
                                      </div>
                                    )}

                                    {contentData?.call_to_action && (
                                      <div className="mt-4 p-4 rounded-xl bg-accent/10 border border-accent/20">
                                        <h4 className="text-sm font-semibold text-accent mb-2">Call to Action</h4>
                                        <p className="text-sm text-foreground/80">{contentData.call_to_action}</p>
                                      </div>
                                    )}

                                    {contentData?.hashtags && (
                                      <div className="mt-4 flex flex-wrap gap-2">
                                        {contentData.hashtags.split(/\s+/).filter(Boolean).map((tag, i) => (
                                          <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ) : managerData?.content_summary ? (
                                  <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground italic mb-3">Summary from coordinator (click Regenerate for full content):</p>
                                    <p className="text-foreground/80">{managerData.content_summary}</p>
                                  </div>
                                ) : (
                                  <div className="text-center py-8 text-muted-foreground">
                                    <FiFileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">No content generated yet. Click Regenerate to create content.</p>
                                  </div>
                                )}
                              </ScrollArea>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        {/* SEO Tab */}
                        <TabsContent value="seo" className="mt-4">
                          <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <CardTitle className="text-lg">SEO Analysis</CardTitle>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCopy(JSON.stringify(seoData ?? managerData?.seo_summary ?? '', null, 2))}
                                    className="border-border/50"
                                  >
                                    <FiCopy className="h-3.5 w-3.5 mr-1" />
                                    Copy
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleRegenerateSEO}
                                    disabled={isRegenerating === 'seo'}
                                    className="border-border/50"
                                  >
                                    {isRegenerating === 'seo' ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-1" />}
                                    Regenerate
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <ScrollArea className="max-h-[500px]">
                                {seoData ? (
                                  <div className="space-y-6">
                                    {/* Score + Meta */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      <div className="flex items-center justify-center">
                                        <SEOScoreCircle score={seoData?.seo_score ?? 0} />
                                      </div>
                                      <div className="md:col-span-2 space-y-3">
                                        {seoData?.meta_title && (
                                          <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                                            <p className="text-xs font-medium text-muted-foreground mb-1">Meta Title</p>
                                            <p className="text-sm font-medium text-foreground">{seoData.meta_title}</p>
                                          </div>
                                        )}
                                        {seoData?.meta_description && (
                                          <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                                            <p className="text-xs font-medium text-muted-foreground mb-1">Meta Description</p>
                                            <p className="text-sm text-foreground/80">{seoData.meta_description}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>

                                    <Separator className="bg-border/30" />

                                    {/* Keywords */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {seoData?.primary_keywords && (
                                        <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
                                          <p className="text-xs font-semibold text-primary mb-2">Primary Keywords</p>
                                          <div className="flex flex-wrap gap-1.5">
                                            {seoData.primary_keywords.split(',').map((kw, i) => (
                                              <Badge key={i} variant="secondary" className="text-xs">{kw.trim()}</Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                      {seoData?.secondary_keywords && (
                                        <div className="p-3 rounded-xl bg-secondary/50 border border-border/30">
                                          <p className="text-xs font-semibold text-muted-foreground mb-2">Secondary Keywords</p>
                                          <div className="flex flex-wrap gap-1.5">
                                            {seoData.secondary_keywords.split(',').map((kw, i) => (
                                              <Badge key={i} variant="outline" className="text-xs">{kw.trim()}</Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                      {seoData?.long_tail_keywords && (
                                        <div className="p-3 rounded-xl bg-secondary/50 border border-border/30">
                                          <p className="text-xs font-semibold text-muted-foreground mb-2">Long-Tail Keywords</p>
                                          <div className="flex flex-wrap gap-1.5">
                                            {seoData.long_tail_keywords.split(',').map((kw, i) => (
                                              <Badge key={i} variant="outline" className="text-xs">{kw.trim()}</Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <Separator className="bg-border/30" />

                                    {/* Recommendations */}
                                    {seoData?.recommendations && (
                                      <div className="p-4 rounded-xl bg-background/50 border border-border/30">
                                        <p className="text-xs font-semibold text-foreground mb-2">Recommendations</p>
                                        <MarkdownRenderer text={seoData.recommendations} />
                                      </div>
                                    )}

                                    {/* Content Structure */}
                                    {seoData?.content_structure_notes && (
                                      <div className="p-4 rounded-xl bg-background/50 border border-border/30">
                                        <p className="text-xs font-semibold text-foreground mb-2">Content Structure Notes</p>
                                        <p className="text-sm text-foreground/80">{seoData.content_structure_notes}</p>
                                      </div>
                                    )}

                                    {/* Linking Opportunities */}
                                    {seoData?.linking_opportunities && (
                                      <div className="p-4 rounded-xl bg-background/50 border border-border/30">
                                        <p className="text-xs font-semibold text-foreground mb-2">Linking Opportunities</p>
                                        <p className="text-sm text-foreground/80">{seoData.linking_opportunities}</p>
                                      </div>
                                    )}

                                    {/* Action Items */}
                                    {seoData?.action_items && (
                                      <div className="p-4 rounded-xl bg-accent/5 border border-accent/20">
                                        <p className="text-xs font-semibold text-accent mb-2">Action Items</p>
                                        <MarkdownRenderer text={seoData.action_items} />
                                      </div>
                                    )}
                                  </div>
                                ) : managerData?.seo_summary ? (
                                  <div className="space-y-2">
                                    <p className="text-sm text-muted-foreground italic mb-3">Summary from coordinator (click Regenerate for full SEO analysis):</p>
                                    <p className="text-foreground/80">{managerData.seo_summary}</p>
                                  </div>
                                ) : (
                                  <div className="text-center py-8 text-muted-foreground">
                                    <FiSearch className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                    <p className="text-sm">No SEO analysis yet. Click Regenerate to analyze.</p>
                                  </div>
                                )}
                              </ScrollArea>
                            </CardContent>
                          </Card>
                        </TabsContent>

                        {/* Graphics Tab */}
                        <TabsContent value="graphics" className="mt-4">
                          <Card className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <CardTitle className="text-lg">Generated Graphics</CardTitle>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={handleRegenerateGraphics}
                                  disabled={isRegenerating === 'graphics'}
                                  className="border-border/50"
                                >
                                  {isRegenerating === 'graphics' ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5 mr-1" />}
                                  Regenerate
                                </Button>
                              </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <ScrollArea className="max-h-[500px]">
                                {graphicsData && Array.isArray(graphicsData.images) && graphicsData.images.length > 0 ? (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {graphicsData.images.map((img, i) => (
                                        <div key={i} className="rounded-xl overflow-hidden border border-border/50 bg-background/50">
                                          <div className="relative aspect-video bg-muted/50">
                                            <img
                                              src={img?.url ?? ''}
                                              alt={img?.name ?? 'Generated Image'}
                                              className="w-full h-full object-cover"
                                              onError={(e) => {
                                                const target = e.target as HTMLImageElement
                                                target.style.display = 'none'
                                                const parent = target.parentElement
                                                if (parent) {
                                                  const fallback = document.createElement('div')
                                                  fallback.className = 'w-full h-full flex items-center justify-center text-muted-foreground text-sm'
                                                  fallback.textContent = 'Image unavailable'
                                                  parent.appendChild(fallback)
                                                }
                                              }}
                                            />
                                          </div>
                                          <div className="p-3 flex items-center justify-between">
                                            <span className="text-sm font-medium text-foreground truncate">{img?.name ?? 'Image'}</span>
                                            <a
                                              href={img?.url ?? '#'}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="flex items-center gap-1 text-xs text-primary hover:underline flex-shrink-0 ml-2"
                                            >
                                              <FiExternalLink className="h-3 w-3" />
                                              Open
                                            </a>
                                          </div>
                                        </div>
                                      ))}
                                    </div>

                                    {graphicsData?.response && (
                                      <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                                        <p className="text-xs font-medium text-muted-foreground mb-1">Description</p>
                                        <p className="text-sm text-foreground/80">{graphicsData.response.replace(/\[([^\]]*)\]\([^)]*\)/g, '').trim()}</p>
                                      </div>
                                    )}

                                    {Array.isArray(graphicsData?.design_elements) && graphicsData.design_elements.length > 0 && (
                                      <div className="p-3 rounded-lg bg-background/50 border border-border/30">
                                        <p className="text-xs font-medium text-muted-foreground mb-2">Design Elements</p>
                                        <div className="flex flex-wrap gap-2">
                                          {graphicsData.design_elements.map((el, i) => (
                                            <Badge key={i} variant="outline" className="text-xs">{el}</Badge>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : managerData?.graphics_summary ? (
                                  <div className="space-y-3">
                                    <p className="text-sm text-muted-foreground italic mb-3">Graphics summary from coordinator (click Regenerate for new images):</p>
                                    {(() => {
                                      const imgs = extractImagesFromMarkdown(managerData.graphics_summary)
                                      if (imgs.length > 0) {
                                        return (
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {imgs.map((img, i) => (
                                              <div key={i} className="rounded-xl overflow-hidden border border-border/50 bg-background/50">
                                                <div className="relative aspect-video bg-muted/50">
                                                  <img
                                                    src={img?.url ?? ''}
                                                    alt={img?.name ?? 'Image'}
                                                    className="w-full h-full object-cover"
                                                    onError={(e) => {
                                                      const target = e.target as HTMLImageElement
                                                      target.style.display = 'none'
                                                    }}
                                                  />
                                                </div>
                                                <div className="p-3 flex items-center justify-between">
                                                  <span className="text-sm font-medium text-foreground truncate">{img?.name ?? 'Image'}</span>
                                                  <a href={img?.url ?? '#'} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline flex-shrink-0 ml-2">
                                                    <FiExternalLink className="h-3 w-3" />
                                                    Open
                                                  </a>
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        )
                                      }
                                      return <p className="text-foreground/80">{managerData.graphics_summary}</p>
                                    })()}
                                  </div>
                                ) : (
                                  <div className="text-center py-8 text-muted-foreground">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mx-auto mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
                                    <p className="text-sm">No graphics generated yet. Click Regenerate to create visuals.</p>
                                  </div>
                                )}
                              </ScrollArea>
                            </CardContent>
                          </Card>
                        </TabsContent>
                      </Tabs>
                    </div>
                  )}

                  {/* Empty state when no results */}
                  {!hasResults && !isGenerating && (
                    <div className="text-center py-16">
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <FiSend className="h-8 w-8 text-primary/60" />
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">Ready to Create</h3>
                      <p className="text-muted-foreground text-sm max-w-md mx-auto">
                        Fill in your project brief above and click &quot;Generate Marketing Assets&quot; to create a complete content package with AI-powered writing, SEO analysis, and visuals.
                      </p>
                    </div>
                  )}

                  {/* Agent Team Info (workspace) */}
                  <Card className="bg-card/60 backdrop-blur-md border border-border/30 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-6 flex-wrap">
                        <span className="text-xs font-medium text-muted-foreground">Agent Team:</span>
                        {agents.map(agent => (
                          <div key={agent.id} className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${activeAgentId === agent.id ? 'bg-primary animate-pulse' : 'bg-green-500'}`} />
                            <span className="text-xs text-muted-foreground">{agent.name}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* HISTORY SCREEN */}
              {currentScreen === 'history' && (
                <div className="p-6 space-y-6 max-w-6xl mx-auto">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-foreground tracking-tight">Project History</h2>
                      <p className="text-muted-foreground text-sm mt-1">{projects.length} project{projects.length !== 1 ? 's' : ''} saved</p>
                    </div>
                    <div className="relative w-72">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search projects..."
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        className="pl-9 bg-background/60 border-border/50"
                      />
                    </div>
                  </div>

                  {filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredProjects.map(project => (
                        <Card key={project.id} className="bg-card/80 backdrop-blur-md border border-border/50 shadow-md transition-all duration-300 hover:shadow-lg hover:border-primary/20">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-medium text-foreground text-sm line-clamp-2 flex-1">{project?.name ?? 'Untitled'}</h3>
                              <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">{project?.brief?.contentType ?? 'Content'}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{project?.brief?.topic ?? ''}</p>
                            <div className="flex items-center gap-2 mb-3 flex-wrap">
                              {project?.brief?.tone && <Badge variant="outline" className="text-xs">{project.brief.tone}</Badge>}
                              {project?.brief?.audience && <Badge variant="outline" className="text-xs truncate max-w-[120px]">{project.brief.audience}</Badge>}
                            </div>
                            <Separator className="bg-border/30 mb-3" />
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">{formatTimestamp(project?.timestamp)}</span>
                              <div className="flex items-center gap-1">
                                <Button variant="ghost" size="sm" onClick={() => loadProject(project)} className="h-7 px-2 text-xs text-primary hover:text-primary">
                                  View
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => deleteProject(project.id)} className="h-7 px-2 text-xs text-destructive hover:text-destructive">
                                  <FiX className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-muted-foreground/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        {historySearch ? 'No Matching Projects' : 'No Projects Yet'}
                      </h3>
                      <p className="text-muted-foreground text-sm max-w-md mx-auto">
                        {historySearch
                          ? `No projects match "${historySearch}". Try a different search term.`
                          : 'Create your first marketing project to see it appear here.'}
                      </p>
                      {!historySearch && (
                        <Button variant="default" className="mt-4 bg-primary text-primary-foreground" onClick={handleNewProject}>
                          <FiPlus className="h-4 w-4 mr-1" />
                          Create Project
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
