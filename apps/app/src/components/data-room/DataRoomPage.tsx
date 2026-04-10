"use client"

import { useState } from "react"
import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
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
  Check,
  Circle,
  GripVertical,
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
  strokeColor: string
  textColor: string
  missingCount?: number
  requiredLabel: string
  isComplete?: boolean
  borderColor?: string
  requirements: RequirementItem[]
}

interface TableRowData {
  name: string
  docType: string | null
  isRequired: boolean
  category: string | null
  badge: "auto" | "review" | "none"
  evidence: number | null
  size: string
  hasRedBorder: boolean
  statusCompleted: boolean
}

const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  "Strategy & Market Research": { bg: "rgba(59, 130, 246, 0.125)", text: "rgb(59, 130, 246)" },
  "Sales & Marketing": { bg: "rgba(245, 158, 11, 0.125)", text: "rgb(245, 158, 11)" },
  "Finance": { bg: "rgba(16, 185, 129, 0.125)", text: "rgb(16, 185, 129)" },
  "Interviews": { bg: "rgba(99, 102, 241, 0.125)", text: "rgb(99, 102, 241)" },
  "Operations": { bg: "rgba(139, 92, 246, 0.125)", text: "rgb(139, 92, 246)" },
  "Product & Technology": { bg: "rgba(236, 72, 153, 0.125)", text: "rgb(236, 72, 153)" },
}

// ─── Mock Data ──────────────────────────────────────────────────────────────

const CATEGORIES: CategorySection[] = [
  {
    id: "strategy",
    title: "Strategy & Market Research",
    pct: 100,
    strokeColor: "stroke-yellow-600",
    textColor: "text-yellow-600",
    requiredLabel: "0/0 required · 3/3 optional",
    requirements: [
      {
        id: "s1",
        name: "Strategic Planning Documentation",
        type: "optional",
        status: "uploaded",
        fileCount: 1,
        files: [
          {
            name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf",
            size: "3.02 MB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "s2",
        name: "Competitor List",
        type: "optional",
        status: "uploaded",
        fileCount: 6,
        files: [
          {
            name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf",
            size: "239.8 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772501897516-ClinIntell_Competitors__1_.docx",
            size: "24.98 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772493048028-ClinIntell_Competitors.docx",
            size: "25.48 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf",
            size: "239.8 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772501897516-ClinIntell_Competitors__1_.docx",
            size: "24.98 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772493048028-ClinIntell_Competitors.docx",
            size: "25.48 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "s3",
        name: "Industry Reports",
        type: "optional",
        status: "uploaded",
        fileCount: 5,
        files: [
          {
            name: "1773174250453-ClinIntell-eBook-TransformingHospitalReimbursementRiskAdjustmentPerformance.pdf",
            size: "3.36 MB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773174235789-ClinIntell_-_eBook_-_Mastering_Clinical_Documentation_Improvement.pdf",
            size: "450.3 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773174197984-2024_WVU_Medicine_Article.pdf",
            size: "1.57 MB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773174250453-ClinIntell-eBook-TransformingHospitalReimbursementRiskAdjustmentPerformance.pdf",
            size: "3.36 MB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773174235789-ClinIntell_-_eBook_-_Mastering_Clinical_Documentation_Improvement.pdf",
            size: "450.3 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
    ],
  },
  {
    id: "finance",
    title: "Finance",
    pct: 50,
    strokeColor: "stroke-red-600",
    textColor: "text-red-600",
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
          {
            name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx",
            size: "157.08 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx",
            size: "157.08 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
        ],
      },
      {
        id: "f2",
        name: "Itemized Budget",
        type: "required",
        status: "missing",
      },
    ],
  },
  {
    id: "sales",
    title: "Sales & Marketing",
    pct: 43,
    strokeColor: "stroke-red-600",
    textColor: "text-red-600",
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
          {
            name: "1773174205853-2026.01_Prospect_Slide_TEMPLATE (1).pptx",
            size: "3.59 MB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf",
            size: "3.02 MB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1773174264484-Jan26_ClinIntell_Overview_Brochure.pdf",
            size: "4.61 MB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1773174180265-2024_Physicians_Point_of_View_-_ClinIntell_vs_Conventional_Tools.pdf",
            size: "1.31 MB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1773174205853-2026.01_Prospect_Slide_TEMPLATE (1).pptx",
            size: "3.59 MB",
            date: "Apr 9, 2026",
            badge: "review",
          },
        ],
      },
      {
        id: "sm2",
        name: "Sales Call Recordings",
        type: "required",
        status: "missing",
      },
      {
        id: "sm3",
        name: "Management KPIs",
        type: "required",
        status: "missing",
      },
      {
        id: "sm4",
        name: "Ideal Customer Profile",
        type: "required",
        status: "missing",
      },
      {
        id: "sm5",
        name: "Customer List with Details",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          {
            name: "1773174154303-Final_Version_of_BD_Last_12_Month_Data_with_URLs.xlsx",
            size: "549.62 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1773174154303-Final_Version_of_BD_Last_12_Month_Data_with_URLs.xlsx",
            size: "549.62 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
        ],
      },
      {
        id: "sm6",
        name: "Sales Pipeline & Loss Analysis",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          {
            name: "1773892474234-ClinIntell_Open_Pipeline_3.17.26.xlsx",
            size: "21.45 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
          {
            name: "1773892474234-ClinIntell_Open_Pipeline_3.17.26.xlsx",
            size: "21.45 KB",
            date: "Apr 9, 2026",
            badge: "review",
          },
        ],
      },
      {
        id: "sm7",
        name: "Churn Data",
        type: "required",
        status: "missing",
      },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    pct: 100,
    strokeColor: "stroke-green-600",
    textColor: "text-green-600",
    requiredLabel: "1/1 required · 0/2 optional",
    isComplete: true,
    borderColor: "border-green-500/30",
    requirements: [
      {
        id: "op1",
        name: "Organizational Chart",
        type: "required",
        status: "uploaded",
        fileCount: 2,
        files: [
          {
            name: "1772493121651-2026_ClinIntell_Org_Chart.pptx",
            size: "354.83 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772493121651-2026_ClinIntell_Org_Chart.pptx",
            size: "354.83 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "op2",
        name: "Quality Control Documentation",
        type: "optional",
        status: "empty",
      },
      {
        id: "op3",
        name: "OKR Tracking",
        type: "optional",
        status: "empty",
      },
    ],
  },
  {
    id: "product",
    title: "Product & Technology",
    pct: 0,
    strokeColor: "stroke-red-600",
    textColor: "text-red-600",
    missingCount: 3,
    requiredLabel: "0/3 required · 1/2 optional",
    requirements: [
      {
        id: "pt1",
        name: "Offerings & Pricing",
        type: "required",
        status: "missing",
      },
      {
        id: "pt2",
        name: "Product Demo Recording",
        type: "required",
        status: "missing",
      },
      {
        id: "pt3",
        name: "Product Improvement Plan",
        type: "required",
        status: "missing",
      },
      {
        id: "pt4",
        name: "Client-Requested Features",
        type: "optional",
        status: "uploaded",
        fileCount: 2,
        files: [
          {
            name: "1772493103255-10_primary_functions_features.docx",
            size: "24.46 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772493103255-10_primary_functions_features.docx",
            size: "24.46 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "pt5",
        name: "Software Tech Stack Summary",
        type: "optional",
        status: "empty",
      },
    ],
  },
  {
    id: "access",
    title: "Access",
    pct: 100,
    strokeColor: "stroke-yellow-600",
    textColor: "text-yellow-600",
    requiredLabel: "0/0 required · 0/4 optional",
    requirements: [
      {
        id: "ac1",
        name: "CRM Access (View Only)",
        type: "optional",
        status: "empty",
      },
      {
        id: "ac2",
        name: "Communication Tool Access",
        type: "optional",
        status: "empty",
      },
      {
        id: "ac3",
        name: "Project Management Tool Access",
        type: "optional",
        status: "empty",
      },
      {
        id: "ac4",
        name: "Financial Reporting Tool Access",
        type: "optional",
        status: "empty",
      },
    ],
  },
  {
    id: "interviews",
    title: "Interviews",
    pct: 100,
    strokeColor: "stroke-yellow-600",
    textColor: "text-yellow-600",
    requiredLabel: "0/0 required · 3/4 optional",
    requirements: [
      {
        id: "iv1",
        name: "Interview Notes",
        type: "optional",
        status: "uploaded",
        fileCount: 8,
        files: [
          {
            name: "1773258621389-Stakeholder_Interview__Dr_Terrance_Govender.docx",
            size: "48.06 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258617244-Stakeholder_Interview__John_Cossa__1_.docx",
            size: "16.65 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258608009-Stakeholder_Interview__So_Sun__1_.docx",
            size: "17.57 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892158762-Stakeholder_Interview__Brian_Schaffer.docx",
            size: "23.43 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892122650-Stakeholder_Interview_w__Christina__Steve_Petrillo__-_March_05.docx",
            size: "20.12 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258621389-Stakeholder_Interview__Dr_Terrance_Govender.docx",
            size: "48.06 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258617244-Stakeholder_Interview__John_Cossa__1_.docx",
            size: "16.65 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258608009-Stakeholder_Interview__So_Sun__1_.docx",
            size: "17.57 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "iv2",
        name: "Interview Transcripts",
        type: "optional",
        status: "uploaded",
        fileCount: 16,
        files: [
          {
            name: "1773892251355-Stakeholder_Interview__So_Sun.docx",
            size: "26.33 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892220237-Stakeholder_Interview__Ryan_Woodward.docx",
            size: "25.04 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892189544-Stakeholder_Interview__John_Cossa.docx",
            size: "27.06 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892158762-Stakeholder_Interview__Brian_Schaffer.docx",
            size: "23.43 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892122650-Stakeholder_Interview_w__Christina__Steve_Petrillo__-_March_05.docx",
            size: "26.55 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892117384-Stakeholder_Interview__Sochettra_Sun__-_Product_focus.docx",
            size: "28.45 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892110732-Stakeholder_interview_-_Erik_Ordal_March_16.docx",
            size: "36.88 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772569056746-ClinIntell_-_RevOps_Onboarding_Interview_-_March_3rd.docx",
            size: "43.85 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772569016880-ClinIntell_Value_Creation_Blueprint_Kickoff_Transcript.docx",
            size: "30.86 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          // Second batch: rows 1-3 then 6-9 (skips Brian Schaffer and Christina)
          {
            name: "1773892251355-Stakeholder_Interview__So_Sun.docx",
            size: "26.33 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892220237-Stakeholder_Interview__Ryan_Woodward.docx",
            size: "25.04 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892189544-Stakeholder_Interview__John_Cossa.docx",
            size: "27.06 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892117384-Stakeholder_Interview__Sochettra_Sun__-_Product_focus.docx",
            size: "28.45 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773892110732-Stakeholder_interview_-_Erik_Ordal_March_16.docx",
            size: "36.88 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772569056746-ClinIntell_-_RevOps_Onboarding_Interview_-_March_3rd.docx",
            size: "43.85 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1772569016880-ClinIntell_Value_Creation_Blueprint_Kickoff_Transcript.docx",
            size: "30.86 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
      {
        id: "iv3",
        name: "Interview Recordings",
        type: "optional",
        status: "empty",
      },
      {
        id: "iv4",
        name: "Interview Summaries",
        type: "optional",
        status: "uploaded",
        fileCount: 4,
        files: [
          {
            name: "1773258613237-Stakeholder_Interview__Ryan_Woodward__1_.docx",
            size: "16.37 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773173757316-Fathom_Summary_ClinIntell____Beacon_Health_feedback_-_March_09.docx",
            size: "10.08 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773258613237-Stakeholder_Interview__Ryan_Woodward__1_.docx",
            size: "16.37 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
          {
            name: "1773173757316-Fathom_Summary_ClinIntell____Beacon_Health_feedback_-_March_09.docx",
            size: "10.08 KB",
            date: "Apr 9, 2026",
            badge: "auto",
          },
        ],
      },
    ],
  },
]

const UNCATEGORIZED_FILES: FileItem[] = [
  // First batch (11 files)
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
  // Second batch (11 files — same order but WVU replaces Physicians POV at position 2)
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

const TABLE_ROWS: TableRowData[] = [
  { name: "1773892474234-ClinIntell_Open_Pipeline_3.17.26.xlsx", docType: "Sales Pipeline & Loss Analysis", isRequired: true, category: "Sales & Marketing", badge: "review", evidence: 12, size: "21.45 KB", hasRedBorder: true, statusCompleted: true },
  { name: "1773892251355-Stakeholder_Interview__So_Sun.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 27, size: "26.33 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892220237-Stakeholder_Interview__Ryan_Woodward.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 29, size: "25.04 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892189544-Stakeholder_Interview__John_Cossa.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "27.06 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892158762-Stakeholder_Interview__Brian_Schaffer.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "23.43 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892122650-Stakeholder_Interview_w__Christina__Steve_Petrillo__-_March_05.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 23, size: "26.55 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892117384-Stakeholder_Interview__Sochettra_Sun__-_Product_focus.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 19, size: "28.45 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773258621389-Stakeholder_Interview__Dr_Terrance_Govender.docx", docType: "Interview Notes", isRequired: false, category: "Interviews", badge: "auto", evidence: null, size: "48.06 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773892110732-Stakeholder_interview_-_Erik_Ordal_March_16.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "36.88 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773258617244-Stakeholder_Interview__John_Cossa__1_.docx", docType: "Interview Notes", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "16.65 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773258613237-Stakeholder_Interview__Ryan_Woodward__1_.docx", docType: "Interview Summaries", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "16.37 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773258608009-Stakeholder_Interview__So_Sun__1_.docx", docType: "Interview Notes", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "17.57 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174289685-Jan26_ClinIntell_Differentiators.pdf", docType: "Competitor List", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 17, size: "239.8 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174264484-Jan26_ClinIntell_Overview_Brochure.pdf", docType: null, isRequired: false, category: null, badge: "auto", evidence: 0, size: "4.61 MB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174250453-ClinIntell-eBook-TransformingHospitalReimbursementRiskAdjustmentPerformance.pdf", docType: "Industry Reports", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 16, size: "3.36 MB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174235789-ClinIntell_-_eBook_-_Mastering_Clinical_Documentation_Improvement.pdf", docType: "Industry Reports", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 16, size: "450.3 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174205853-2026.01_Prospect_Slide_TEMPLATE (1).pptx", docType: "Sales Presentations & Templates", isRequired: true, category: "Sales & Marketing", badge: "review", evidence: null, size: "3.59 MB", hasRedBorder: true, statusCompleted: false },
  { name: "1773174197984-2024_WVU_Medicine_Article.pdf", docType: "Industry Reports", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 15, size: "1.57 MB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174180265-2024_Physicians_Point_of_View_-_ClinIntell_vs_Conventional_Tools.pdf", docType: null, isRequired: false, category: null, badge: "none", evidence: null, size: "1.31 MB", hasRedBorder: false, statusCompleted: false },
  { name: "1773174154303-Final_Version_of_BD_Last_12_Month_Data_with_URLs.xlsx", docType: "Customer List with Details", isRequired: true, category: "Sales & Marketing", badge: "review", evidence: 8, size: "549.62 KB", hasRedBorder: true, statusCompleted: true },
  { name: "1773173757316-Fathom_Summary_ClinIntell____Beacon_Health_feedback_-_March_09.docx", docType: "Interview Summaries", isRequired: false, category: "Interviews", badge: "auto", evidence: 15, size: "10.08 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772569056746-ClinIntell_-_RevOps_Onboarding_Interview_-_March_3rd.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "43.85 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772569016880-ClinIntell_Value_Creation_Blueprint_Kickoff_Transcript.docx", docType: "Interview Transcripts", isRequired: false, category: "Interviews", badge: "auto", evidence: 0, size: "30.86 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772501897516-ClinIntell_Competitors__1_.docx", docType: "Competitor List", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 0, size: "24.98 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493246525-ClinIntell_P_L_Monthly_-_December_31__2024.xlsx", docType: "Financial Statements", isRequired: true, category: "Finance", badge: "review", evidence: 16, size: "157.08 KB", hasRedBorder: true, statusCompleted: true },
  { name: "1772493121651-2026_ClinIntell_Org_Chart.pptx", docType: "Organizational Chart", isRequired: true, category: "Operations", badge: "review", evidence: null, size: "354.83 KB", hasRedBorder: true, statusCompleted: false },
  { name: "1772493103255-10_primary_functions_features.docx", docType: "Client-Requested Features", isRequired: false, category: "Product & Technology", badge: "auto", evidence: 0, size: "24.46 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493084288-Churned_Customer_Detail.pptx", docType: null, isRequired: false, category: null, badge: "review", evidence: null, size: "32.7 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493067650-BGL___DRAFT_Management_Presentation__Sep-25__2025.09.25__vF.pdf", docType: "Sales Presentations & Templates", isRequired: true, category: "Sales & Marketing", badge: "auto", evidence: 0, size: "3.02 MB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493048028-ClinIntell_Competitors.docx", docType: "Competitor List", isRequired: false, category: "Strategy & Market Research", badge: "auto", evidence: 0, size: "25.48 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493029593-DRAFT_ClinIntell_Vizient_C-Suite_Discussion_Points.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 0, size: "26.33 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772493010032-DRAFT_Clinical_Alignment_Initiative____Representing_Patient_Severity_Accurately.pptx", docType: null, isRequired: false, category: null, badge: "review", evidence: null, size: "93.93 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492992324-DRAFT_BD_Questions_for_Chief_Operating_Officer.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 17, size: "26.76 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492974788-DRAFT_BD_Discussion_Points_Chief_Financial_Officer.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 20, size: "26.66 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492960405-DRAFT_BD_Discussion_and_Questions_Chief_Medical_Officer.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 0, size: "26.6 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492956836-ClinIntell_memoryBlue_CMO_Sheet_Music.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 22, size: "38.39 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492952599-ClinIntell_memoryBlue_CFO_Sheet_Music.docx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 23, size: "38.14 KB", hasRedBorder: false, statusCompleted: false },
  { name: "1772492947901-1.31.2025_CAP_table.xlsx", docType: null, isRequired: false, category: null, badge: "auto", evidence: 0, size: "23.29 KB", hasRedBorder: false, statusCompleted: true },
]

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
  strokeColor,
  textColor,
}: {
  pct: number
  strokeColor: string
  textColor: string
}) {
  const circumference = 2 * Math.PI * 16
  const dashArray = (pct / 100) * circumference
  return (
    <div className="relative flex flex-col items-center gap-0.5">
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          strokeWidth="3"
          className="stroke-gray-200 dark:stroke-gray-700"
        />
        <circle
          cx="20"
          cy="20"
          r="16"
          fill="none"
          strokeWidth="3"
          className={strokeColor}
          strokeDasharray={`${dashArray} ${circumference}`}
          strokeLinecap="round"
        />
      </svg>
      <span className={cn("text-[10px] font-bold leading-none", textColor)}>
        {pct}%
      </span>
    </div>
  )
}

function FileIcon({ name }: { name: string }) {
  const lower = name.toLowerCase()
  if (lower.endsWith(".xlsx") || lower.endsWith(".csv")) {
    return <FileSpreadsheet className="h-4 w-4 text-muted-foreground shrink-0" />
  }
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) {
    return <Presentation className="h-4 w-4 text-muted-foreground shrink-0" />
  }
  return <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
}

function AutoBadge() {
  return (
    <span className="inline-flex items-center rounded-full border text-[10px] px-1.5 py-0 h-5 gap-1 shrink-0 bg-violet-500/10 text-violet-700 border-violet-500/30 dark:text-violet-400 dark:border-violet-500/30 dark:bg-violet-500/10">
      <Sparkles className="h-3 w-3" aria-hidden="true" />
      Auto
    </span>
  )
}

function ReviewBadge() {
  return (
    <button
      className="inline-flex items-center rounded-full border text-[10px] px-1.5 py-0 h-5 gap-1 shrink-0 bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-400 dark:border-amber-500/30 dark:bg-amber-500/10 cursor-pointer hover:bg-amber-500/20 transition-colors"
      aria-label="Review this file"
    >
      <TriangleAlert className="h-3 w-3" aria-hidden="true" />
      Review
    </button>
  )
}

function FileRow({ file }: { file: FileItem }) {
  return (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-muted/50 group text-sm">
      <button
        className="opacity-0 group-hover:opacity-100 cursor-grab text-muted-foreground transition-opacity"
        aria-label="Drag to reorder"
        tabIndex={-1}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <FileIcon name={file.name} />
      <button
        className="text-left text-foreground hover:text-primary hover:underline cursor-pointer font-medium flex-1 break-all"
        title={file.name}
      >
        {file.name}
      </button>
      {file.badge === "auto" ? <AutoBadge /> : <ReviewBadge />}
      <span className="text-xs text-muted-foreground shrink-0">{file.size}</span>
      <span className="text-xs text-muted-foreground shrink-0 hidden sm:inline">{file.date}</span>
    </div>
  )
}

function RequirementRow({ req }: { req: RequirementItem }) {
  const [open, setOpen] = useState(true)

  const isMissing = req.status === "missing"
  const isUploaded = req.status === "uploaded"

  return (
    <div
      className={cn(
        "rounded-md",
        isMissing && "border-l-2 border-l-red-500 bg-red-500/5"
      )}
    >
      <div className="flex items-center gap-2 py-2 px-3">
        {/* Status icon */}
        {isUploaded ? (
          <Check
            className="h-4 w-4 text-green-600 shrink-0"
            aria-hidden="true"
          />
        ) : (
          <Circle
            className={cn(
              "h-4 w-4 shrink-0",
              isMissing ? "text-red-500" : "text-muted-foreground"
            )}
            aria-hidden="true"
          />
        )}

        {/* Name */}
        <span
          className={cn(
            "text-sm flex-1",
            isUploaded && "text-foreground",
            req.status === "empty" && "text-muted-foreground",
            isMissing && "font-semibold text-red-600"
          )}
        >
          {req.name}
          {isMissing && (
            <span className="ml-2 text-xs font-normal text-red-500 uppercase tracking-wide">
              Missing
            </span>
          )}
        </span>

        {/* Required / Optional badge */}
        <button
          className={cn(
            "inline-flex items-center rounded-full border text-[10px] px-1.5 py-0 h-5 shrink-0 transition-colors",
            req.type === "required"
              ? "bg-red-500/10 text-red-700 border-red-500/30 hover:bg-red-500/20 dark:text-red-400"
              : "bg-blue-500/10 text-blue-700 border-blue-500/30 hover:bg-blue-500/20 dark:text-blue-400"
          )}
          aria-label={`${req.type} document`}
        >
          {req.type === "required" ? "Required" : "Optional"}
        </button>

        {/* File count badge */}
        {isUploaded && req.fileCount !== undefined && (
          <button
            onClick={() => setOpen(!open)}
            className="inline-flex items-center rounded-full border text-[10px] px-1.5 py-0 h-5 gap-0.5 shrink-0 bg-secondary text-secondary-foreground border-border hover:bg-secondary/80 transition-colors"
            aria-expanded={open}
            aria-label={`${req.fileCount} file${req.fileCount !== 1 ? "s" : ""}`}
          >
            {req.fileCount} {req.fileCount === 1 ? "file" : "files"}
            <ChevronDown
              className={cn(
                "h-2.5 w-2.5 transition-transform",
                open && "rotate-180"
              )}
            />
          </button>
        )}
      </div>

      {/* Files list */}
      {isUploaded && req.files && open && (
        <div className="pl-6 pb-1">
          {req.files.map((f) => (
            <FileRow key={f.name} file={f} />
          ))}
        </div>
      )}
    </div>
  )
}

function CategoryCard({ category }: { category: CategorySection }) {
  const [open, setOpen] = useState(true)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        className={cn(
          "rounded-lg bg-card border shadow-sm overflow-hidden",
          category.borderColor && category.borderColor
        )}
      >
        {/* Card header */}
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left">
            <CircularProgress
              pct={category.pct}
              strokeColor={category.strokeColor}
              textColor={category.textColor}
            />

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-sm text-foreground">
                  {category.title}
                </span>
                {category.isComplete && (
                  <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium bg-green-600 text-white shrink-0">
                    <CircleCheck className="h-3 w-3" aria-hidden="true" />
                    Complete
                  </span>
                )}
                {category.missingCount !== undefined && (
                  <Badge variant="destructive" className="shrink-0 text-[10px]">
                    {category.missingCount} missing
                  </Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {category.requiredLabel}
              </span>
            </div>

            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform shrink-0",
                open && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>

        {/* Card body */}
        <CollapsibleContent>
          <div className="border-t divide-y divide-border/50">
            {category.requirements.map((req) => (
              <RequirementRow key={req.id} req={req} />
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}

function UncategorizedCard() {
  const [open, setOpen] = useState(true)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div className="rounded-lg bg-card border border-dashed border-border shadow-sm overflow-hidden">
        <CollapsibleTrigger asChild>
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors text-left">
            <FileQuestion
              className="h-8 w-8 text-muted-foreground shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-foreground">
                  Uncategorized
                </span>
                <Badge variant="secondary" className="text-[10px]">
                  22 files
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">
                Drag files to a requirement above to categorize them
              </span>
            </div>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-muted-foreground transition-transform shrink-0",
                open && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t px-2 py-2">
            {UNCATEGORIZED_FILES.map((f) => (
              <FileRow key={f.name} file={f} />
            ))}
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}

function TableRowItem({ row }: { row: TableRowData }) {
  const ext = row.name.split(".").pop()?.toLowerCase() ?? ""
  const catColors = row.category ? CAT_COLORS[row.category] : null

  return (
    <tr
      className={cn(
        "border-b transition-colors data-[state=selected]:bg-muted cursor-pointer hover:bg-muted/50",
        row.hasRedBorder && "border-l-4 border-l-red-500"
      )}
    >
      {/* Name */}
      <td className="p-4 align-middle font-medium">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <FileIcon name={row.name} />
            <span className={cn(row.hasRedBorder ? "font-semibold" : "")}>{row.name}</span>
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {row.badge === "review" && (
              <div className="inline-flex items-center rounded-full border font-semibold transition-colors text-[10px] px-1.5 py-0 h-5 gap-1 shrink-0 cursor-pointer bg-amber-500/10 text-amber-700 border-amber-500/30">
                <TriangleAlert className="h-3 w-3" aria-hidden="true" />
                Review
              </div>
            )}
            {row.evidence !== null && (
              <div className="inline-flex items-center rounded-full border font-semibold transition-colors text-[10px] px-1.5 py-0 h-5 gap-1 shrink-0 bg-green-500/10 text-green-700 border-green-500/30">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {row.evidence} evidence
              </div>
            )}
            {row.badge === "auto" && (
              <div className="inline-flex items-center rounded-full border font-semibold transition-colors text-[10px] px-1.5 py-0 h-5 gap-1 shrink-0 bg-violet-500/10 text-violet-700 border-violet-500/30 dark:text-violet-400 dark:border-violet-500/30 dark:bg-violet-500/10">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Auto
              </div>
            )}
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors text-xs cursor-pointer bg-secondary text-secondary-foreground hover:bg-secondary/80">
              v2
            </div>
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors text-foreground uppercase text-xs bg-muted">
              {ext}
            </div>
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors text-xs bg-muted text-muted-foreground">
              {row.size}
            </div>
          </div>
        </div>
      </td>

      {/* Document Type */}
      <td className="p-4 align-middle">
        {row.docType ? (
          <div className="flex items-center gap-1 flex-wrap">
            <span>{row.docType}</span>
            <div
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shrink-0",
                row.isRequired
                  ? "bg-red-500/10 text-red-700 border-red-500/30"
                  : "bg-blue-500/10 text-blue-700 border-blue-500/30"
              )}
            >
              {row.isRequired ? "Required" : "Optional"}
            </div>
          </div>
        ) : null}
      </td>

      {/* Category */}
      <td className="p-4 align-middle">
        {catColors ? (
          <div className="flex items-center gap-1.5">
            <span
              className="px-2 py-1 rounded text-xs font-medium inline-block"
              style={{ backgroundColor: catColors.bg, color: catColors.text }}
            >
              {row.category}
            </span>
            <div
              className="inline-flex items-center rounded-full border font-semibold transition-colors text-[10px] px-1.5 py-0 h-5 gap-1 bg-violet-500/10 text-violet-700 border-violet-500/30"
              title="Auto-categorized (95% confidence)"
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
            </div>
          </div>
        ) : (
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80">
            Uncategorized
          </div>
        )}
      </td>

      {/* Tags (empty) */}
      <td className="p-4 align-middle" />

      {/* Uploaded */}
      <td className="p-4 align-middle text-muted-foreground">Apr 9, 2026</td>

      {/* Status */}
      <td className="p-4 align-middle">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-green-500/10 text-green-700 border-green-500/30">
            Current
          </div>
          {row.statusCompleted && (
            <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-green-500/10 text-green-700 border-green-500/30">
              Completed
            </div>
          )}
        </div>
      </td>

      {/* Actions */}
      <td className="p-4 align-middle text-right">
        <div className="flex gap-1 justify-end">
          <Button variant="ghost" size="sm" title="View file" className="h-9 px-3">
            <Eye className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" title="Download file" className="h-9 px-3">
            <Download className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="sm" title="Change category" className="h-9 px-3">
            <Tags className="h-4 w-4" aria-hidden="true" />
          </Button>
          {row.category !== null && (
            <Button variant="ghost" size="sm" title="Extract evidence" className="h-9 px-3">
              <Wand className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          <Button variant="ghost" size="sm" title="Delete document" className="h-9 px-3">
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </td>
    </tr>
  )
}

function TableView() {
  return (
    <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 relative">
      <div className="relative w-full overflow-auto">
        <table className="w-full caption-bottom text-sm">
          <thead className="[&_tr]:border-b">
            <tr className="border-b transition-colors data-[state=selected]:bg-muted hover:bg-muted/50">
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Name
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Document Type
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Category
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Tags
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Uploaded
              </th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                Status
              </th>
              <th className="h-12 px-4 align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {TABLE_ROWS.map((row, i) => (
              <TableRowItem key={i} row={row} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Main Page Component ────────────────────────────────────────────────────

export function DataRoomPage() {
  const [darkMode, setDarkMode] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeNav, setActiveNav] = useState<"companies" | "assessments">(
    "companies"
  )
  const [viewMode, setViewMode] = useState<"requirements" | "table">(
    "requirements"
  )

  return (
    <div className={cn("min-h-screen bg-background text-foreground")}>
      {/* ── Sticky Header ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b bg-background shadow-sm">
        <div className="flex items-center gap-2 px-3 sm:px-6 h-14">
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

            <span className="font-bold text-sm tracking-widest uppercase text-foreground/70 select-none">
              DILIGENCE
            </span>

            <kbd className="hidden sm:inline-flex items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground font-mono">
              <span>⌘</span>K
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
          <div className="flex items-center gap-1 ml-auto">
            {/* Theme toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Notification bell */}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              aria-label="Notifications (2 unread)"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                2
              </span>
            </Button>

            {/* User button */}
            <button
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-muted transition-colors"
              aria-label="User menu"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
                D
              </div>
              <span className="hidden sm:inline text-sm font-medium text-foreground">
                Diego
              </span>
              <span className="hidden sm:inline-flex items-center rounded px-1 py-0.5 text-[9px] font-bold uppercase tracking-wide bg-destructive/10 text-destructive border border-destructive/20">
                admin
              </span>
            </button>

            {/* Sign out */}
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* ── Navigation bar ────────────────────────────────────────────── */}
      <nav
        className="hidden md:block border-b py-2 px-6 bg-background"
        aria-label="Main navigation"
      >
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1 bg-card p-1.5 rounded-2xl border shadow-sm">
            <Button
              variant={activeNav === "companies" ? "secondary" : "ghost"}
              size="sm"
              className={cn(
                "rounded-xl border min-h-10 gap-1.5 px-3",
                activeNav === "companies"
                  ? "border-border"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
              onClick={() => setActiveNav("companies")}
              aria-current={activeNav === "companies" ? "page" : undefined}
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline text-xs font-medium">Companies</span>
            </Button>

            <Button
              variant={activeNav === "assessments" ? "secondary" : "ghost"}
              size="sm"
              className={cn(
                "rounded-xl border min-h-10 gap-1.5 px-3",
                activeNav === "assessments"
                  ? "border-border"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
              onClick={() => setActiveNav("assessments")}
              aria-current={activeNav === "assessments" ? "page" : undefined}
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline text-xs font-medium">Assessments</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* ── Page content ──────────────────────────────────────────────── */}
      <main className="mx-auto max-w-[1400px] px-4 sm:px-6 py-6 space-y-6">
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

        {/* Page header */}
        <div>
          <h1 className="text-3xl font-bold tracking-wide uppercase text-foreground">
            DATA ROOM
          </h1>
          <p className="text-muted-foreground mt-0.5">New Findings Company</p>
        </div>

        {/* Action row 1 */}
        <div className="flex items-center justify-end gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="gap-1.5">
            <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
            Findings
            <Badge variant="secondary" className="ml-0.5 text-[10px]">
              16
            </Badge>
          </Button>

          <div className="inline-flex items-center rounded-lg border border-border bg-muted/30 p-0.5 gap-0.5">
            <Button
              variant={viewMode === "requirements" ? "secondary" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs rounded-md"
              onClick={() => setViewMode("requirements")}
              aria-pressed={viewMode === "requirements"}
            >
              Requirements
            </Button>
            <Button
              variant={viewMode === "table" ? "secondary" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs rounded-md"
              onClick={() => setViewMode("table")}
              aria-pressed={viewMode === "table"}
            >
              Table
            </Button>
          </div>
        </div>

        {/* Action row 2 */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          {/* Left side */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Search files..."
                className="pl-9 h-8 w-48 sm:w-64 text-sm"
                aria-label="Search files"
              />
            </div>

            <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
              <Filter className="h-4 w-4" aria-hidden="true" />
              Filters
              <Badge variant="secondary" className="ml-0.5 text-[10px]">
                1
              </Badge>
            </Button>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="outline" size="sm" className="gap-1.5">
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              New Folder
            </Button>

            {/* Google Drive button */}
            <Button variant="outline" size="sm" className="gap-1.5">
              {/* Google Drive SVG */}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M4.433 22l-2.887-5 7.72-13.367L12.147 9z"
                  fill="#4285F4"
                />
                <path
                  d="M19.567 22H4.433l2.887-5h14.134z"
                  fill="#34A853"
                />
                <path
                  d="M9.266 3.633L12.147 9 7.32 17H1.853z"
                  fill="#FBBC05"
                />
                <path
                  d="M22.147 17H7.32l4.827-8.367 2.887 5z"
                  fill="#EA4335"
                />
                <path
                  d="M12.147 9l2.887-5.367 7.113 13.367H14.88z"
                  fill="#EA4335"
                />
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

        {/* Document Requirements progress block */}
        <div className="rounded-lg border bg-card shadow-sm p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold text-foreground">
                Document Requirements
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                5 of 13 required documents uploaded
              </p>
              <div className="mt-3 h-2.5 w-full rounded-full bg-red-100 dark:bg-red-950/30 overflow-hidden">
                <div
                  className="h-full rounded-full bg-red-600 transition-all"
                  style={{ width: "38%" }}
                  role="progressbar"
                  aria-valuenow={38}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="38% of required documents uploaded"
                />
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="text-3xl font-bold text-red-600" aria-hidden="true">
                38%
              </span>
            </div>
          </div>
        </div>

        {/* Category sections or Table view */}
        {viewMode === "requirements" ? (
          <section aria-label="Document categories">
            <div className="space-y-3">
              {CATEGORIES.map((cat) => (
                <CategoryCard key={cat.id} category={cat} />
              ))}
              <UncategorizedCard />
            </div>
          </section>
        ) : (
          <TableView />
        )}
      </main>
    </div>
  )
}
