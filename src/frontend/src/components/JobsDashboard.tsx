import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { JobPosting } from "../backend.d";
import { useAllJobs, useDeleteJob, useIsAdmin } from "../hooks/useQueries";
import CreateJobDialog from "./CreateJobDialog";
import JobCard from "./JobCard";

interface JobsDashboardProps {
  onSelectJob: (job: JobPosting) => void;
}

export default function JobsDashboard({ onSelectJob }: JobsDashboardProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const { data: jobs, isLoading } = useAllJobs();
  const { data: isAdmin } = useIsAdmin();
  const deleteJob = useDeleteJob();

  const handleDelete = async (jobId: bigint) => {
    try {
      await deleteJob.mutateAsync(jobId);
      toast.success("Job deleted");
    } catch {
      toast.error("Failed to delete job");
    }
  };

  const sampleJobs: JobPosting[] = [
    {
      id: 0n,
      title: "Senior Full-Stack Engineer",
      description:
        "Lead development of scalable web applications using React and Node.js",
      requiredSkills: [
        "React",
        "TypeScript",
        "Node.js",
        "PostgreSQL",
        "AWS",
        "Docker",
      ],
      experienceLevel: "senior",
    },
    {
      id: 1n,
      title: "Product Designer",
      description:
        "Design intuitive user experiences for our B2B SaaS platform",
      requiredSkills: [
        "Figma",
        "User Research",
        "Prototyping",
        "Design Systems",
      ],
      experienceLevel: "mid",
    },
    {
      id: 2n,
      title: "Data Analyst",
      description:
        "Transform raw data into business insights using analytics tools",
      requiredSkills: ["Python", "SQL", "Tableau", "Statistics", "Excel"],
      experienceLevel: "entry",
    },
  ];

  const displayJobs =
    jobs && jobs.length > 0 ? jobs : !isLoading ? sampleJobs : [];
  const isSample = !jobs || jobs.length === 0;

  return (
    <div className="flex-1 overflow-auto">
      <div className="max-w-6xl mx-auto p-6 lg:p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display font-bold text-3xl text-foreground tracking-tight">
              Job Postings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              {isSample
                ? "Sample postings — connect wallet to manage real jobs"
                : `${displayJobs.length} active position${displayJobs.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          {isAdmin && (
            <Button
              data-ocid="jobs.primary_button"
              onClick={() => setCreateOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Job
            </Button>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-48 rounded-lg" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && displayJobs.length === 0 && (
          <div
            data-ocid="jobs.empty_state"
            className="flex flex-col items-center justify-center py-24 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Briefcase className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display font-bold text-lg text-foreground mb-2">
              No job postings yet
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              {isAdmin
                ? "Create your first job posting to start screening candidates."
                : "No positions are currently open."}
            </p>
            {isAdmin && (
              <Button
                className="mt-4 gap-2"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="w-4 h-4" /> Create First Job
              </Button>
            )}
          </div>
        )}

        {/* Jobs Grid */}
        {!isLoading && displayJobs.length > 0 && (
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.07 } },
            }}
          >
            {displayJobs.map((job, i) => (
              <motion.div
                key={job.id.toString()}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
                }}
              >
                <JobCard
                  job={job}
                  index={i + 1}
                  isAdmin={!!(isAdmin && !isSample)}
                  onClick={() => !isSample && onSelectJob(job)}
                  onDelete={() => handleDelete(job.id)}
                  isDeleting={deleteJob.isPending}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <CreateJobDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
