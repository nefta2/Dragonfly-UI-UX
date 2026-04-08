import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldSet,
  FieldLegend,
} from "@workspace/ui/components/field";
import { Input } from "@workspace/ui/components/input";
import { Switch } from "@workspace/ui/components/switch";

export function FieldVerticalDemo() {
  return (
    <Field className="w-64">
      <FieldLabel htmlFor="field-name">Full name</FieldLabel>
      <Input id="field-name" placeholder="Jane Doe" />
      <FieldDescription>This will be displayed on your profile.</FieldDescription>
    </Field>
  );
}

export function FieldErrorDemo() {
  return (
    <Field className="w-64" data-invalid="true">
      <FieldLabel htmlFor="field-email">Email</FieldLabel>
      <Input id="field-email" type="email" aria-invalid="true" defaultValue="not-an-email" />
      <FieldError>Please enter a valid email address.</FieldError>
    </Field>
  );
}

export function FieldHorizontalDemo() {
  return (
    <Field orientation="horizontal" className="w-72">
      <FieldLabel htmlFor="field-notifications">Notifications</FieldLabel>
      <Switch id="field-notifications" defaultChecked />
    </Field>
  );
}

export function FieldSetDemo() {
  return (
    <FieldSet className="w-64">
      <FieldLegend>Account settings</FieldLegend>
      <Field>
        <FieldLabel htmlFor="fs-name">Name</FieldLabel>
        <Input id="fs-name" placeholder="Your name" />
      </Field>
      <Field>
        <FieldLabel htmlFor="fs-bio">Bio</FieldLabel>
        <Input id="fs-bio" placeholder="Tell us about yourself" />
        <FieldDescription>Max 160 characters.</FieldDescription>
      </Field>
    </FieldSet>
  );
}
