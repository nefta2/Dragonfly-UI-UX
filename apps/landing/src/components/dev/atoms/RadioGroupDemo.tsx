import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Label } from "@workspace/ui/components/label";

export function RadioGroupVerticalDemo() {
  return (
    <RadioGroup defaultValue="option-1" className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-1" id="r1" />
        <Label htmlFor="r1">Option one</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-2" id="r2" />
        <Label htmlFor="r2">Option two</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="option-3" id="r3" disabled />
        <Label htmlFor="r3" className="text-muted-foreground">Disabled</Label>
      </div>
    </RadioGroup>
  );
}

export function RadioGroupHorizontalDemo() {
  return (
    <RadioGroup defaultValue="a" className="flex flex-row gap-4">
      <div className="flex items-center gap-2">
        <RadioGroupItem value="a" id="rh1" />
        <Label htmlFor="rh1">Option A</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="b" id="rh2" />
        <Label htmlFor="rh2">Option B</Label>
      </div>
      <div className="flex items-center gap-2">
        <RadioGroupItem value="c" id="rh3" />
        <Label htmlFor="rh3">Option C</Label>
      </div>
    </RadioGroup>
  );
}
