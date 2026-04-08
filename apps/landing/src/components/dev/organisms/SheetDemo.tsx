import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@workspace/ui/components/sheet";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";

export function SheetSidesDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Right</Button>
        </SheetTrigger>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>Edit settings</SheetTitle>
            <SheetDescription>Make changes to your settings here.</SheetDescription>
          </SheetHeader>
          <div className="px-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sheet-name">Name</Label>
              <Input id="sheet-name" placeholder="Your name" />
            </div>
          </div>
          <SheetFooter>
            <Button>Save changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Left</Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Navigation</SheetTitle>
            <SheetDescription>Browse sections of the app.</SheetDescription>
          </SheetHeader>
          <div className="px-4 flex flex-col gap-2">
            <Button variant="ghost" className="justify-start">Dashboard</Button>
            <Button variant="ghost" className="justify-start">Settings</Button>
            <Button variant="ghost" className="justify-start">Profile</Button>
          </div>
        </SheetContent>
      </Sheet>

      <Sheet>
        <SheetTrigger asChild>
          <Button variant="outline">Bottom</Button>
        </SheetTrigger>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>Quick actions</SheetTitle>
            <SheetDescription>Choose an action to perform.</SheetDescription>
          </SheetHeader>
          <div className="px-4 flex gap-2">
            <Button variant="outline">Share</Button>
            <Button variant="outline">Export</Button>
            <Button variant="destructive">Delete</Button>
          </div>
          <SheetFooter>
            <Button>Confirm</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
