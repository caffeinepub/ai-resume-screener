import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { JobPosting, ResumeSubmission } from "../backend.d";
import { useActor } from "./useActor";

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllJobs() {
  const { actor, isFetching } = useActor();
  return useQuery<JobPosting[]>({
    queryKey: ["jobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useJobStats(jobId: bigint) {
  const { actor, isFetching } = useActor();
  return useQuery<{
    avgScore: bigint;
    totalResumes: bigint;
    shortlistedCount: bigint;
  }>({
    queryKey: ["jobStats", jobId.toString()],
    queryFn: async () => {
      if (!actor)
        return { avgScore: 0n, totalResumes: 0n, shortlistedCount: 0n };
      return actor.getJobStats(jobId);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useResumesByJob(jobId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<ResumeSubmission[]>({
    queryKey: ["resumes", jobId?.toString()],
    queryFn: async () => {
      if (!actor || jobId === null) return [];
      return actor.getResumesByJobId(jobId);
    },
    enabled: !!actor && !isFetching && jobId !== null,
  });
}

export function useCreateJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      title: string;
      description: string;
      requiredSkills: string[];
      experienceLevel: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createJob(
        data.title,
        data.description,
        data.requiredSkills,
        data.experienceLevel,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useDeleteJob() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (jobId: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteJob(jobId);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["jobs"] }),
  });
}

export function useSubmitResume() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      candidateName: string;
      email: string;
      resumeText: string;
      jobId: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitResume(
        data.candidateName,
        data.email,
        data.resumeText,
        data.jobId,
      );
    },
    onSuccess: (_r, vars) =>
      qc.invalidateQueries({ queryKey: ["resumes", vars.jobId.toString()] }),
  });
}

export function useUpdateResumeStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      resumeId: bigint;
      status: string;
      jobId: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateResumeStatus(data.resumeId, data.status);
    },
    onSuccess: (_r, vars) =>
      qc.invalidateQueries({ queryKey: ["resumes", vars.jobId.toString()] }),
  });
}
