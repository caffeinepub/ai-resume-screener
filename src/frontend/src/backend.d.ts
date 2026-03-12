import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface JobPosting {
    id: bigint;
    experienceLevel: string;
    title: string;
    description: string;
    requiredSkills: Array<string>;
}
export interface UserProfile {
    name: string;
}
export interface ResumeSubmission {
    id: bigint;
    status: string;
    experienceScore: bigint;
    overallScore: bigint;
    createdAt: bigint;
    jobId: bigint;
    email: string;
    skillsScore: bigint;
    resumeText: string;
    candidateName: string;
    educationScore: bigint;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createJob(title: string, description: string, requiredSkills: Array<string>, experienceLevel: string): Promise<bigint>;
    deleteJob(jobId: bigint): Promise<void>;
    getAllJobs(): Promise<Array<JobPosting>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getJob(jobId: bigint): Promise<JobPosting | null>;
    getJobStats(jobId: bigint): Promise<{
        avgScore: bigint;
        totalResumes: bigint;
        shortlistedCount: bigint;
    }>;
    getResume(resumeId: bigint): Promise<ResumeSubmission | null>;
    getResumesByJobId(jobId: bigint): Promise<Array<ResumeSubmission>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitResume(candidateName: string, email: string, resumeText: string, jobId: bigint): Promise<bigint>;
    updateResumeStatus(resumeId: bigint, status: string): Promise<void>;
}
