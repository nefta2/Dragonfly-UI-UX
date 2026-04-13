"use client"

import { useState, useMemo, useCallback } from "react"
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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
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
  Eye,
  Download,
  Tags,
  Wand,
  Trash2,
  MoreHorizontal,
  AlertCircle,
  Circle,
  Layers,
  SlidersHorizontal,
  Check,
} from "lucide-react"

// ─── Types ─────────────────────────────────────────────────────────────────

interface FileItem {
  name: string
  size: string
  date: string
  badge: "auto" | "review"
}

interface RequirementItem {
  id: string
  name: string
  type: "required" | "optional"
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
  docType: string
  isRequired: boolean
  categoryId: string | null
  categoryTitle: string | null
}

type ColumnId = "name" | "docType" | "category" | "uploaded" | "status" | "actions"

const COLUMN_DEFS: { id: ColumnId; label: string; locked?: boolean }[] = [
  { id: "name", label: "Name", locked: true },
  { id: "docType", label: "Document Type" },
  { id: "category", label: "Category" },
  { id: "uploaded", label: "Uploaded" },
  { id: "status", label: "Status" },
  { id: "actions", label: "Actions", locked: true },
]

const DEFAULT_VISIBLE_COLUMNS: Set<ColumnId> = new Set([
  "name", "docType", "category", "uploaded", "status", "actions",
])

const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  "Strategy & Market Research": { bg: "rgba(59, 130, 246, 0.125)", text: "rgb(59, 130, 246)" },
  "Sales & Marketing": { bg: "rgba(245, 158, 11, 0.125)", text: "rgb(245, 158, 11)" },
  Finance: { bg: "rgba(16, 185, 129, 0.125)", text: "rgb(16, 185, 129)" },
  Interviews: { bg: "rgba(99, 102, 241, 0.125)", text: "rgb(99, 102, 241)" },
  Operations: { bg: "rgba(139, 92, 246, 0.125)", text: "rgb(139, 92, 246)" },
  "Product & Technology": { bg: "rgba(236, 72, 153, 0.125)", text: "rgb(236, 72, 153)" },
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
          { name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf", size: "3.02 MB", date: "Apr 9, 2026", badge: "auto" },
        ],
      },
      {
        id: "s2",
        name: "Competitor List",
        type: "optional",
        status: "uploaded",
        fileCount: 6,
        files: [
          { name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf", size: "239.8 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772501897516-ClinIntell_Competitors__1_.docx", size: "24.98 KB", date: "Apr 9, 2026", badge: "auto" },
          { name: "1772493048028-ClinIntell_Competitors.docx", size: "25.48 KB", date: "Apr 9, 2026", badge: "auto" },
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
          { name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx", size: "157.08 KB", date: "Apr 9, 2026", badge: "review" },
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

interface MissingRequirement {
  id: string
  name: string
  categoryId: string
  categoryTitle: string
}

function deriveMissingRequired(cats: CategorySection[]): MissingRequirement[] {
  const rows: MissingRequirement[] = []
  for (const cat of cats) {
    for (const req of cat.requirements) {
      if (req.type === "required" && req.status === "missing") {
        rows.push({
          id: req.id,
          name: req.name,
          categoryId: cat.id,
          categoryTitle: cat.title,
        })
      }
    }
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

function CircularProgress({ pct, size = 44 }: { pct: number; size?: number }) {
  const r = (size - 6) / 2
  const circumference = 2 * Math.PI * r
  const dashArray = (pct / 100) * circumference
  const color =
    pct === 100 ? "stroke-green-500" : pct >= 50 ? "stroke-amber-500" : "stroke-red-500"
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

function SegmentBar({ uploaded, missing, empty }: { uploaded: number; missing: number; empty: number }) {
  const total = uploaded + missing + empty
  if (total === 0) return <div className="h-1 w-full rounded-full bg-muted" />
  return (
    <div className="flex h-1 w-full gap-px rounded-full overflow-hidden">
      {uploaded > 0 && (
        <div className="bg-green-500 rounded-full" style={{ flex: uploaded }} />
      )}
      {missing > 0 && (
        <div className="bg-red-500 rounded-full" style={{ flex: missing }} />
      )}
      {empty > 0 && (
        <div className="bg-muted rounded-full" style={{ flex: empty }} />
      )}
    </div>
  )
}

// ─── Sidebar ────────────────────────────────────────────────────────────────

function CategorySidebar({
  activeFilter,
  onSelect,
  categories,
  totalFiles,
  uncatCount,
}: {
  activeFilter: string | null
  onSelect: (id: string | null) => void
  categories: CategorySection[]
  totalFiles: number
  uncatCount: number
}) {
  return (
    <aside className="w-[260px] shrink-0 border-r bg-card/50">
        <div className="p-3 space-y-0.5">
          {/* All Files */}
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
              activeFilter === null
                ? "bg-primary/10 text-primary border-l-2 border-primary font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">All Files</span>
            <span className="text-xs tabular-nums text-muted-foreground">{totalFiles}</span>
          </button>

          <Separator className="my-1.5" />

          {/* Category items */}
          {categories.map((cat) => {
            const isActive = activeFilter === cat.id
            const colors = CAT_COLORS[cat.title]
            const uploaded = cat.requirements.filter((r) => r.status === "uploaded").length
            const missing = cat.requirements.filter((r) => r.status === "missing").length
            const empty = cat.requirements.filter((r) => r.status === "empty").length
            const fileCount = cat.requirements.reduce(
              (sum, r) => sum + (r.files?.length ?? 0),
              0
            )

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelect(cat.id)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                  isActive
                    ? "bg-accent border-l-2 font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
                style={isActive && colors ? { borderColor: colors.text } : undefined}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: colors?.text ?? "#888" }}
                    />
                    <span className="truncate">{cat.title}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {cat.missingCount !== undefined && cat.missingCount > 0 && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">
                        {cat.missingCount}
                      </span>
                    )}
                    {cat.isComplete && (
                      <CircleCheck className="h-4 w-4 text-green-500" />
                    )}
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {fileCount}
                    </span>
                  </div>
                </div>

                {/* Segment bar */}
                <div className="mt-2">
                  <SegmentBar uploaded={uploaded} missing={missing} empty={empty} />
                </div>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {cat.requiredLabel}
                </p>
              </button>
            )
          })}

          <Separator className="my-1.5" />

          {/* Uncategorized */}
          <button
            type="button"
            onClick={() => onSelect("uncategorized")}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
              activeFilter === "uncategorized"
                ? "bg-amber-500/10 text-amber-700 border-l-2 border-amber-500 font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <FileQuestion className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">Uncategorized</span>
            <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-700 border-amber-500/30">
              {uncatCount}
            </Badge>
          </button>
        </div>
    </aside>
  )
}

// ─── KPI Strip ──────────────────────────────────────────────────────────────

function KpiStrip({
  categories,
  reviewCount,
  uncatCount,
}: {
  categories: CategorySection[]
  reviewCount: number
  uncatCount: number
}) {
  const requiredTotal = categories.reduce(
    (sum, cat) => sum + cat.requirements.filter((r) => r.type === "required").length,
    0,
  )
  const requiredUploaded = categories.reduce(
    (sum, cat) =>
      sum + cat.requirements.filter((r) => r.type === "required" && r.status === "uploaded").length,
    0,
  )
  const requiredMissing = requiredTotal - requiredUploaded
  const overallPct = requiredTotal === 0 ? 100 : Math.round((requiredUploaded / requiredTotal) * 100)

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

      {/* Required Documents */}
      <div className="rounded-xl border bg-card p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Required</p>
          <AlertCircle className="h-4 w-4 text-red-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
          {requiredUploaded}<span className="text-base font-normal text-muted-foreground"> / {requiredTotal}</span>
        </p>
        <div className="mt-auto pt-1">
          <SegmentBar uploaded={requiredUploaded} missing={requiredMissing} empty={0} />
          <p className="mt-1 text-[10px] text-red-500 font-medium">{requiredMissing} missing</p>
        </div>
      </div>

      {/* Needs Review */}
      <div className="rounded-xl border bg-card p-4 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Needs Review</p>
          <TriangleAlert className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{reviewCount}</p>
        <p className="mt-auto pt-1 text-[10px] text-muted-foreground">Documents awaiting review</p>
      </div>

      {/* Uncategorized */}
      <div className="rounded-xl border bg-card p-4 flex flex-col justify-between border-amber-500/30">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Uncategorized</p>
          <FileQuestion className="h-4 w-4 text-amber-500" />
        </div>
        <p className="mt-1 text-2xl font-bold tabular-nums text-amber-600">{uncatCount}</p>
        <p className="mt-auto pt-1 text-[10px] text-muted-foreground">Files need sorting</p>
      </div>
    </div>
  )
}

// ─── Missing Required Panel ─────────────────────────────────────────────────

function MissingRequirementsPanel({
  items,
  showCategory,
}: {
  items: MissingRequirement[]
  showCategory: boolean
}) {
  const [open, setOpen] = useState(true)
  if (items.length === 0) return null

  return (
    <div className="rounded-xl border border-red-500/30 bg-red-500/5 overflow-hidden mb-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-red-500/10 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 text-left">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-500/15">
            <AlertCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-red-700">
              {items.length} Required Document{items.length === 1 ? "" : "s"} Missing
            </p>
            <p className="text-xs text-red-600/80">
              Click to toggle &middot; Upload these to complete the data room
            </p>
          </div>
        </div>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-red-600 transition-transform shrink-0",
            !open && "-rotate-90"
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
      <div className="border-t border-red-500/20 bg-background/40">
        <ul className="divide-y divide-red-500/10">
          {items.map((item) => {
            const colors = CAT_COLORS[item.categoryTitle]
            return (
              <li
                key={`${item.categoryId}-${item.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-500/[0.03] transition-colors"
              >
                <Circle className="h-4 w-4 text-red-500 shrink-0" aria-hidden="true" />
                <div className="flex-1 min-w-0 flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-foreground">
                    {item.name}
                  </span>
                  <span className="inline-flex items-center rounded-full border px-1.5 py-0 text-[10px] font-semibold bg-red-500/10 text-red-700 border-red-500/30">
                    Required
                  </span>
                  {showCategory && colors && (
                    <span
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium"
                      style={{ backgroundColor: colors.bg, color: colors.text }}
                    >
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{ backgroundColor: colors.text }}
                      />
                      {item.categoryTitle}
                    </span>
                  )}
                </div>
                <Button size="sm" variant="outline" className="h-7 gap-1.5 shrink-0">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Upload
                </Button>
              </li>
            )
          })}
        </ul>
      </div>
      )}
    </div>
  )
}

// ─── Document Table ─────────────────────────────────────────────────────────

function DocumentTable({
  rows,
  visibleColumns,
  categories,
  onMoveFile,
}: {
  rows: FlatFileRow[]
  visibleColumns: Set<ColumnId>
  categories: CategorySection[]
  onMoveFile: (fileName: string, fromCategoryId: string, toCategoryId: string) => void
}) {
  const colCount = visibleColumns.size
  return (
    <div className="flex flex-col overflow-hidden">
      <div className="relative overflow-auto max-h-[600px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b">
            <tr>
              {visibleColumns.has("name") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground w-[40%]">Name</th>
              )}
              {visibleColumns.has("docType") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground">Document Type</th>
              )}
              {visibleColumns.has("category") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground">Category</th>
              )}
              {visibleColumns.has("uploaded") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground whitespace-nowrap">Uploaded</th>
              )}
              {visibleColumns.has("status") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground w-[80px]">Status</th>
              )}
              {visibleColumns.has("actions") && (
                <th className="h-11 px-4 text-center font-medium text-muted-foreground w-[72px]">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {rows.map((row, i) => (
              <DocumentRow key={i} row={row} visibleColumns={visibleColumns} categories={categories} onMoveFile={onMoveFile} />
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={colCount} className="p-12 text-center text-muted-foreground">
                  No files match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function DocumentRow({
  row,
  visibleColumns,
  categories,
  onMoveFile,
}: {
  row: FlatFileRow
  visibleColumns: Set<ColumnId>
  categories: CategorySection[]
  onMoveFile: (fileName: string, fromCategoryId: string, toCategoryId: string) => void
}) {
  const isUncategorized = row.categoryTitle === null
  const catColors = row.categoryTitle ? CAT_COLORS[row.categoryTitle] : null
  const ext = row.name.split(".").pop()?.toLowerCase() ?? ""
  const currentCategoryId = row.categoryId ?? "uncategorized"

  return (
    <tr
      className={cn(
        "border-b transition-colors group cursor-pointer",
        "hover:bg-muted/40",
        isUncategorized && "bg-amber-500/[0.03]",
        row.isRequired && "border-l-2 border-l-red-500"
      )}
    >
      {/* Name */}
      {visibleColumns.has("name") && (
        <td className="p-4 align-middle">
          <div className="flex items-center gap-3 min-w-0">
            <FileIcon name={row.name} />
            <div className="min-w-0 flex-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <p className="font-mono text-xs truncate max-w-[320px] text-foreground">
                    {row.name}
                  </p>
                </TooltipTrigger>
                <TooltipContent side="top" className="max-w-md">
                  <p className="font-mono text-xs break-all">{row.name}</p>
                </TooltipContent>
              </Tooltip>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {ext.toUpperCase()} &middot; {row.size}
              </p>
            </div>
            {row.badge === "review" && (
              <span className="shrink-0 flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium bg-amber-500/10 text-amber-700 border-amber-500/30">
                <TriangleAlert className="h-3 w-3" />
                Review
              </span>
            )}
            {row.badge === "auto" && (
              <span className="shrink-0 flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium bg-violet-500/10 text-violet-700 border-violet-500/30">
                <Sparkles className="h-3 w-3" />
                Auto
              </span>
            )}
          </div>
        </td>
      )}

      {/* Document Type */}
      {visibleColumns.has("docType") && (
        <td className="p-4 align-middle">
          {row.docType ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm">{row.docType}</span>
              {row.isRequired && (
                <span className="inline-flex items-center rounded-full border px-1.5 py-0 text-[10px] font-semibold bg-red-500/10 text-red-700 border-red-500/30">
                  Required
                </span>
              )}
            </div>
          ) : (
            <span className="text-muted-foreground text-xs italic">—</span>
          )}
        </td>
      )}

      {/* Category */}
      {visibleColumns.has("category") && (
        <td className="p-4 align-middle">
          {catColors && row.categoryTitle ? (
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium"
              style={{ backgroundColor: catColors.bg, color: catColors.text }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: catColors.text }}
              />
              {row.categoryTitle}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-dashed border-amber-400 bg-amber-500/5 text-amber-600">
              <FileQuestion className="h-3 w-3" />
              Uncategorized
            </span>
          )}
        </td>
      )}

      {/* Uploaded */}
      {visibleColumns.has("uploaded") && (
        <td className="p-4 align-middle text-muted-foreground text-sm whitespace-nowrap">{row.date}</td>
      )}

      {/* Status */}
      {visibleColumns.has("status") && (
        <td className="p-4 align-middle">
          <span className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold bg-green-500/10 text-green-700 border-green-500/30">
            Current
          </span>
        </td>
      )}

      {/* Actions */}
      {visibleColumns.has("actions") && (
        <td className="p-4 align-middle text-center w-[72px]">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem>
                <Eye className="mr-2 h-4 w-4" />
                View file
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Download className="mr-2 h-4 w-4" />
                Download
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Tags className="mr-2 h-4 w-4" />
                  Change category
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-52">
                  {categories.map((cat) => (
                    <DropdownMenuItem
                      key={cat.id}
                      disabled={currentCategoryId === cat.id}
                      onSelect={() => onMoveFile(row.name, currentCategoryId, cat.id)}
                    >
                      <span
                        className="mr-2 h-2 w-2 rounded-full shrink-0 inline-block"
                        style={{ backgroundColor: CAT_COLORS[cat.title]?.text ?? "#888" }}
                      />
                      {cat.title}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    disabled={currentCategoryId === "uncategorized"}
                    onSelect={() => onMoveFile(row.name, currentCategoryId, "uncategorized")}
                  >
                    <FileQuestion className="mr-2 h-4 w-4 text-amber-500" />
                    Uncategorized
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              {!isUncategorized && (
                <DropdownMenuItem>
                  <Wand className="mr-2 h-4 w-4" />
                  Extract evidence
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive focus:text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </td>
      )}
    </tr>
  )
}

// ─── Main Page Component ────────────────────────────────────────────────────

export function DataRoomPage() {
  const [darkMode, setDarkMode] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<"companies" | "assessments">(
    "companies"
  )
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null)
  const [visibleColumns, setVisibleColumns] = useState<Set<ColumnId>>(
    () => new Set(DEFAULT_VISIBLE_COLUMNS)
  )

  // ── File data lifted into state so moves re-render the UI ───────────────
  const [categories, setCategories] = useState<CategorySection[]>(CATEGORIES)
  const [uncategorizedFiles, setUncategorizedFiles] =
    useState<FileItem[]>(UNCATEGORIZED_FILES)

  const toggleColumn = (id: ColumnId) => {
    setVisibleColumns((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  // Derived data (recomputes when categories / uncategorizedFiles change)
  const allFiles = useMemo(
    () => flattenFiles(categories, uncategorizedFiles),
    [categories, uncategorizedFiles],
  )
  const missingRequired = useMemo(
    () => deriveMissingRequired(categories),
    [categories],
  )
  const totalFiles = allFiles.length
  const reviewCount = useMemo(
    () => allFiles.filter((f) => f.badge === "review").length,
    [allFiles],
  )
  const uncatCount = uncategorizedFiles.length

  const filteredFiles = useMemo(() => {
    if (categoryFilter === null) return allFiles
    if (categoryFilter === "uncategorized")
      return allFiles.filter((f) => f.categoryId === null)
    return allFiles.filter((f) => f.categoryId === categoryFilter)
  }, [categoryFilter, allFiles])

  // ── Move a file from one category (or "uncategorized") to another ───────
  const moveFile = useCallback(
    (fileName: string, fromCategoryId: string, toCategoryId: string) => {
      if (fromCategoryId === toCategoryId) return

      // Extract the file from its source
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
            return {
              ...cat,
              requirements: cat.requirements.map((req) => {
                if (!req.files?.some((f) => f.name === fileName)) return req
                const nextFiles = req.files.filter((f) => f.name !== fileName)
                const willBeEmpty = nextFiles.length === 0
                return {
                  ...req,
                  files: nextFiles,
                  status:
                    willBeEmpty && req.type === "required"
                      ? "missing"
                      : req.status,
                }
              }),
            }
          }),
        )
      }

      if (!movedFile) return
      const fileToMove = movedFile

      // Insert into destination
      let toCategoryTitle = "Uncategorized"
      if (toCategoryId === "uncategorized") {
        setUncategorizedFiles((prev) => [...prev, fileToMove])
      } else {
        const destCat = categories.find((c) => c.id === toCategoryId)
        if (destCat) toCategoryTitle = destCat.title
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id !== toCategoryId) return cat
            const firstReq = cat.requirements[0]
            if (!firstReq) return cat
            return {
              ...cat,
              requirements: cat.requirements.map((req, idx) => {
                if (idx !== 0) return req
                const nextFiles = [...(req.files ?? []), fileToMove]
                return {
                  ...req,
                  files: nextFiles,
                  status: req.status === "missing" ? "uploaded" : req.status,
                }
              }),
            }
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

  return (
    <TooltipProvider delayDuration={300}>
      <div className={cn("min-h-screen bg-background text-foreground")}>
        {/* ── Sticky Header ─────────────────────────────────────────────── */}
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur-sm shadow-sm">
          <div className="mx-auto max-w-[1400px] flex items-center gap-2 px-4 sm:px-6 h-14">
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
              {/* Dark mode toggle */}
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>

              {/* Notification bell */}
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

              {/* User dropdown */}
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
          <div className="mx-auto max-w-[1400px] px-6">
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
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6">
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

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Findings
                <Badge variant="secondary" className="ml-0.5 text-[10px]">16</Badge>
              </Button>

              <Button variant="outline" size="sm" className="gap-1.5">
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                New Folder
              </Button>

              <Button variant="outline" size="sm" className="gap-1.5">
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

              <Button size="sm" className="gap-1.5">
                <Upload className="h-4 w-4" aria-hidden="true" />
                Upload Files
              </Button>
            </div>
          </div>

          {/* KPI Strip */}
          <div className="mt-5">
            <KpiStrip
              categories={categories}
              reviewCount={reviewCount}
              uncatCount={uncatCount}
            />
          </div>

          {/* Search + Filter bar */}
          <div className="mt-4 flex items-center gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Search files..."
                className="pl-9 h-8 text-sm"
                aria-label="Search files"
              />
            </div>
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
              <Filter className="h-4 w-4" aria-hidden="true" />
              Filters
              <Badge variant="secondary" className="ml-0.5 text-[10px]">1</Badge>
            </Button>

            {/* Column visibility picker */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {COLUMN_DEFS.map((col) => (
                  <DropdownMenuItem
                    key={col.id}
                    disabled={col.locked}
                    onSelect={(e) => {
                      e.preventDefault()
                      if (!col.locked) toggleColumn(col.id)
                    }}
                    className="justify-between"
                  >
                    {col.label}
                    {visibleColumns.has(col.id) && (
                      <Check className="h-4 w-4 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Sidebar + Table */}
          <div className="mt-4 flex gap-0 rounded-xl border bg-card/30 overflow-hidden">
            <CategorySidebar
              activeFilter={categoryFilter}
              onSelect={setCategoryFilter}
              categories={categories}
              totalFiles={totalFiles}
              uncatCount={uncatCount}
            />
            <div className="flex-1 min-w-0 p-4">
              {categoryFilter !== "uncategorized" && (
                <MissingRequirementsPanel
                  items={
                    categoryFilter === null
                      ? missingRequired
                      : missingRequired.filter((r) => r.categoryId === categoryFilter)
                  }
                  showCategory={categoryFilter === null}
                />
              )}
              <DocumentTable
                rows={filteredFiles}
                visibleColumns={visibleColumns}
                categories={categories}
                onMoveFile={moveFile}
              />
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
