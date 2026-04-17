"use client"

import React, { useState, useMemo, useCallback, type DragEvent } from "react"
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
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
  Trash2,
  MoreHorizontal,
  AlertCircle,
  Circle,
  Layers,
  SlidersHorizontal,
  Check,
  GripVertical,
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
  findings?: Finding[]
  docType: string
  isRequired: boolean
  categoryId: string | null
  categoryTitle: string | null
}

type ColumnId = "name" | "docType" | "category" | "uploaded" | "requirement" | "actions"

const COLUMN_DEFS: { id: ColumnId; label: string; locked?: boolean }[] = [
  { id: "name", label: "Name", locked: true },
  { id: "docType", label: "Document Type" },
  { id: "category", label: "Category" },
  { id: "uploaded", label: "Uploaded" },
  { id: "requirement", label: "Requirement" },
  { id: "actions", label: "Actions", locked: true },
]

const DEFAULT_VISIBLE_COLUMNS: Set<ColumnId> = new Set([
  "name", "docType", "category", "uploaded", "requirement", "actions",
])

const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  "Strategy & Market Research": { bg: "rgba(59, 130, 246, 0.125)", text: "rgb(59, 130, 246)" },
  "Sales & Marketing": { bg: "rgba(245, 158, 11, 0.125)", text: "rgb(245, 158, 11)" },
  Finance: { bg: "rgba(16, 185, 129, 0.125)", text: "rgb(16, 185, 129)" },
  Interviews: { bg: "rgba(99, 102, 241, 0.125)", text: "rgb(99, 102, 241)" },
  Operations: { bg: "rgba(139, 92, 246, 0.125)", text: "rgb(139, 92, 246)" },
  "Product & Technology": { bg: "rgba(236, 72, 153, 0.125)", text: "rgb(236, 72, 153)" },
  Access: { bg: "rgba(107, 114, 128, 0.125)", text: "rgb(107, 114, 128)" },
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
  reviewCount,
  uncatCount,
  onMoveFile,
  isDragging,
  dropTarget,
  onDropTargetChange,
}: {
  activeFilter: string | null
  onSelect: (id: string | null) => void
  categories: CategorySection[]
  totalFiles: number
  reviewCount: number
  uncatCount: number
  onMoveFile: (fileName: string, fromCategoryId: string, toCategoryId: string, targetReqId?: string) => void
  isDragging: boolean
  dropTarget: string | null
  onDropTargetChange: (id: string | null) => void
}) {
  const [expandedCatId, setExpandedCatId] = useState<string | null>(null)
  const hoverTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleDragOver = (e: DragEvent<HTMLElement>, targetId: string) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
    onDropTargetChange(targetId)
  }

  const handleCatDragEnter = (catId: string) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    hoverTimerRef.current = setTimeout(() => setExpandedCatId(catId), 300)
  }

  const handleCatDragLeave = (e: DragEvent<HTMLElement>, catId: string) => {
    const related = e.relatedTarget as Node | null
    const container = e.currentTarget
    if (related && container.contains(related)) return
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    if (expandedCatId === catId) setExpandedCatId(null)
    onDropTargetChange(null)
  }

  const handleDragLeave = () => onDropTargetChange(null)

  const handleDrop = (e: DragEvent<HTMLElement>, targetId: string, reqId?: string) => {
    e.preventDefault()
    e.stopPropagation()
    onDropTargetChange(null)
    setExpandedCatId(null)
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    const fileName = e.dataTransfer.getData("text/x-filename")
    const fromId = e.dataTransfer.getData("text/x-category-id")
    if (!fileName || (fromId === targetId && !reqId)) return
    onMoveFile(fileName, fromId, targetId, reqId)
  }

  // Collapse expanded category when drag ends
  React.useEffect(() => {
    if (!isDragging) {
      setExpandedCatId(null)
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current)
    }
  }, [isDragging])

  return (
    <aside className={cn("w-[260px] shrink-0 border-r bg-card/50 transition-colors", isDragging && "bg-primary/[0.03]")}>
        <div className="p-3 space-y-0.5">
          {/* Drop hint banner */}
          {isDragging && (
            <div className="flex items-center gap-2 rounded-lg border border-dashed border-primary/40 bg-primary/5 px-3 py-2 mb-1 animate-pulse">
              <Upload className="h-3.5 w-3.5 text-primary shrink-0" />
              <p className="text-xs text-primary font-medium">Drop here to change category</p>
            </div>
          )}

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
            const isDrop = dropTarget === cat.id
            const isExpanded = isDragging && expandedCatId === cat.id
            const colors = CAT_COLORS[cat.title]
            const uploaded = cat.requirements.filter((r) => r.status === "uploaded").length
            const missing = cat.requirements.filter((r) => r.status === "missing").length
            const empty = cat.requirements.filter((r) => r.status === "empty").length
            const fileCount = cat.requirements.reduce(
              (sum, r) => sum + (r.files?.length ?? 0),
              0
            )

            return (
              <div
                key={cat.id}
                onDragOver={(e) => handleDragOver(e, cat.id)}
                onDragEnter={() => handleCatDragEnter(cat.id)}
                onDragLeave={(e) => handleCatDragLeave(e, cat.id)}
                onDrop={(e) => handleDrop(e, cat.id)}
                className={cn(
                  "rounded-lg transition-all",
                  isDrop && !isExpanded && "ring-2 ring-primary bg-primary/10 scale-[1.02]",
                  isDragging && !isDrop && !isExpanded && "border border-dashed border-primary/30",
                  isExpanded && "ring-2 ring-primary/50 bg-primary/5",
                )}
              >
                <button
                  type="button"
                  onClick={() => onSelect(cat.id)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer",
                    isActive
                      ? "bg-accent border-l-2 font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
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

                  {!isExpanded && (
                    <>
                      <div className="mt-2">
                        <SegmentBar uploaded={uploaded} missing={missing} empty={empty} />
                      </div>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {cat.requiredLabel}
                      </p>
                    </>
                  )}
                </button>

                {/* Expanded requirement slots during drag */}
                {isExpanded && (
                  <div className="px-2 pb-2 space-y-1">
                    {cat.requirements.map((req) => {
                      const isReqDrop = dropTarget === `${cat.id}:${req.id}`
                      return (
                        <div
                          key={req.id}
                          onDragOver={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            e.dataTransfer.dropEffect = "move"
                            onDropTargetChange(`${cat.id}:${req.id}`)
                          }}
                          onDragLeave={(e) => {
                            e.stopPropagation()
                            onDropTargetChange(cat.id)
                          }}
                          onDrop={(e) => handleDrop(e, cat.id, req.id)}
                          className={cn(
                            "flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs transition-all border border-dashed",
                            isReqDrop
                              ? "border-primary bg-primary/10 ring-1 ring-primary/50 scale-[1.02]"
                              : "border-muted-foreground/20 hover:border-primary/40",
                          )}
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FileText className="h-3 w-3 shrink-0 text-muted-foreground" />
                            <span className="truncate text-foreground">{req.name}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className={cn(
                              "rounded-full px-1.5 py-0 text-[9px] font-semibold border",
                              req.type === "required"
                                ? "bg-red-500/10 text-red-700 border-red-500/30"
                                : "bg-muted text-muted-foreground border-transparent",
                            )}>
                              {req.type === "required" ? "Req" : "Opt"}
                            </span>
                            <span className="text-[9px] tabular-nums text-muted-foreground">
                              {req.files?.length ?? 0}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

          <Separator className="my-1.5" />

          {/* Needs Review */}
          <button
            type="button"
            onClick={() => onSelect(activeFilter === "review" ? null : "review")}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
              activeFilter === "review"
                ? "bg-amber-500/10 text-amber-700 border-l-2 border-amber-500 font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <TriangleAlert className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">Needs Review</span>
            <Badge variant="secondary" className="text-[10px] bg-amber-500/10 text-amber-700 border-amber-500/30">
              {reviewCount}
            </Badge>
          </button>

          {/* Uncategorized */}
          <button
            type="button"
            onClick={() => onSelect(activeFilter === "uncategorized" ? null : "uncategorized")}
            onDragOver={(e) => handleDragOver(e, "uncategorized")}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, "uncategorized")}
            className={cn(
              "w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer",
              activeFilter === "uncategorized"
                ? "bg-amber-500/10 text-amber-700 border-l-2 border-amber-500 font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
              dropTarget === "uncategorized" && "ring-2 ring-amber-500 bg-amber-500/10 scale-[1.02]",
              isDragging && dropTarget !== "uncategorized" && "border border-dashed border-primary/30",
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
  totalFiles,
  totalFindings,
  filesWithFindings,
  reviewCount,
  uncatCount,
  activeFilter,
  onFilter,
  onOpenAllFindings,
}: {
  categories: CategorySection[]
  totalFiles: number
  totalFindings: number
  filesWithFindings: number
  reviewCount: number
  uncatCount: number
  activeFilter: string | null
  onFilter: (id: string | null) => void
  onOpenAllFindings: () => void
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
        onClick={onOpenAllFindings}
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
  onToggleRequirement,
  onOpenFindings,
  draggedFile,
  onDraggedFileChange,
  dropTarget,
}: {
  rows: FlatFileRow[]
  visibleColumns: Set<ColumnId>
  categories: CategorySection[]
  onMoveFile: (fileName: string, fromCategoryId: string, toCategoryId: string, targetReqId?: string) => void
  onToggleRequirement: (fileName: string, categoryId: string | null) => void
  onOpenFindings: (row: FlatFileRow) => void
  draggedFile: string | null
  onDraggedFileChange: (fileName: string | null) => void
  dropTarget: string | null
}) {
  const colCount = visibleColumns.size
  return (
    <div className="flex flex-col overflow-hidden">
      <div className="relative overflow-y-auto overflow-x-hidden max-h-[600px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b">
            <tr>
              {visibleColumns.has("name") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground">Name</th>
              )}
              {visibleColumns.has("docType") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground whitespace-nowrap">Document Type</th>
              )}
              {visibleColumns.has("category") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground whitespace-nowrap">Category</th>
              )}
              {visibleColumns.has("uploaded") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground whitespace-nowrap">Uploaded</th>
              )}
              {visibleColumns.has("requirement") && (
                <th className="h-11 px-4 text-left font-medium text-muted-foreground whitespace-nowrap">Requirement</th>
              )}
              {visibleColumns.has("actions") && (
                <th className="h-11 px-3 text-center font-medium text-muted-foreground whitespace-nowrap">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {rows.map((row, i) => (
              <DocumentRow
                key={i}
                row={row}
                visibleColumns={visibleColumns}
                categories={categories}
                onMoveFile={onMoveFile}
                onToggleRequirement={onToggleRequirement}
                onOpenFindings={onOpenFindings}
                isDragging={draggedFile === row.name}
                onDraggedFileChange={onDraggedFileChange}
                dropTarget={dropTarget}
              />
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
  onToggleRequirement,
  onOpenFindings,
  isDragging,
  onDraggedFileChange,
  dropTarget,
}: {
  row: FlatFileRow
  visibleColumns: Set<ColumnId>
  categories: CategorySection[]
  onMoveFile: (fileName: string, fromCategoryId: string, toCategoryId: string, targetReqId?: string) => void
  onToggleRequirement: (fileName: string, categoryId: string | null) => void
  onOpenFindings: (row: FlatFileRow) => void
  isDragging: boolean
  onDraggedFileChange: (fileName: string | null) => void
  dropTarget: string | null
}) {
  const isUncategorized = row.categoryTitle === null
  const catColors = row.categoryTitle ? CAT_COLORS[row.categoryTitle] : null
  const ext = row.name.split(".").pop()?.toLowerCase() ?? ""
  const currentCategoryId = row.categoryId ?? "uncategorized"

  // Resolve the category tag to show: preview target while dragging, or current
  const previewCat = isDragging && dropTarget && dropTarget !== currentCategoryId
    ? categories.find((c) => c.id === dropTarget)
    : null
  const showCatTitle = previewCat ? previewCat.title : row.categoryTitle
  const showCatColors = previewCat
    ? CAT_COLORS[previewCat.title] ?? null
    : catColors
  const showUncategorized = isDragging && dropTarget === "uncategorized" && currentCategoryId !== "uncategorized"
  const isPreview = previewCat !== null || showUncategorized

  const handleDragStart = (e: DragEvent<HTMLTableRowElement>) => {
    e.dataTransfer.setData("text/x-filename", row.name)
    e.dataTransfer.setData("text/x-category-id", currentCategoryId)
    e.dataTransfer.effectAllowed = "move"
    onDraggedFileChange(row.name)
  }

  const handleDragEnd = () => onDraggedFileChange(null)

  return (
    <tr
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={cn(
        "border-b transition-colors group cursor-grab active:cursor-grabbing",
        "hover:bg-muted/40",
        isDragging && "opacity-50",
        isUncategorized && !isDragging && "bg-amber-500/[0.03]",
        row.isRequired && "border-l-2 border-l-red-500"
      )}
    >
      {/* Name */}
      {visibleColumns.has("name") && (
        <td className="p-4 align-middle">
          <div className="flex items-center gap-3 min-w-0">
            <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" aria-hidden="true" />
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
            {row.findings && row.findings.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenFindings(row)}
                className="shrink-0 flex h-5 items-center gap-1 rounded-full border px-1.5 text-[10px] font-medium cursor-pointer transition-colors bg-violet-500/10 text-violet-700 border-violet-500/30 hover:bg-violet-500/20"
              >
                <Sparkles className="h-3 w-3" />
                Findings
              </button>
            )}
          </div>
        </td>
      )}

      {/* Document Type */}
      {visibleColumns.has("docType") && (
        <td className="p-4 align-middle">
          {row.docType ? (
            <span className="text-sm">{row.docType}</span>
          ) : (
            <span className="text-muted-foreground text-xs italic">—</span>
          )}
        </td>
      )}

      {/* Category */}
      {visibleColumns.has("category") && (
        <td className="p-4 align-middle">
          {showUncategorized ? (
            <span className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border border-dashed border-amber-400 bg-amber-500/5 text-amber-600",
              isPreview && "ring-2 ring-primary/50 animate-pulse",
            )}>
              <FileQuestion className="h-3 w-3" />
              Uncategorized
            </span>
          ) : showCatColors && showCatTitle ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                isPreview && "ring-2 ring-primary/50 scale-105",
              )}
              style={{ backgroundColor: showCatColors.bg, color: showCatColors.text }}
            >
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: showCatColors.text }}
              />
              {showCatTitle}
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

      {/* Requirement */}
      {visibleColumns.has("requirement") && (
        <td className="p-4 align-middle">
          <button
            type="button"
            onClick={() => onToggleRequirement(row.name, row.categoryId)}
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer transition-colors",
              row.isRequired
                ? "bg-red-500/10 text-red-700 border-red-500/30 hover:bg-red-500/20"
                : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            {row.isRequired ? "Required" : "Optional"}
          </button>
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

  // ── Drag-and-drop state (shared between sidebar + table) ────────────────
  const [draggedFile, setDraggedFile] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)

  // ── Findings modal state ────────────────────────────────────────────────
  const [findingsRow, setFindingsRow] = useState<FlatFileRow | null>(null)
  const [allFindingsOpen, setAllFindingsOpen] = useState(false)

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
  const totalFindings = useMemo(
    () => allFiles.reduce((sum, f) => sum + (f.findings?.length ?? 0), 0),
    [allFiles],
  )
  const filesWithFindings = useMemo(
    () => allFiles.filter((f) => f.findings && f.findings.length > 0).length,
    [allFiles],
  )

  const filteredFiles = useMemo(() => {
    if (categoryFilter === null) return allFiles
    if (categoryFilter === "uncategorized")
      return allFiles.filter((f) => f.categoryId === null)
    if (categoryFilter === "review")
      return allFiles.filter((f) => f.badge === "review")
    return allFiles.filter((f) => f.categoryId === categoryFilter)
  }, [categoryFilter, allFiles])

  // ── Move a file from one category (or "uncategorized") to another ───────
  const moveFile = useCallback(
    (fileName: string, fromCategoryId: string, toCategoryId: string, targetReqId?: string) => {
      if (fromCategoryId === toCategoryId && !targetReqId) return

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
            const targetIdx = targetReqId
              ? cat.requirements.findIndex((r) => r.id === targetReqId)
              : 0
            if (targetIdx < 0 || !cat.requirements[targetIdx]) return cat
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

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="gap-1.5">
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Findings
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
              totalFiles={totalFiles}
              totalFindings={totalFindings}
              filesWithFindings={filesWithFindings}
              reviewCount={reviewCount}
              uncatCount={uncatCount}
              activeFilter={categoryFilter}
              onFilter={setCategoryFilter}
              onOpenAllFindings={() => setAllFindingsOpen(true)}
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
              reviewCount={reviewCount}
              uncatCount={uncatCount}
              onMoveFile={moveFile}
              isDragging={draggedFile !== null}
              dropTarget={dropTarget}
              onDropTargetChange={setDropTarget}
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
                onToggleRequirement={toggleRequirement}
                onOpenFindings={setFindingsRow}
                draggedFile={draggedFile}
                onDraggedFileChange={setDraggedFile}
                dropTarget={dropTarget}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Findings Modal */}
      <Dialog open={findingsRow !== null} onOpenChange={(open) => !open && setFindingsRow(null)}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-violet-600" />
              Findings
            </DialogTitle>
            {findingsRow && (
              <p className="text-xs text-muted-foreground font-mono truncate">
                {findingsRow.name}
              </p>
            )}
          </DialogHeader>
          {findingsRow?.findings && findingsRow.findings.length > 0 ? (
            <ul className="space-y-3 mt-2">
              {findingsRow.findings.map((f) => {
                const sev = {
                  info: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-700", label: "Info" },
                  warning: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-700", label: "Warning" },
                  critical: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-700", label: "Critical" },
                }[f.severity]
                return (
                  <li key={f.id} className="rounded-lg border p-3 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground">{f.title}</p>
                      <span className={cn(
                        "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0",
                        sev.bg, sev.border, sev.text,
                      )}>
                        {sev.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{f.excerpt}</p>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground py-4 text-center">No findings for this file.</p>
          )}
        </DialogContent>
      </Dialog>

      {/* All Findings Modal */}
      <Dialog open={allFindingsOpen} onOpenChange={setAllFindingsOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-violet-600" />
              All Findings
            </DialogTitle>
            <p className="text-xs text-muted-foreground">
              {totalFindings} findings across {filesWithFindings} files
            </p>
          </DialogHeader>
          <div className="mt-2 space-y-4">
            {allFiles
              .filter((f) => f.findings && f.findings.length > 0)
              .map((file) => (
                <div key={file.name} className="space-y-2">
                  <p className="text-xs font-mono text-muted-foreground truncate">{file.name}</p>
                  <ul className="space-y-2">
                    {file.findings!.map((f) => {
                      const sev = {
                        info: { bg: "bg-blue-500/10", border: "border-blue-500/30", text: "text-blue-700", label: "Info" },
                        warning: { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-700", label: "Warning" },
                        critical: { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-700", label: "Critical" },
                      }[f.severity]
                      return (
                        <li key={f.id} className="rounded-lg border p-3 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-foreground">{f.title}</p>
                            <span className={cn(
                              "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold shrink-0",
                              sev.bg, sev.border, sev.text,
                            )}>
                              {sev.label}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{f.excerpt}</p>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}
