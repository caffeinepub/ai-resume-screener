import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useSubmitResume } from "../hooks/useQueries";

interface SubmitResumeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: bigint;
  jobTitle: string;
}

export default function SubmitResumeDialog({
  open,
  onOpenChange,
  jobId,
  jobTitle,
}: SubmitResumeDialogProps) {
  const [candidateName, setCandidateName] = useState("");
  const [email, setEmail] = useState("");
  const [resumeText, setResumeText] = useState("");
  const submitResume = useSubmitResume();

  const reset = () => {
    setCandidateName("");
    setEmail("");
    setResumeText("");
  };

  const handleSubmit = async () => {
    if (!candidateName.trim() || !email.trim() || !resumeText.trim()) {
      toast.error("Please fill all fields");
      return;
    }
    try {
      await submitResume.mutateAsync({
        candidateName,
        email,
        resumeText,
        jobId,
      });
      toast.success("Resume submitted and scored!");
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Failed to submit resume");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
    >
      <DialogContent data-ocid="resume.submit.dialog" className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">
            Submit Resume
          </DialogTitle>
          <DialogDescription>
            Applying for:{" "}
            <span className="font-medium text-foreground">{jobTitle}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="resume-name">Full Name</Label>
              <Input
                id="resume-name"
                data-ocid="resume.name.input"
                placeholder="Jane Smith"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="resume-email">Email Address</Label>
              <Input
                id="resume-email"
                data-ocid="resume.email.input"
                type="email"
                placeholder="jane@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="resume-text">Resume Content</Label>
            <p className="text-xs text-muted-foreground">
              Paste the full resume text below — our AI will analyze and score
              it automatically.
            </p>
            <Textarea
              id="resume-text"
              data-ocid="resume.text.textarea"
              placeholder="Paste full resume text here..."
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={10}
              className="resize-none font-mono text-xs"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            data-ocid="resume.submit_button"
            onClick={handleSubmit}
            disabled={submitResume.isPending}
          >
            {submitResume.isPending ? (
              <Loader2 className="mr-2 w-4 h-4 animate-spin" />
            ) : null}
            {submitResume.isPending ? "Analyzing..." : "Submit & Analyze"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
