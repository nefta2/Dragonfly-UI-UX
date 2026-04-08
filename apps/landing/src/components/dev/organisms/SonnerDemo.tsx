import { toast } from "sonner";
import { Toaster } from "@workspace/ui/components/sonner";
import { Button } from "@workspace/ui/components/button";

export function SonnerDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toaster richColors />
      <Button variant="outline" size="sm" onClick={() => toast.success("Changes saved", { description: "Your profile has been updated successfully." })}>Success</Button>
      <Button variant="outline" size="sm" onClick={() => toast.error("Something went wrong", { description: "Unable to process your request. Please try again." })}>Error</Button>
      <Button variant="outline" size="sm" onClick={() => toast.warning("Storage nearly full", { description: "You've used 90% of your storage quota." })}>Warning</Button>
      <Button variant="outline" size="sm" onClick={() => toast.info("New version available", { description: "Version 2.1.0 is ready to install." })}>Info</Button>
      <Button variant="outline" size="sm" onClick={() => toast.loading("Uploading file…")}>Loading</Button>
    </div>
  );
}
