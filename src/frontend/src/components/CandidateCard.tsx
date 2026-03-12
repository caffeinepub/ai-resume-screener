import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Mail } from "lucide-react";
import { motion } from "motion/react";
import type { ResumeSubmission } from "../backend.d";
import ScoreBar from "./ScoreBar";
import ScoreRing from "./ScoreRing";

interface CandidateCardProps {
  resume: ResumeSubmission;
  index: number;
  isAdmin: boolean;
  onStatusChange: (resumeId: bigint, status: string) => void;
  isUpdating: boolean;
}

const statusColors: Record<string, string> = {
  reviewing: "bg-muted text-muted-foreground border-border",
  shortlisted: "bg-score-high/10 border-score-high/30 text-score-high",
  rejected: "bg-score-low/10 border-score-low/30 text-score-low",
};

const statusLabels: Record<string, string> = {
  reviewing: "Reviewing",
  shortlisted: "Shortlisted",
  rejected: "Rejected",
};

export default function CandidateCard({
  resume,
  index,
  isAdmin,
  onStatusChange,
  isUpdating,
}: CandidateCardProps) {
  const skillsScore = Number(resume.skillsScore);
  const experienceScore = Number(resume.experienceScore);
  const educationScore = Number(resume.educationScore);
  const overallScore = Number(resume.overallScore);

  return (
    <motion.div
      data-ocid={`candidates.item.${index}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="border-border/60 hover:shadow-card transition-shadow duration-200">
        <CardContent className="p-0">
          <div className="flex gap-0">
            {/* Score Ring Column */}
            <div className="flex flex-col items-center justify-center px-5 py-4 border-r border-border/40 bg-secondary/30 rounded-l-lg min-w-[100px]">
              <ScoreRing score={overallScore} size={76} />
              <span className="text-xs text-muted-foreground mt-1 font-medium">
                Overall
              </span>
            </div>

            {/* Main Content */}
            <div className="flex-1 p-4">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <h4 className="font-display font-bold text-sm text-foreground">
                    {resume.candidateName}
                  </h4>
                  <div className="flex items-center gap-1 text-muted-foreground mt-0.5">
                    <Mail className="w-3 h-3" />
                    <span className="text-xs">{resume.email}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!isAdmin ? (
                    <Badge
                      className={`text-xs font-medium border ${statusColors[resume.status] || ""}`}
                    >
                      {statusLabels[resume.status] || resume.status}
                    </Badge>
                  ) : (
                    <Select
                      value={resume.status}
                      onValueChange={(val) => onStatusChange(resume.id, val)}
                      disabled={isUpdating}
                    >
                      <SelectTrigger
                        data-ocid={`candidate.status.select.${index}`}
                        className={`h-7 text-xs font-medium border w-[130px] ${statusColors[resume.status] || ""}`}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reviewing">Reviewing</SelectItem>
                        <SelectItem value="shortlisted">Shortlisted</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </div>

              {/* Score Bars */}
              <div className="grid grid-cols-3 gap-3">
                <ScoreBar label="Skills" score={skillsScore} />
                <ScoreBar label="Experience" score={experienceScore} />
                <ScoreBar label="Education" score={educationScore} />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
