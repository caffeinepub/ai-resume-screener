# AI Resume Screening Tool

## Current State
New project, no existing code.

## Requested Changes (Diff)

### Add
- Job posting management: create and manage job postings with title, description, required skills, and experience level
- Resume submission: paste or type resume text to submit against a specific job posting
- AI screening engine: keyword and criteria-based scoring algorithm that evaluates resumes against job requirements (skills match, experience, education keywords)
- Screening results dashboard: view all screened resumes ranked by match score with detailed breakdown
- Score breakdown: per-category scores (skills match, experience, education, overall fit)
- Candidate status management: mark candidates as shortlisted, rejected, or under review

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: Job posting CRUD (id, title, description, requiredSkills[], experienceLevel, createdAt)
2. Backend: Resume submission storage (id, jobId, candidateName, email, resumeText, score, breakdown, status, createdAt)
3. Backend: Screening logic — score resume against job criteria using keyword frequency, skill matching, experience keyword detection
4. Backend: Candidate status update (shortlisted | rejected | reviewing)
5. Backend: Queries — list jobs, list resumes by job, get screening result
6. Frontend: Dashboard with job postings list and candidate counts
7. Frontend: Create job posting form (title, description, required skills tags, experience level)
8. Frontend: Resume submission form (paste resume text, candidate name, email)
9. Frontend: Results view — ranked candidate list with score bars, breakdown, and status controls
