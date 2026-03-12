import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Award, Upload, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { JobPosting } from "../backend.d";
import {
  useIsAdmin,
  useResumesByJob,
  useUpdateResumeStatus,
} from "../hooks/useQueries";
import CandidateCard from "./CandidateCard";
import SubmitResumeDialog from "./SubmitResumeDialog";

interface CandidatesViewProps {
  job: JobPosting;
  onBack: () => void;
}

const expLabels: Record<string, string> = {
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior",
};

export default function CandidatesView({ job, onBack }: CandidatesViewProps) {
  const [submitOpen, setSubmitOpen] = useState(false);
  const { data: resumes, isLoading } = useResumesByJob(job.id);
  const { data: isAdmin } = useIsAdmin();
  const updateStatus = useUpdateResumeStatus();

  const sorted = resumes
    ? [...resumes].sort(
        (a, b) => Number(b.overallScore) - Number(a.overallScore),
      )
    : [];

  const handleStatusChange = async (resumeId: bigint, status: string) => {
    try {
      await updateStatus.mutateAsync({ resumeId, status, jobId: job.id });
      toast.success(`Status updated to ${status}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-4xl mx-auto p-6 lg:p-8">
        {/* Back + Header */}
        <div className="mb-6">
          <Button
            data-ocid="candidates.back_button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2 mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Button>

          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="font-display font-bold text-2xl text-foreground tracking-tight">
                  {job.title}
                </h1>
                <Badge variant="secondary" className="text-xs">
                  {expLabels[job.experienceLevel] || job.experienceLevel}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mb-3">
                {job.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {job.requiredSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <Button
              data-ocid="candidates.primary_button"
              onClick={() => setSubmitOpen(true)}
              className="gap-2 shrink-0"
            >
              <Upload className="w-4 h-4" />
              Submit Resume
            </Button>
          </div>
        </div>

        {/* Divider + Candidates header */}
        <div className="flex items-center gap-3 mb-4 pt-2 border-t border-border/40">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="font-display font-semibold text-sm text-foreground">
              {isLoading
                ? "Loading..."
                : `${sorted.length} Candidate${sorted.length !== 1 ? "s" : ""}`}
            </span>
          </div>
          {sorted.length > 0 && (
            <span className="text-xs text-muted-foreground flex items-center gap-1">
              <Award className="w-3 h-3" />
              Sorted by overall score
            </span>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 rounded-lg" />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isLoading && sorted.length === 0 && (
          <motion.div
            data-ocid="candidates.empty_state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display font-bold text-lg text-foreground mb-2">
              No candidates yet
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Submit the first resume to start AI-powered screening and scoring.
            </p>
            <Button className="mt-4 gap-2" onClick={() => setSubmitOpen(true)}>
              <Upload className="w-4 h-4" /> Submit First Resume
            </Button>
          </motion.div>
        )}

        {/* Candidates list */}
        {!isLoading && sorted.length > 0 && (
          <div className="space-y-3">
            {sorted.map((resume, i) => (
              <CandidateCard
                key={resume.id.toString()}
                resume={resume}
                index={i + 1}
                isAdmin={!!isAdmin}
                onStatusChange={handleStatusChange}
                isUpdating={updateStatus.isPending}
              />
            ))}
          </div>
        )}
      </div>

      <SubmitResumeDialog
        open={submitOpen}
        onOpenChange={setSubmitOpen}
        jobId={job.id}
        jobTitle={job.title}
      />
    </div>
  );
}
