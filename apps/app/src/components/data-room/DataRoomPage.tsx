"use client"

import { useState, useMemo, useCallback, useRef, type DragEvent } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import { Separator } from "@workspace/ui/components/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import {
  Collapsible,
  CollapsibleContent,
} from "@workspace/ui/components/collapsible"
import { toast } from "sonner"
import {
  Menu,
  Search,
  Sun,
  Moon,
  Bell,
  LogOut,
  Building2,
  ClipboardCheck,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  Upload,
  FileText,
  FileSpreadsheet,
  Presentation,
  Sparkles,
  TriangleAlert,
  CircleCheck,
  FileQuestion,
  Filter,
  Circle,
  Check,
  GripVertical,
  Wand,
  Trash2,
  History,
  Share2,
  Shield,
  ExternalLink,
  Eye,
} from "lucide-react"

// ─── Types ─────────────────────────────────────────────────────────────────

interface Finding {
  id: string
  title: string
  excerpt: string
  severity: "info" | "warning" | "critical"
}

interface FileItem {
  name: string
  size: string
  date: string
  badge: "auto" | "review"
  findings?: Finding[]
}

interface RequirementItem {
  id: string
  name: string
  type: "required" | "optional" | "other"
  status: "uploaded" | "missing" | "empty"
  fileCount?: number
  files?: FileItem[]
}

interface CategorySection {
  id: string
  title: string
  pct: number
  missingCount?: number
  requiredLabel: string
  isComplete?: boolean
  requirements: RequirementItem[]
}

interface FlatFileRow {
  name: string
  size: string
  date: string
  badge: "auto" | "review"
  findings?: Finding[]
  docType: string
  isRequired: boolean
  categoryId: string | null
  categoryTitle: string | null
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const CATEGORIES: CategorySection[] = [
  {
    id: "strategy",
    title: "Strategy & Market Research",
    pct: 100,
    requiredLabel: "0/0 required · 3/3 optional",
    requirements: [
      {
        id: "s1",
        name: "Strategic Planning Documentation",
        type: "optional",
        status: "uploaded",
        fileCount: 1,
        files: [
          { name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf", size: "3.02 MB", date: "Apr 9, 2026", badge: "auto", findings: [
            { id: "f1", title: "Revenue growth projection", excerpt: "Projected 34% YoY revenue growth based on current pipeline and contract renewals.", severity: "info" },
            { id: "f2", title: "Market expansion opportunity", excerpt: "Management identifies 3 untapped verticals representing $45M TAM.", severity: "info" },
            { id: "f3", title: "Draft watermark present", excerpt: "Document still marked as DRAFT — may need final version before close.", severity: "warning" },
          ] },
        ],
      },
      {
        id: "s2",
        name: "Competitor List",
        type: "optional",
        status: "uploaded",
        fileCount: 6,
        files: [
          { name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf", size: "239.8 KB", date: "Apr 9, 2026", badge: "auto", findings: [
            { id: "f4", title: "Key differentiator identified", excerpt: "Proprietary NLP engine processes claims 4x faster than nearest competitor.", severity: "info" },
            { id: "f5", title: "Competitor pricing gap", excerpt: "ClinIntell pricing is 20-30% below enterprise competitors with comparable features.", severity: "info" },
          ] },
          { name: "1772501897516-ClinIntell_Competitors__1_.docx", size: "24.98 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772493048028-ClinIntell_Competitors.docx", size: "25.48 KB", date: "Apr 9, 2026", badge: "auto", findings: [
            { id: "f6", title: "Outdated competitor data", excerpt: "Market share figures reference 2023 data — should be updated before due diligence.", severity: "warning" },
          ] },
          { name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf", size: "239.8 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772501897516-ClinIntell_Competitors__1_.docx", size: "24.98 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772493048028-ClinIntell_Competitors.docx", size: "25.48 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      {
        id: "s3",
        name: "Industry Reports",
        type: "optional",
        status: "uploaded",
        fileCount: 5,
        files: [
          { name: "1773174250453-ClinIntell-eBook-TransformingHospitalReimbursementRiskAdjustmentPerformance.pdf", size: "3.36 MB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773174235789-ClinIntell_-_eBook_-_Mastering_Clinical_Documentation_Improvement.pdf", size: "450.3 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773174197984-2024_WVU_Medicine_Article.pdf", size: "1.57 MB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773174250453-ClinIntell-eBook-TransformingHospitalReimbursementRiskAdjustmentPerformance.pdf", size: "3.36 MB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773174235789-ClinIntell_-_eBook_-_Mastering_Clinical_Documentation_Improvement.pdf", size: "450.3 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    pct: 50,
    missingCount: 1,
    requiredLabel: "1/2 required",
    requirements: [
      {
        id: "f1",
        name: "Financial Statements",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          { name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx", size: "157.08 KB", date: "Apr 9, 2026", badge: "review", findings: [
            { id: "f7", title: "Revenue concentration risk", excerpt: "Top 3 clients account for 68% of total revenue — high concentration risk.", severity: "critical" },
            { id: "f8", title: "Gross margin trend", excerpt: "Gross margin improved from 62% to 71% over 12 months, driven by automation.", severity: "info" },
            { id: "f9", title: "Unusual expense spike", excerpt: "Q3 SG&A jumped 40% QoQ — appears to be one-time legal and consulting fees.", severity: "warning" },
            { id: "f10", title: "EBITDA margin healthy", excerpt: "Adjusted EBITDA margin at 28%, above industry median of 22%.", severity: "info" },
          ] },
          { name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx", size: "157.08 KB", date: "Apr 9, 2026", badge: "review" },
        ],
      },
      { id: "f2", name: "Itemized Budget", type: "required", status: "missing" },
    ],
  },
  {
    id: "sales",
    title: "Sales & Marketing",
    pct: 43,
    missingCount: 4,
    requiredLabel: "3/7 required",
    requirements: [
      {
        id: "sm1",
        name: "Sales Presentations & Templates",
        type: "required",
        status: "uploaded",
        fileCount: 5,
        files: [
          { name: "1773174205853-2026.01_Prospect_Slide_TEMPLATE (1).pptx", size: "3.59 MB", date: "Apr 9, 2026", badge: "review" },
          { name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf", size: "3.02 MB", date: "Apr 9, 2026", badge: "review" },
          { name: "1773174264484-Jan26_ClinIntell_Overview_Brochure.pdf", size: "4.61 MB", date: "Apr 9, 2026", badge: "review" },
          { name: "1773174180265-2024_Physicians_Point_of_View_-_ClinIntell_vs_Conventional_Tools.pdf", size: "1.31 MB", date: "Apr 9, 2026", badge: "review" },
          { name: "1773174205853-2026.01_Prospect_Slide_TEMPLATE (1).pptx", size: "3.59 MB", date: "Apr 9, 2026", badge: "review" },
        ],
      },
      { id: "sm2", name: "Sales Call Recordings", type: "required", status: "missing" },
      { id: "sm3", name: "Management KPIs", type: "required", status: "missing" },
      { id: "sm4", name: "Ideal Customer Profile", type: "required", status: "missing" },
      {
        id: "sm5",
        name: "Customer List with Details",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          { name: "1773174154303-Final_Version_of_BD_Last_12_Month_Data_with_URLs.xlsx", size: "549.62 KB", date: "Apr 9, 2026", badge: "review" },
          { name: "1773174154303-Final_Version_of_BD_Last_12_Month_Data_with_URLs.xlsx", size: "549.62 KB", date: "Apr 9, 2026", badge: "review" },
        ],
      },
      {
        id: "sm6",
        name: "Sales Pipeline & Loss Analysis",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          { name: "1773892474234-ClinIntell_Open_Pipeline_3.17.26.xlsx", size: "21.45 KB", date: "Apr 9, 2026", badge: "review" },
          { name: "1773892474234-ClinIntell_Open_Pipeline_3.17.26.xlsx", size: "21.45 KB", date: "Apr 9, 2026", badge: "review" },
        ],
      },
      { id: "sm7", name: "Churn Data", type: "required", status: "missing" },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    pct: 100,
    requiredLabel: "1/1 required · 0/2 optional",
    isComplete: true,
    requirements: [
      {
        id: "op1",
        name: "Organizational Chart",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          { name: "1772493121651-2026_ClinIntell_Org_Chart.pptx", size: "354.83 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772493121651-2026_ClinIntell_Org_Chart.pptx", size: "354.83 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      { id: "op2", name: "Quality Control Documentation", type: "optional", status: "empty" },
      { id: "op3", name: "OKR Tracking", type: "optional", status: "empty" },
    ],
  },
  {
    id: "product",
    title: "Product & Technology",
    pct: 0,
    missingCount: 3,
    requiredLabel: "0/3 required · 1/2 optional",
    requirements: [
      { id: "pt1", name: "Offerings & Pricing", type: "required", status: "missing" },
      { id: "pt2", name: "Product Demo Recording", type: "required", status: "missing" },
      { id: "pt3", name: "Product Improvement Plan", type: "required", status: "missing" },
      {
        id: "pt4",
        name: "Client-Requested Features",
        type: "optional",
        status: "uploaded",
        fileCount: 2,
        files: [
          { name: "1772493103255-10_primary_functions_features.docx", size: "24.46 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772493103255-10_primary_functions_features.docx", size: "24.46 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      { id: "pt5", name: "Software Tech Stack Summary", type: "optional", status: "empty" },
    ],
  },
  {
    id: "access",
    title: "Access",
    pct: 100,
    requiredLabel: "0/0 required · 0/4 optional",
    requirements: [
      { id: "ac1", name: "CRM Access (View Only)", type: "optional", status: "empty" },
      { id: "ac2", name: "Communication Tool Access", type: "optional", status: "empty" },
      { id: "ac3", name: "Project Management Tool Access", type: "optional", status: "empty" },
      { id: "ac4", name: "Financial Reporting Tool Access", type: "optional", status: "empty" },
    ],
  },
  {
    id: "interviews",
    title: "Interviews",
    pct: 100,
    requiredLabel: "0/0 required · 3/4 optional",
    requirements: [
      {
        id: "iv1",
        name: "Interview Notes",
        type: "optional",
        status: "uploaded",
        fileCount: 8,
        files: [
          { name: "1773258621389-Stakeholder_Interview__Dr_Terrance_Govender.docx", size: "48.06 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258617244-Stakeholder_Interview__John_Cossa__1_.docx", size: "16.65 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258608009-Stakeholder_Interview__So_Sun__1_.docx", size: "17.57 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892158762-Stakeholder_Interview__Brian_Schaffer.docx", size: "23.43 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892122650-Stakeholder_Interview_w__Christina__Steve_Petrillo__-_March_05.docx", size: "20.12 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258621389-Stakeholder_Interview__Dr_Terrance_Govender.docx", size: "48.06 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258617244-Stakeholder_Interview__John_Cossa__1_.docx", size: "16.65 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258608009-Stakeholder_Interview__So_Sun__1_.docx", size: "17.57 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      {
        id: "iv2",
        name: "Interview Transcripts",
        type: "optional",
        status: "uploaded",
        fileCount: 16,
        files: [
          { name: "1773892251355-Stakeholder_Interview__So_Sun.docx", size: "26.33 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892220237-Stakeholder_Interview__Ryan_Woodward.docx", size: "25.04 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892189544-Stakeholder_Interview__John_Cossa.docx", size: "27.06 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892158762-Stakeholder_Interview__Brian_Schaffer.docx", size: "23.43 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892122650-Stakeholder_Interview_w__Christina__Steve_Petrillo__-_March_05.docx", size: "26.55 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892117384-Stakeholder_Interview__Sochettra_Sun__-_Product_focus.docx", size: "28.45 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892110732-Stakeholder_interview_-_Erik_Ordal_March_16.docx", size: "36.88 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772569056746-ClinIntell_-_RevOps_Onboarding_Interview_-_March_3rd.docx", size: "43.85 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772569016880-ClinIntell_Value_Creation_Blueprint_Kickoff_Transcript.docx", size: "30.86 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892251355-Stakeholder_Interview__So_Sun.docx", size: "26.33 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892220237-Stakeholder_Interview__Ryan_Woodward.docx", size: "25.04 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892189544-Stakeholder_Interview__John_Cossa.docx", size: "27.06 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892117384-Stakeholder_Interview__Sochettra_Sun__-_Product_focus.docx", size: "28.45 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773892110732-Stakeholder_interview_-_Erik_Ordal_March_16.docx", size: "36.88 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772569056746-ClinIntell_-_RevOps_Onboarding_Interview_-_March_3rd.docx", size: "43.85 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772569016880-ClinIntell_Value_Creation_Blueprint_Kickoff_Transcript.docx", size: "30.86 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      { id: "iv3", name: "Interview Recordings", type: "optional", status: "empty" },
      {
        id: "iv4",
        name: "Interview Summaries",
        type: "optional",
        status: "uploaded",
        fileCount: 4,
        files: [
          { name: "1773258613237-Stakeholder_Interview__Ryan_Woodward__1_.docx", size: "16.37 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773173757316-Fathom_Summary_ClinIntell____Beacon_Health_feedback_-_March_09.docx", size: "10.08 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773258613237-Stakeholder_Interview__Ryan_Woodward__1_.docx", size: "16.37 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1773173757316-Fathom_Summary_ClinIntell____Beacon_Health_feedback_-_March_09.docx", size: "10.08 KB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
    ],
  },
]

const UNCATEGORIZED_FILES: FileItem[] = [
  { name: "1773174264484-Jan26_ClinIntell_Overview_Brochure.pdf", size: "4.61 MB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1773174180265-2024_Physicians_Point_of_View_-_ClinIntell_vs_Conventional_Tools.pdf", size: "1.31 MB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493084288-Churned_Customer_Detail.pptx", size: "32.7 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493029593-DRAFT_ClinIntell_Vizient_C-Suite_Discussion_Points.docx", size: "26.33 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493010032-DRAFT_Clinical_Alignment_Initiative____Representing_Patient_Severity_Accurately.pptx", size: "93.93 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492992324-DRAFT_BD_Questions_for_Chief_Operating_Officer.docx", size: "26.76 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492974788-DRAFT_BD_Discussion_Points_Chief_Financial_Officer.docx", size: "26.66 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492960405-DRAFT_BD_Discussion_and_Questions_Chief_Medical_Officer.docx", size: "26.6 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492956836-ClinIntell_memoryBlue_CMO_Sheet_Music.docx", size: "38.39 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492952599-ClinIntell_memoryBlue_CFO_Sheet_Music.docx", size: "38.14 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492947901-1.31.2025_CAP_table.xlsx", size: "23.29 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1773174264484-Jan26_ClinIntell_Overview_Brochure.pdf", size: "4.61 MB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1773174197984-2024_WVU_Medicine_Article.pdf", size: "1.57 MB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493084288-Churned_Customer_Detail.pptx", size: "32.7 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493029593-DRAFT_ClinIntell_Vizient_C-Suite_Discussion_Points.docx", size: "26.33 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772493010032-DRAFT_Clinical_Alignment_Initiative____Representing_Patient_Severity_Accurately.pptx", size: "93.93 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492992324-DRAFT_BD_Questions_for_Chief_Operating_Officer.docx", size: "26.76 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492974788-DRAFT_BD_Discussion_Points_Chief_Financial_Officer.docx", size: "26.66 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492960405-DRAFT_BD_Discussion_and_Questions_Chief_Medical_Officer.docx", size: "26.6 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492956836-ClinIntell_memoryBlue_CMO_Sheet_Music.docx", size: "38.39 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492952599-ClinIntell_memoryBlue_CFO_Sheet_Music.docx", size: "38.14 KB", date: "Apr 9, 2026", badge: "auto" },
  { name: "1772492947901-1.31.2025_CAP_table.xlsx", size: "23.29 KB", date: "Apr 9, 2026", badge: "auto" },
]

// ─── Derived data helpers ──────────────────────────────────────────────────

function flattenFiles(cats: CategorySection[], uncatFiles: FileItem[]): FlatFileRow[] {
  const rows: FlatFileRow[] = []
  for (const cat of cats) {
    for (const req of cat.requirements) {
      if (req.files) {
        for (const f of req.files) {
          rows.push({
            ...f,
            docType: req.name,
            isRequired: req.type === "required",
            categoryId: cat.id,
            categoryTitle: cat.title,
          })
        }
      }
    }
  }
  for (const f of uncatFiles) {
    rows.push({
      ...f,
      docType: "",
      isRequired: false,
      categoryId: null,
      categoryTitle: null,
    })
  }
  return rows
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function DragonflyLogo() {
  return (
    <img
      src="/dragonfly-logo.png"
      alt="Dragonfly Operating Partners"
      className="h-8 w-auto shrink-0"
    />
  )
}

function CircularProgress({
  pct,
  size = 44,
  colorClass,
}: {
  pct: number
  size?: number
  colorClass?: string
}) {
  const r = (size - 6) / 2
  const circumference = 2 * Math.PI * r
  const dashArray = (pct / 100) * circumference
  const color =
    colorClass ??
    (pct === 100 ? "stroke-green-500" : pct >= 50 ? "stroke-amber-500" : "stroke-red-500")
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth="3"
        className="stroke-muted"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth="3"
        className={color}
        strokeDasharray={`${dashArray} ${circumference}`}
        strokeLinecap="round"
      />
    </svg>
  )
}

function FileIcon({ name }: { name: string }) {
  const lower = name.toLowerCase()
  if (lower.endsWith(".xlsx") || lower.endsWith(".csv"))
    return <FileSpreadsheet className="h-4 w-4 text-emerald-600 shrink-0" />
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt"))
    return <Presentation className="h-4 w-4 text-orange-500 shrink-0" />
  if (lower.endsWith(".pdf"))
    return <FileText className="h-4 w-4 text-red-500 shrink-0" />
  return <FileText className="h-4 w-4 text-blue-500 shrink-0" />
}

// ─── KPI Strip ──────────────────────────────────────────────────────────────

function KpiStrip({
  overallPct,
  totalFiles,
  totalFindings,
  filesWithFindings,
  reviewCount,
  uncatCount,
  activeFilter,
  onFilter,
  onNavigateToFindings,
}: {
  overallPct: number
  totalFiles: number
  totalFindings: number
  filesWithFindings: number
  reviewCount: number
  uncatCount: number
  activeFilter: string | null
  onFilter: (id: string | null) => void
  onNavigateToFindings: () => void
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Overall Progress */}
      <div className="rounded-xl border bg-card p-4 flex items-center gap-4">
        <div className="relative flex items-center justify-center shrink-0">
          <CircularProgress pct={overallPct} size={48} />
          <span className="absolute text-xs font-bold">{overallPct}%</span>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">Overall Progress</p>
          <p className="text-xs text-muted-foreground">Across all categories</p>
        </div>
      </div>

      {/* Needs Review */}
      <button
        type="button"
        onClick={() => onFilter(activeFilter === "review" ? null : "review")}
        className={cn(
          "rounded-xl border bg-card p-4 flex flex-col justify-between text-left cursor-pointer transition-colors hover:bg-accent/50",
          activeFilter === "review" && "ring-2 ring-amber-500 border-amber-500/50",
        )}
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Needs Review</p>
          <TriangleAlert className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{reviewCount}</p>
        <p className="mt-auto pt-1 text-[10px] text-muted-foreground">Documents awaiting review</p>
      </button>

      {/* Uncategorized */}
      <button
        type="button"
        onClick={() => onFilter(activeFilter === "uncategorized" ? null : "uncategorized")}
        className={cn(
          "rounded-xl border bg-card p-4 flex flex-col justify-between text-left cursor-pointer transition-colors hover:bg-accent/50 border-amber-500/30",
          activeFilter === "uncategorized" && "ring-2 ring-amber-500",
        )}
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Uncategorized</p>
          <FileQuestion className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600">{uncatCount}</p>
        <p className="mt-auto pt-1 text-[10px] text-muted-foreground">Files need sorting</p>
      </button>

      {/* Data Room Insights */}
      <button
        type="button"
        onClick={onNavigateToFindings}
        className="rounded-xl border bg-card p-4 flex flex-col justify-between text-left cursor-pointer transition-colors hover:bg-accent/50"
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Insights</p>
          <Sparkles className="h-4 w-4 text-violet-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
          {totalFindings}<span className="text-base font-normal text-muted-foreground"> findings</span>
        </p>
        <p className="mt-auto pt-1 text-[10px] text-muted-foreground">
          Across {filesWithFindings} of {totalFiles} files
        </p>
      </button>
    </div>
  )
}

// ─── Requirement / Optional toggle pill ─────────────────────────────────────

function ReqTypeToggle({
  type,
  onClick,
  disabled,
}: {
  type: "required" | "optional"
  onClick?: () => void
  disabled?: boolean
}) {
  const isReq = type === "required"
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={isReq ? "Click to make optional" : "Click to make required"}
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors",
        !disabled && "cursor-pointer",
        isReq
          ? "bg-red-500/10 text-red-700 border-red-500/30 hover:bg-red-500/20"
          : "bg-blue-500/10 text-blue-700 border-blue-500/30 hover:bg-blue-500/20",
      )}
    >
      {isReq ? "Required" : "Optional"}
    </button>
  )
}

// ─── File row (drag source) ─────────────────────────────────────────────────

function FileRow({
  file,
  fromCategoryId,
  onDragStart,
  onDragEnd,
  onOpenFindings,
  onOpenFile,
}: {
  file: FileItem
  fromCategoryId: string
  onDragStart: (fileName: string) => void
  onDragEnd: () => void
  onOpenFindings: (file: FileItem) => void
  onOpenFile: (file: FileItem, fromCategoryId: string) => void
}) {
  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData("text/x-filename", file.name)
    e.dataTransfer.setData("text/x-category-id", fromCategoryId)
    e.dataTransfer.effectAllowed = "move"
    onDragStart(file.name)
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={onDragEnd}
      className="group flex items-center gap-2 px-2 py-1.5 rounded hover:bg-muted/50 cursor-grab active:cursor-grabbing"
    >
      <GripVertical
        className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity"
        aria-hidden="true"
      />
      <FileIcon name={file.name} />
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => onOpenFile(file, fromCategoryId)}
              className="text-left truncate text-foreground hover:text-primary hover:underline cursor-pointer min-w-0 text-sm font-medium"
            >
              {file.name}
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-md">
            <p className="font-mono text-xs break-all">{file.name}</p>
          </TooltipContent>
        </Tooltip>
        {file.findings && file.findings.length > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onOpenFindings(file)
            }}
            className="shrink-0 inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium cursor-pointer transition-colors bg-green-500/10 text-green-700 border-green-500/30 hover:bg-green-500/20"
          >
            <Sparkles className="h-3 w-3" />
            {file.findings.length} Evidence
          </button>
        )}
      </div>
      <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">{file.size}</span>
      <span className="text-xs text-muted-foreground shrink-0 hidden md:inline">{file.date}</span>
      {file.badge === "review" ? (
        <span
          title="Needs review"
          className="shrink-0 inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium bg-amber-500/10 text-amber-700 border-amber-500/30"
        >
          <TriangleAlert className="h-3 w-3" />
          Review
        </span>
      ) : (
        <span
          title="Auto-categorized"
          className="shrink-0 inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium bg-violet-500/10 text-violet-700 border-violet-500/30"
        >
          <Sparkles className="h-3 w-3" />
          Auto
        </span>
      )}
    </div>
  )
}

// ─── Category Accordion Card ────────────────────────────────────────────────

function CategoryCard({
  cat,
  isOpen,
  onOpenChange,
  isDragging,
  isDragExpanded,
  dropTargetCat,
  dropTargetReqId,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  onReqDragOver,
  onReqDrop,
  onToggleRequirement,
  onFileDragStart,
  onFileDragEnd,
  onOpenFindings,
  onOpenFile,
}: {
  cat: CategorySection
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  isDragging: boolean
  isDragExpanded: boolean
  dropTargetCat: string | null
  dropTargetReqId: string | null
  onDragEnter: (catId: string, isAlreadyOpen: boolean) => void
  onDragOver: (e: DragEvent<HTMLElement>, catId: string) => void
  onDragLeave: (e: DragEvent<HTMLElement>, catId: string) => void
  onDrop: (e: DragEvent<HTMLElement>, catId: string) => void
  onReqDragOver: (e: DragEvent<HTMLElement>, catId: string, reqId: string) => void
  onReqDrop: (e: DragEvent<HTMLElement>, catId: string, reqId: string) => void
  onToggleRequirement: (fileName: string, categoryId: string | null) => void
  onFileDragStart: (fileName: string) => void
  onFileDragEnd: () => void
  onOpenFindings: (file: FileItem) => void
  onOpenFile: (file: FileItem, fromCategoryId: string) => void
}) {
  const requiredReqs = cat.requirements.filter((r) => r.type === "required")
  const optionalReqs = cat.requirements.filter((r) => r.type === "optional")
  const requiredUploaded = requiredReqs.filter((r) => r.status === "uploaded").length
  const requiredTotal = requiredReqs.length
  const optionalUploaded = optionalReqs.filter((r) => r.status === "uploaded").length
  const optionalTotal = optionalReqs.length
  const missingCount = requiredReqs.filter((r) => r.status === "missing").length

  const allRequiredMet = requiredTotal === 0 || requiredUploaded === requiredTotal
  const isComplete = allRequiredMet && (optionalTotal === 0 || optionalUploaded === optionalTotal)

  // Compute percentage dynamically from requirement status
  const totalReqs = requiredTotal + optionalTotal
  const uploadedReqs = requiredUploaded + optionalUploaded
  const computedPct = totalReqs === 0 ? 100 : Math.round((uploadedReqs / totalReqs) * 100)

  // Stroke color: green if 100% complete, yellow if all required met but optional missing, red if any required missing
  const strokeColor =
    computedPct === 100
      ? "stroke-green-600"
      : allRequiredMet
        ? "stroke-yellow-600"
        : "stroke-red-600"

  const isDropOnCat = dropTargetCat === cat.id
  const effectivelyOpen = isOpen || isDragExpanded

  return (
    <div
      onDragEnter={() => onDragEnter(cat.id, effectivelyOpen)}
      onDragOver={(e) => onDragOver(e, cat.id)}
      onDragLeave={(e) => onDragLeave(e, cat.id)}
      onDrop={(e) => onDrop(e, cat.id)}
      className={cn(
        "rounded-lg border bg-card transition-all",
        isDragging && "border-dashed",
        isDropOnCat && "ring-2 ring-primary bg-primary/5 scale-[1.005]",
      )}
    >
      <Collapsible open={effectivelyOpen} onOpenChange={onOpenChange}>
        <button
          type="button"
          onClick={() => onOpenChange(!isOpen)}
          className="w-full flex items-center gap-3 p-4 text-left hover:bg-accent/40 rounded-lg transition-colors cursor-pointer"
        >
          {/* Circular progress */}
          <div className="relative flex items-center justify-center shrink-0">
            <CircularProgress pct={computedPct} size={40} colorClass={strokeColor} />
            <span className="absolute text-[10px] font-bold tabular-nums">{computedPct}%</span>
          </div>

          {/* Middle */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground truncate">{cat.title}</span>
              <div className="ml-auto shrink-0">
                {missingCount > 0 ? (
                  <Badge variant="destructive" className="text-[10px]">
                    {missingCount} missing
                  </Badge>
                ) : isComplete ? (
                  <Badge className="text-[10px] gap-1 bg-green-600 hover:bg-green-600 text-white border-transparent">
                    <CircleCheck className="h-3 w-3" />
                    Complete
                  </Badge>
                ) : null}
              </div>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {requiredUploaded}/{requiredTotal} required
              {optionalTotal > 0 && (
                <span className="ml-2">· {optionalUploaded}/{optionalTotal} optional</span>
              )}
            </p>
          </div>

          {/* Chevron */}
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              effectivelyOpen && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-1">
            {cat.requirements.map((req) => {
              const isReqDrop = dropTargetCat === cat.id && dropTargetReqId === req.id
              const fileCount = req.files?.length ?? 0
              const firstFileName = req.files?.[0]?.name
              const StatusIcon =
                req.status === "uploaded" ? Check : Circle
              const statusColor =
                req.status === "uploaded"
                  ? "text-green-600"
                  : req.status === "missing"
                    ? "text-red-500"
                    : "text-muted-foreground"

              return (
                <div
                  key={req.id}
                  onDragOver={(e) => onReqDragOver(e, cat.id, req.id)}
                  onDrop={(e) => onReqDrop(e, cat.id, req.id)}
                  className={cn(
                    "rounded-md transition-all",
                    isReqDrop && "ring-2 ring-primary/60 bg-primary/5",
                  )}
                >
                  <div className="flex items-center gap-2 py-2 px-3">
                    <StatusIcon className={cn("h-4 w-4 shrink-0", statusColor)} aria-hidden="true" />
                    <span
                      className={cn(
                        "text-sm flex-1 min-w-0 truncate",
                        req.status === "uploaded" && "text-foreground",
                        req.status === "missing" && "text-red-600 font-semibold",
                        req.status === "empty" && "text-muted-foreground",
                      )}
                    >
                      {req.name}
                    </span>
                    {req.type !== "other" && (
                      <ReqTypeToggle
                        type={req.type}
                        onClick={
                          firstFileName
                            ? () => onToggleRequirement(firstFileName, cat.id)
                            : undefined
                        }
                        disabled={!firstFileName}
                      />
                    )}
                    {fileCount > 0 && (
                      <Badge variant="secondary" className="text-[10px]">
                        {fileCount} file{fileCount === 1 ? "" : "s"}
                      </Badge>
                    )}
                  </div>

                  {/* Files nested below */}
                  {req.files && req.files.length > 0 && (
                    <div className="ml-6 pb-1 space-y-0.5">
                      {req.files.map((file, idx) => (
                        <FileRow
                          key={`${file.name}-${idx}`}
                          file={file}
                          fromCategoryId={cat.id}
                          onDragStart={onFileDragStart}
                          onDragEnd={onFileDragEnd}
                          onOpenFindings={onOpenFindings}
                          onOpenFile={onOpenFile}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

// ─── Uncategorized Card ─────────────────────────────────────────────────────

function UncategorizedCard({
  files,
  isOpen,
  onOpenChange,
  onFileDragStart,
  onFileDragEnd,
  onOpenFindings,
  onOpenFile,
  onDragOver,
  onDrop,
  isDropTarget,
  isDragging,
}: {
  files: FileItem[]
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onFileDragStart: (fileName: string) => void
  onFileDragEnd: () => void
  onOpenFindings: (file: FileItem) => void
  onOpenFile: (file: FileItem, fromCategoryId: string) => void
  onDragOver: (e: DragEvent<HTMLElement>) => void
  onDrop: (e: DragEvent<HTMLElement>) => void
  isDropTarget: boolean
  isDragging: boolean
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDrop={onDrop}
      className={cn(
        "rounded-lg border-2 border-dashed bg-card/40 transition-all",
        isDragging && "border-primary/30",
        isDropTarget && "ring-2 ring-amber-500 bg-amber-500/5",
      )}
    >
      <Collapsible open={isOpen} onOpenChange={onOpenChange}>
        <button
          type="button"
          onClick={() => onOpenChange(!isOpen)}
          className="w-full flex items-center gap-3 p-4 text-left hover:bg-accent/40 rounded-lg transition-colors cursor-pointer"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500/15 shrink-0">
            <FileQuestion className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-foreground">Uncategorized</span>
              <Badge
                variant="secondary"
                className="ml-auto text-[10px] bg-amber-500/10 text-amber-700 border-amber-500/30"
              >
                {files.length} file{files.length === 1 ? "" : "s"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Drag files to a requirement above to categorize them
            </p>
          </div>
          <ChevronDown
            className={cn(
              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
              isOpen && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-0.5">
            {files.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No uncategorized files.
              </p>
            ) : (
              files.map((file, idx) => (
                <FileRow
                  key={`${file.name}-${idx}`}
                  file={file}
                  fromCategoryId="uncategorized"
                  onDragStart={onFileDragStart}
                  onDragEnd={onFileDragEnd}
                  onOpenFindings={onOpenFindings}
                  onOpenFile={onOpenFile}
                />
              ))
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

// ─── File Detail Modal ──────────────────────────────────────────────────────

function FileDetailContents({
  file,
  fromCategoryId,
  onManualExtract,
  onDelete,
  onClose,
  onOpenFindings,
}: {
  file: FileItem
  fromCategoryId: string
  onManualExtract: () => void
  onDelete: () => void
  onClose: () => void
  onOpenFindings: () => void
}) {
  const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE"
  const findingsCount = file.findings?.length ?? 0
  const folder = fromCategoryId === "uncategorized" ? "Uncategorized" : `/${fromCategoryId}`

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-base font-semibold truncate pr-8">
          {file.name}
        </DialogTitle>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <span className="inline-flex items-center rounded-full border bg-muted px-2 py-0.5 text-[10px] font-semibold uppercase">
            {ext}
          </span>
          <span className="inline-flex items-center rounded-full border bg-card px-2 py-0.5 text-[10px] font-semibold">
            v1
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border bg-amber-500/10 text-amber-700 border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold">
            <Eye className="h-3 w-3" aria-hidden="true" />
            View only
          </span>
        </div>
      </DialogHeader>

      {/* Metadata grid */}
      <div className="rounded-lg border bg-muted/40 p-4 grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Size</p>
          <p className="mt-1 font-medium">{file.size}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Uploaded</p>
          <p className="mt-1 font-medium">{file.date}</p>
        </div>
        <div className="col-span-2">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Folder</p>
          <p className="mt-1 font-mono text-xs">{folder}</p>
        </div>
      </div>

      {/* Tags row */}
      <div className="flex items-center justify-between border-b pb-3">
        <p className="text-sm">
          Tags <span className="ml-2 text-muted-foreground">No tags</span>
        </p>
        <button
          type="button"
          className="text-sm text-primary hover:underline cursor-pointer"
        >
          Edit
        </button>
      </div>

      {/* Status row */}
      <div className="flex items-center justify-between border-b pb-3">
        <p className="text-sm flex items-center gap-2">
          Status
          <span className="inline-flex items-center gap-1.5 text-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
            Current
          </span>
        </p>
        <button
          type="button"
          className="text-sm text-primary hover:underline cursor-pointer"
        >
          Edit
        </button>
      </div>

      {/* Findings shortcut */}
      {findingsCount > 0 && (
        <button
          type="button"
          onClick={onOpenFindings}
          className="flex items-center justify-between rounded-lg border bg-green-500/5 border-green-500/30 px-3 py-2 cursor-pointer hover:bg-green-500/10 transition-colors"
        >
          <span className="inline-flex items-center gap-2 text-sm font-medium text-green-700">
            <Sparkles className="h-4 w-4" />
            {findingsCount} {findingsCount === 1 ? "piece of" : "pieces of"} evidence
          </span>
          <ChevronRight className="h-4 w-4 text-green-700" />
        </button>
      )}

      {/* Preview placeholder */}
      <div className="rounded-lg border bg-muted/30 flex flex-col items-center justify-center py-12 px-4 text-center">
        <FileText className="h-10 w-10 text-muted-foreground/40" aria-hidden="true" />
        <p className="mt-2 text-sm text-destructive">Failed to load preview</p>
        <Button variant="outline" size="sm" className="mt-3 gap-1.5">
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          Open in new tab
        </Button>
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between gap-2 pt-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-1.5">
            <History className="h-3.5 w-3.5" aria-hidden="true" />
            Version History
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Share Link
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Shield className="h-3.5 w-3.5" aria-hidden="true" />
            Manage Permissions
          </Button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={onManualExtract}
          >
            <Wand className="h-3.5 w-3.5" aria-hidden="true" />
            Manual Extract
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/5"
            onClick={onDelete}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </>
  )
}

// ─── Main Page Component ────────────────────────────────────────────────────

export function DataRoomPage() {
  const [darkMode, setDarkMode] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<"companies" | "assessments">(
    "companies"
  )
  const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")

  // ── File data lifted into state so moves re-render the UI ───────────────
  const [categories, setCategories] = useState<CategorySection[]>(CATEGORIES)
  const [uncategorizedFiles, setUncategorizedFiles] =
    useState<FileItem[]>(UNCATEGORIZED_FILES)

  // ── Accordion open state ────────────────────────────────────────────────
  const [openCategoryIds, setOpenCategoryIds] = useState<Set<string>>(new Set())
  const [uncatOpen, setUncatOpen] = useState(false)

  // ── Drag-and-drop state ─────────────────────────────────────────────────
  const [draggedFile, setDraggedFile] = useState<string | null>(null)
  const [dropTargetCat, setDropTargetCat] = useState<string | null>(null)
  const [dropTargetReqId, setDropTargetReqId] = useState<string | null>(null)
  const [dragExpandedCatId, setDragExpandedCatId] = useState<string | null>(null)
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Findings modal state ────────────────────────────────────────────────
  const [findingsFile, setFindingsFile] = useState<FileItem | null>(null)

  // ── File detail modal state ─────────────────────────────────────────────
  const [openFile, setOpenFile] = useState<{ file: FileItem; fromCategoryId: string } | null>(null)
  const handleOpenFile = useCallback((file: FileItem, fromCategoryId: string) => {
    setOpenFile({ file, fromCategoryId })
  }, [])

  const isDragging = draggedFile !== null

  // ── Derived data ────────────────────────────────────────────────────────
  const allFiles = useMemo(
    () => flattenFiles(categories, uncategorizedFiles),
    [categories, uncategorizedFiles],
  )
  const totalFiles = allFiles.length
  const reviewCount = useMemo(
    () => allFiles.filter((f) => f.badge === "review").length,
    [allFiles],
  )
  const uncatCount = uncategorizedFiles.length
  const totalFindings = useMemo(
    () => allFiles.reduce((sum, f) => sum + (f.findings?.length ?? 0), 0),
    [allFiles],
  )
  const filesWithFindings = useMemo(
    () => allFiles.filter((f) => f.findings && f.findings.length > 0).length,
    [allFiles],
  )
  const requiredTotal = useMemo(
    () =>
      categories.reduce(
        (sum, cat) => sum + cat.requirements.filter((r) => r.type === "required").length,
        0,
      ),
    [categories],
  )
  const requiredUploaded = useMemo(
    () =>
      categories.reduce(
        (sum, cat) =>
          sum +
          cat.requirements.filter(
            (r) => r.type === "required" && r.status === "uploaded",
          ).length,
        0,
      ),
    [categories],
  )
  const overallPct =
    requiredTotal === 0 ? 100 : Math.round((requiredUploaded / requiredTotal) * 100)

  // Filter visible categories based on activeFilter + search
  const visibleCategories = useMemo(() => {
    let cats = categories
    if (activeFilter === "review") {
      cats = categories.filter((cat) =>
        cat.requirements.some((req) =>
          req.files?.some((f) => f.badge === "review"),
        ),
      )
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      cats = cats.filter(
        (cat) =>
          cat.title.toLowerCase().includes(q) ||
          cat.requirements.some(
            (req) =>
              req.name.toLowerCase().includes(q) ||
              req.files?.some((f) => f.name.toLowerCase().includes(q)),
          ),
      )
    }
    return cats
  }, [categories, activeFilter, searchQuery])

  const showUncategorized = activeFilter !== "review"

  // ── Drag-and-drop handlers ──────────────────────────────────────────────
  const handleFileDragStart = useCallback((fileName: string) => {
    setDraggedFile(fileName)
  }, [])

  const handleFileDragEnd = useCallback(() => {
    setDraggedFile(null)
    setDropTargetCat(null)
    setDropTargetReqId(null)
    setDragExpandedCatId(null)
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current)
      hoverTimerRef.current = null
    }
  }, [])

  const handleCatDragOver = useCallback(
    (e: DragEvent<HTMLElement>, catId: string) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = "move"
      setDropTargetCat(catId)
      setDropTargetReqId(null)
    },
    [],
  )

  const handleCatDragEnter = useCallback(
    (catId: string, isAlreadyOpen: boolean) => {
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
      }
      if (isAlreadyOpen) return
      hoverTimerRef.current = setTimeout(() => {
        setDragExpandedCatId(catId)
        hoverTimerRef.current = null
      }, 300)
    },
    [],
  )

  const handleCatDragLeave = useCallback(
    (e: DragEvent<HTMLElement>, catId: string) => {
      const related = e.relatedTarget as Node | null
      const container = e.currentTarget
      if (related && container.contains(related)) return
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
      }
      setDropTargetCat((prev) => (prev === catId ? null : prev))
      setDropTargetReqId(null)
      setDragExpandedCatId((prev) => (prev === catId ? null : prev))
    },
    [],
  )

  const handleReqDragOver = useCallback(
    (e: DragEvent<HTMLElement>, catId: string, reqId: string) => {
      e.preventDefault()
      e.stopPropagation()
      e.dataTransfer.dropEffect = "move"
      setDropTargetCat(catId)
      setDropTargetReqId(reqId)
    },
    [],
  )

  // ── Move a file from one category (or "uncategorized") to another ───────
  const moveFile = useCallback(
    (fileName: string, fromCategoryId: string, toCategoryId: string, targetReqId?: string) => {
      if (fromCategoryId === toCategoryId && !targetReqId) return

      let movedFile: FileItem | null = null
      let fromCategoryTitle = "Uncategorized"

      if (fromCategoryId === "uncategorized") {
        const found = uncategorizedFiles.find((f) => f.name === fileName)
        if (!found) return
        movedFile = found
        setUncategorizedFiles((prev) => prev.filter((f) => f.name !== fileName))
      } else {
        const sourceCat = categories.find((c) => c.id === fromCategoryId)
        if (!sourceCat) return
        fromCategoryTitle = sourceCat.title
        for (const req of sourceCat.requirements) {
          const found = req.files?.find((f) => f.name === fileName)
          if (found) {
            movedFile = found
            break
          }
        }
        if (!movedFile) return
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id !== fromCategoryId) return cat
            const nextRequirements = cat.requirements
              .map((req) => {
                if (!req.files?.some((f) => f.name === fileName)) return req
                const nextFiles = req.files.filter((f) => f.name !== fileName)
                const willBeEmpty = nextFiles.length === 0
                return {
                  ...req,
                  files: nextFiles,
                  status:
                    willBeEmpty && req.type === "required"
                      ? ("missing" as const)
                      : req.status,
                }
              })
              // Drop "other" buckets that became empty so they disappear from the UI
              .filter((req) => !(req.type === "other" && (req.files?.length ?? 0) === 0))
            return { ...cat, requirements: nextRequirements }
          }),
        )
      }

      if (!movedFile) return
      const fileToMove = movedFile

      let toCategoryTitle = "Uncategorized"
      if (toCategoryId === "uncategorized") {
        setUncategorizedFiles((prev) => [...prev, fileToMove])
      } else {
        const destCat = categories.find((c) => c.id === toCategoryId)
        if (destCat) toCategoryTitle = destCat.title
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id !== toCategoryId) return cat
            if (targetReqId) {
              const targetIdx = cat.requirements.findIndex((r) => r.id === targetReqId)
              if (targetIdx < 0) return cat
              return {
                ...cat,
                requirements: cat.requirements.map((req, idx) => {
                  if (idx !== targetIdx) return req
                  const nextFiles = [...(req.files ?? []), fileToMove]
                  return {
                    ...req,
                    files: nextFiles,
                    status: req.status === "missing" ? "uploaded" : req.status,
                  }
                }),
              }
            }
            // No specific requirement targeted — route into the category's "Other" bucket.
            const otherIdx = cat.requirements.findIndex((r) => r.type === "other")
            if (otherIdx >= 0) {
              return {
                ...cat,
                requirements: cat.requirements.map((req, idx) =>
                  idx === otherIdx
                    ? {
                        ...req,
                        files: [...(req.files ?? []), fileToMove],
                        status: "uploaded" as const,
                      }
                    : req,
                ),
              }
            }
            const otherReq: RequirementItem = {
              id: `${cat.id}-other`,
              name: "Other",
              type: "other",
              status: "uploaded",
              files: [fileToMove],
            }
            return { ...cat, requirements: [...cat.requirements, otherReq] }
          }),
        )
      }

      toast.success(
        `Moved "${fileName}" from ${fromCategoryTitle} to ${toCategoryTitle}`,
        {
          action: {
            label: "Undo",
            onClick: () => moveFile(fileName, toCategoryId, fromCategoryId),
          },
        },
      )
    },
    [categories, uncategorizedFiles],
  )

  const handleCatDrop = useCallback(
    (e: DragEvent<HTMLElement>, catId: string) => {
      e.preventDefault()
      e.stopPropagation()
      const fileName = e.dataTransfer.getData("text/x-filename")
      const fromId = e.dataTransfer.getData("text/x-category-id")
      setDraggedFile(null)
      setDropTargetCat(null)
      setDropTargetReqId(null)
      setDragExpandedCatId(null)
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
      }
      if (!fileName || fromId === catId) return
      moveFile(fileName, fromId, catId)
    },
    [moveFile],
  )

  const handleReqDrop = useCallback(
    (e: DragEvent<HTMLElement>, catId: string, reqId: string) => {
      e.preventDefault()
      e.stopPropagation()
      const fileName = e.dataTransfer.getData("text/x-filename")
      const fromId = e.dataTransfer.getData("text/x-category-id")
      setDraggedFile(null)
      setDropTargetCat(null)
      setDropTargetReqId(null)
      setDragExpandedCatId(null)
      if (hoverTimerRef.current) {
        clearTimeout(hoverTimerRef.current)
        hoverTimerRef.current = null
      }
      if (!fileName) return
      moveFile(fileName, fromId, catId, reqId)
    },
    [moveFile],
  )

  const handleUncatDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    setDropTargetCat("uncategorized")
  }, [])

  const handleUncatDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault()
      e.stopPropagation()
      const fileName = e.dataTransfer.getData("text/x-filename")
      const fromId = e.dataTransfer.getData("text/x-category-id")
      setDraggedFile(null)
      setDropTargetCat(null)
      setDropTargetReqId(null)
      if (!fileName || fromId === "uncategorized") return
      moveFile(fileName, fromId, "uncategorized")
    },
    [moveFile],
  )

  // ── Delete a file (from a category requirement or from uncategorized) ───
  const deleteFile = useCallback(
    (fileName: string, fromCategoryId: string) => {
      if (fromCategoryId === "uncategorized") {
        setUncategorizedFiles((prev) => prev.filter((f) => f.name !== fileName))
      } else {
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id !== fromCategoryId) return cat
            const nextRequirements = cat.requirements
              .map((req) => {
                if (!req.files?.some((f) => f.name === fileName)) return req
                const nextFiles = req.files.filter((f) => f.name !== fileName)
                const willBeEmpty = nextFiles.length === 0
                return {
                  ...req,
                  files: nextFiles,
                  status:
                    willBeEmpty && req.type === "required"
                      ? ("missing" as const)
                      : req.status,
                }
              })
              .filter((req) => !(req.type === "other" && (req.files?.length ?? 0) === 0))
            return { ...cat, requirements: nextRequirements }
          }),
        )
      }
      setOpenFile(null)
      toast.success(`Deleted "${fileName}"`)
    },
    [],
  )

  // ── Manual extract — re-run finding extraction on a single file ─────────
  const manualExtract = useCallback(
    (fileName: string, fromCategoryId: string) => {
      const stamp = Date.now()
      const newFindings: Finding[] = [
        {
          id: `mx-${stamp}-1`,
          title: "Manual extraction completed",
          excerpt: "Re-ran extraction. Found supplementary metadata and entity references.",
          severity: "info",
        },
        {
          id: `mx-${stamp}-2`,
          title: "Verified document structure",
          excerpt: "Headings, tables, and sections parsed successfully.",
          severity: "info",
        },
      ]
      const applyToFiles = (files: FileItem[]) =>
        files.map((f) =>
          f.name === fileName
            ? { ...f, findings: [...(f.findings ?? []), ...newFindings] }
            : f,
        )
      if (fromCategoryId === "uncategorized") {
        setUncategorizedFiles((prev) => applyToFiles(prev))
      } else {
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id !== fromCategoryId) return cat
            return {
              ...cat,
              requirements: cat.requirements.map((req) => ({
                ...req,
                files: req.files ? applyToFiles(req.files) : req.files,
              })),
            }
          }),
        )
      }
      // Reflect the new findings in the currently-open file panel
      setOpenFile((prev) =>
        prev && prev.file.name === fileName
          ? {
              ...prev,
              file: {
                ...prev.file,
                findings: [...(prev.file.findings ?? []), ...newFindings],
              },
            }
          : prev,
      )
      toast.success(`Re-extracted findings for "${fileName}"`)
    },
    [],
  )

  // ── Toggle a file's requirement type between required and optional ──────
  const toggleRequirement = useCallback(
    (fileName: string, categoryId: string | null) => {
      if (!categoryId) return
      setCategories((prev) =>
        prev.map((cat) => {
          if (cat.id !== categoryId) return cat
          return {
            ...cat,
            requirements: cat.requirements.map((req) => {
              if (!req.files?.some((f) => f.name === fileName)) return req
              return {
                ...req,
                type: req.type === "required" ? "optional" : "required",
              }
            }),
          }
        }),
      )
    },
    [],
  )

  const toggleCategoryOpen = useCallback((catId: string, open: boolean) => {
    setOpenCategoryIds((prev) => {
      const next = new Set(prev)
      if (open) next.add(catId)
      else next.delete(catId)
      return next
    })
  }, [])

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn("min-h-screen bg-background text-foreground")}>
        {/* ── Sticky Header ─────────────────────────────────────────────── */}
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm shadow-sm">
          <div className="mx-auto max-w-[1600px] flex items-center gap-2 px-3 sm:px-4 h-14">
            {/* Left */}
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
              >
                <Menu className="h-4 w-4" />
              </Button>

              <DragonflyLogo />

              <kbd className="hidden sm:inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground font-mono">
                <span>&#8984;</span>K
              </kbd>
            </div>

            {/* Center: search */}
            <div className="hidden sm:flex flex-1 max-w-sm mx-auto">
              <div className="relative w-full">
                <Search
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  placeholder="Search..."
                  className="pl-8 h-8 text-sm"
                  aria-label="Search"
                />
              </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2 ml-auto">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="relative h-8 w-8"
                aria-label="Notifications (2 unread)"
              >
                <Bell className="h-4 w-4" />
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground ring-2 ring-background">
                  2
                </span>
              </Button>

              <Separator orientation="vertical" className="h-6" />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 hover:bg-muted transition-colors">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
                      D
                    </div>
                    <span className="hidden sm:inline text-sm font-medium text-foreground">
                      Diego
                    </span>
                    <ChevronDown className="h-3 w-3 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">Diego Burgos</p>
                    <p className="text-xs text-muted-foreground">diego@dragonfly.com</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* ── Navigation bar ────────────────────────────────────────────── */}
        <nav
          className="hidden md:block border-b bg-background/95 backdrop-blur-sm sticky top-14 z-40"
          aria-label="Main navigation"
        >
          <div className="mx-auto max-w-[1600px] px-3 sm:px-4">
            <div className="flex items-center gap-1 -mb-px">
              {(
                [
                  { id: "companies", label: "Companies", icon: Building2, count: 3 },
                  { id: "assessments", label: "Assessments", icon: ClipboardCheck, count: 2 },
                ] as const
              ).map((item) => {
                const isActive = activeNav === item.id
                const Icon = item.icon
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveNav(item.id as typeof activeNav)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                      "hover:text-foreground",
                      isActive ? "text-foreground" : "text-muted-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        "inline-flex items-center justify-center rounded-full px-1.5 min-w-[20px] h-5 text-[10px] font-semibold tabular-nums",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {item.count}
                    </span>
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </nav>

        {/* ── Page content ──────────────────────────────────────────────── */}
        <div className="mx-auto max-w-[1600px] px-3 sm:px-4 py-6">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <li>
                <button className="hover:text-foreground transition-colors">
                  Companies
                </button>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li>
                <button className="hover:text-foreground transition-colors">
                  New Findings Company
                </button>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              <li className="text-foreground font-medium" aria-current="page">
                Data Room
              </li>
            </ol>
          </nav>

          {/* Page header + actions */}
          <div className="mt-4 flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                Data Room
              </h1>
              <p className="text-muted-foreground text-sm mt-0.5">
                New Findings Company
              </p>
            </div>

            <div className="flex items-center gap-2" />
          </div>

          {/* KPI Strip */}
          <div className="mt-5">
            <KpiStrip
              overallPct={overallPct}
              totalFiles={totalFiles}
              totalFindings={totalFindings}
              filesWithFindings={filesWithFindings}
              reviewCount={reviewCount}
              uncatCount={uncatCount}
              activeFilter={activeFilter}
              onFilter={setActiveFilter}
              onNavigateToFindings={() => {
                if (typeof window !== "undefined") window.location.href = "/findings"
              }}
            />
          </div>

          {/* Search + Filter bar */}
          <div className="mt-5 flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[220px]">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="pl-9 h-9 text-sm"
                aria-label="Search documents"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0 h-9">
              <Filter className="h-4 w-4" aria-hidden="true" />
              Filters
              <Badge variant="secondary" className="ml-0.5 text-[10px]">1</Badge>
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0 h-9">
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              New Folder
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0 h-9">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.433 22l-2.887-5 7.72-13.367L12.147 9z" fill="#4285F4" />
                <path d="M19.567 22H4.433l2.887-5h14.134z" fill="#34A853" />
                <path d="M9.266 3.633L12.147 9 7.32 17H1.853z" fill="#FBBC05" />
                <path d="M22.147 17H7.32l4.827-8.367 2.887 5z" fill="#EA4335" />
                <path d="M12.147 9l2.887-5.367 7.113 13.367H14.88z" fill="#EA4335" />
              </svg>
              Google Drive
              <ChevronDown className="h-3.5 w-3.5 ml-0.5" aria-hidden="true" />
            </Button>
            <Button size="sm" className="gap-1.5 shrink-0 h-9">
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Files
            </Button>
          </div>

          {/* Document Requirements progress header */}
          <div className="mt-6">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  Document Requirements
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {requiredUploaded} of {requiredTotal} required documents uploaded
                </p>
              </div>
              <div className="text-3xl font-bold tabular-nums text-red-600">
                {overallPct}%
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-red-500/15 overflow-hidden">
              <div
                className="h-full bg-red-600 rounded-full transition-all"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {/* Category accordion cards */}
          <div className="mt-5 space-y-3">
            {visibleCategories.map((cat) => (
              <CategoryCard
                key={cat.id}
                cat={cat}
                isOpen={openCategoryIds.has(cat.id)}
                onOpenChange={(open) => toggleCategoryOpen(cat.id, open)}
                isDragging={isDragging}
                isDragExpanded={dragExpandedCatId === cat.id}
                dropTargetCat={dropTargetCat}
                dropTargetReqId={dropTargetReqId}
                onDragEnter={handleCatDragEnter}
                onDragOver={handleCatDragOver}
                onDragLeave={handleCatDragLeave}
                onDrop={handleCatDrop}
                onReqDragOver={handleReqDragOver}
                onReqDrop={handleReqDrop}
                onToggleRequirement={toggleRequirement}
                onFileDragStart={handleFileDragStart}
                onFileDragEnd={handleFileDragEnd}
                onOpenFindings={setFindingsFile}
                onOpenFile={handleOpenFile}
              />
            ))}

            {visibleCategories.length === 0 && (
              <div className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
                No categories match the current filter.
              </div>
            )}

            {showUncategorized && (
              <UncategorizedCard
                files={uncategorizedFiles}
                isOpen={uncatOpen}
                onOpenChange={setUncatOpen}
                onFileDragStart={handleFileDragStart}
                onFileDragEnd={handleFileDragEnd}
                onOpenFindings={setFindingsFile}
                onOpenFile={handleOpenFile}
                onDragOver={handleUncatDragOver}
                onDrop={handleUncatDrop}
                isDropTarget={dropTargetCat === "uncategorized"}
                isDragging={isDragging}
              />
            )}
          </div>
        </div>
      </div>

      {/* Per-file Findings Modal */}
      <Dialog
        open={findingsFile !== null}
        onOpenChange={(open) => !open && setFindingsFile(null)}
      >
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-violet-600" />
              Findings
            </DialogTitle>
            {findingsFile && (
              <p className="text-xs text-muted-foreground font-mono truncate">
                {findingsFile.name}
              </p>
            )}
          </DialogHeader>
          {findingsFile?.findings && findingsFile.findings.length > 0 ? (
            <ul className="space-y-3 mt-2">
              {findingsFile.findings.map((f) => {
                const sev = {
                  info: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-700", label: "Info" },
                  warning: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-700", label: "Warning" },
                  critical: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-700", label: "Critical" },
                }[f.severity]
                return (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined") window.location.href = `/findings/${f.id}`
                      }}
                      className="group block w-full text-left rounded-lg border p-3 space-y-1.5 cursor-pointer transition-colors hover:border-primary/40 hover:bg-accent/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                          {f.title}
                          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                        </p>
                        <span className={cn(
                          "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0",
                          sev.bg, sev.border, sev.text,
                        )}>
                          {sev.label}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{f.excerpt}</p>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">
              No findings for this file.
            </p>
          )}
        </DialogContent>
      </Dialog>

      {/* File Detail Modal */}
      <Dialog
        open={openFile !== null}
        onOpenChange={(open) => !open && setOpenFile(null)}
      >
        <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
          {openFile && (
            <FileDetailContents
              file={openFile.file}
              fromCategoryId={openFile.fromCategoryId}
              onManualExtract={() => manualExtract(openFile.file.name, openFile.fromCategoryId)}
              onDelete={() => deleteFile(openFile.file.name, openFile.fromCategoryId)}
              onClose={() => setOpenFile(null)}
              onOpenFindings={() => {
                setFindingsFile(openFile.file)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
