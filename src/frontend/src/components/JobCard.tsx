import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronRight, Star, Trash2, TrendingUp, Users } from "lucide-react";
import type { JobPosting } from "../backend.d";
import { useJobStats } from "../hooks/useQueries";

interface JobCardProps {
  job: JobPosting;
  index: number;
  isAdmin: boolean;
  onClick: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

const expColors: Record<string, string> = {
  entry: "bg-accent text-accent-foreground",
  mid: "bg-primary/10 text-primary",
  senior: "bg-primary/20 text-primary",
};

const expLabels: Record<string, string> = {
  entry: "Entry Level",
  mid: "Mid Level",
  senior: "Senior",
};

export default function JobCard({
  job,
  index,
  isAdmin,
  onClick,
  onDelete,
  isDeleting,
}: JobCardProps) {
  const { data: stats } = useJobStats(job.id);
  const totalResumes = Number(stats?.totalResumes ?? 0);
  const avgScore = Number(stats?.avgScore ?? 0);
  const shortlisted = Number(stats?.shortlistedCount ?? 0);
  const visibleSkills = job.requiredSkills.slice(0, 4);
  const extraSkills = job.requiredSkills.length - 4;

  return (
    <Card
      data-ocid={`jobs.item.${index}`}
      className="group cursor-pointer hover:shadow-elevated transition-all duration-200 border-border/60 hover:border-primary/30 relative overflow-hidden"
      onClick={onClick}
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-base text-foreground truncate group-hover:text-primary transition-colors">
              {job.title}
            </h3>
            <Badge
              className={`mt-1 text-xs font-medium ${expColors[job.experienceLevel] || "bg-secondary text-secondary-foreground"}`}
            >
              {expLabels[job.experienceLevel] || job.experienceLevel}
            </Badge>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground mt-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {visibleSkills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium bg-secondary text-secondary-foreground border border-border/50"
            >
              {skill}
            </span>
          ))}
          {extraSkills > 0 && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-medium text-muted-foreground">
              +{extraSkills} more
            </span>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/40">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">{totalResumes}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <TrendingUp className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">avg {avgScore}</span>
            </div>
            <div
              className="flex items-center gap-1"
              style={{ color: "oklch(0.62 0.18 145)" }}
            >
              <Star className="w-3.5 h-3.5" />
              <span className="text-xs font-medium">
                {shortlisted} shortlisted
              </span>
            </div>
          </div>
          {isAdmin && (
            <Button
              data-ocid={`jobs.delete_button.${index}`}
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-all"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              disabled={isDeleting}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
