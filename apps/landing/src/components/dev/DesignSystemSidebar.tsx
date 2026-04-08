import React from "react";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@workspace/ui/components/collapsible";
function ChevronRight({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

const categories = [
  {
    id: "atoms",
    label: "Atoms",
    items: [
      { id: "button", label: "Button" },
      { id: "badge", label: "Badge" },
      { id: "checkbox", label: "Checkbox" },
      { id: "input", label: "Input" },
      { id: "label", label: "Label" },
      { id: "radio-group", label: "Radio Group" },
      { id: "separator", label: "Separator" },
      { id: "skeleton", label: "Skeleton" },
      { id: "switch", label: "Switch" },
      { id: "textarea", label: "Textarea" },
      { id: "tooltip", label: "Tooltip" },
    ],
  },
  {
    id: "molecules",
    label: "Molecules",
    items: [
      { id: "avatar", label: "Avatar" },
      { id: "card", label: "Card" },
      { id: "field", label: "Field" },
      { id: "select", label: "Select" },
    ],
  },
  {
    id: "organisms",
    label: "Organisms",
    items: [
      { id: "dialog", label: "Dialog" },
      { id: "sheet", label: "Sheet" },
      { id: "sonner", label: "Sonner" },
    ],
  },
];

function CategorySection({
  category,
}: {
  category: (typeof categories)[0];
}) {
  const [open, setOpen] = React.useState(true);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-foreground rounded-md hover:bg-muted transition-colors">
        <ChevronRight
          className={`shrink-0 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
        />
        {category.label}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-0.5 mt-0.5 pl-4">
          {category.items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="flex items-center px-3 py-1 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted no-underline"
            >
              {item.label}
            </a>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function DesignSystemSidebar() {
  return (
    <nav className="flex flex-col gap-1 py-8">
      {categories.map((cat) => (
        <CategorySection key={cat.id} category={cat} />
      ))}
    </nav>
  );
}
