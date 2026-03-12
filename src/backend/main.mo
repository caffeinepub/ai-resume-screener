import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public type JobPosting = {
    id : Nat;
    title : Text;
    description : Text;
    requiredSkills : [Text];
    experienceLevel : Text;
  };

  public type ResumeSubmission = {
    id : Nat;
    candidateName : Text;
    email : Text;
    resumeText : Text;
    jobId : Nat;
    skillsScore : Nat;
    experienceScore : Nat;
    educationScore : Nat;
    overallScore : Nat;
    status : Text;
    createdAt : Int;
  };

  module CompareResumeSubmission {
    public func compare(a : ResumeSubmission, b : ResumeSubmission) : Order.Order {
      Nat.compare(b.overallScore, a.overallScore);
    };
  };

  type JobsStore = Map.Map<Nat, JobPosting>;
  type ResumesStore = Map.Map<Nat, ResumeSubmission>;

  let jobs = Map.empty<Nat, JobPosting>();
  let resumes = Map.empty<Nat, ResumeSubmission>();

  var nextJobId = 1;
  var nextResumeId = 1;

  public shared ({ caller }) func createJob(title : Text, description : Text, requiredSkills : [Text], experienceLevel : Text) : async Nat {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can create jobs");
    };

    let job : JobPosting = {
      id = nextJobId;
      title;
      description;
      requiredSkills;
      experienceLevel;
    };

    jobs.add(nextJobId, job);
    nextJobId += 1;
    job.id;
  };

  public query ({ caller }) func getJob(jobId : Nat) : async ?JobPosting {
    jobs.get(jobId);
  };

  public query ({ caller }) func getAllJobs() : async [JobPosting] {
    jobs.values().toArray();
  };

  public shared ({ caller }) func deleteJob(jobId : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can delete jobs");
    };

    if (not jobs.containsKey(jobId)) {
      Runtime.trap("Job not found");
    };

    jobs.remove(jobId);
  };

  public shared ({ caller }) func submitResume(candidateName : Text, email : Text, resumeText : Text, jobId : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit resumes");
    };

    if (not jobs.containsKey(jobId)) {
      Runtime.trap("Job not found");
    };

    let job = switch (jobs.get(jobId)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) { job };
    };

    let skillsScore = calculateSkillsScore(resumeText, job.requiredSkills);
    let experienceScore = calculateExperienceScore(resumeText);
    let educationScore = calculateEducationScore(resumeText);
    let overallScore = (skillsScore * 50 + experienceScore * 30 + educationScore * 20) / 100;

    let resume : ResumeSubmission = {
      id = nextResumeId;
      candidateName;
      email;
      resumeText;
      jobId;
      skillsScore;
      experienceScore;
      educationScore;
      overallScore;
      status = "reviewing";
      createdAt = Time.now();
    };

    resumes.add(nextResumeId, resume);
    nextResumeId += 1;
    resume.id;
  };

  public shared ({ caller }) func updateResumeStatus(resumeId : Nat, status : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can update status");
    };

    if (not resumes.containsKey(resumeId)) {
      Runtime.trap("Resume not found");
    };

    switch (resumes.get(resumeId)) {
      case (null) { Runtime.trap("Resume not found") };
      case (?resume) {
        let updatedResume : ResumeSubmission = {
          id = resume.id;
          candidateName = resume.candidateName;
          email = resume.email;
          resumeText = resume.resumeText;
          jobId = resume.jobId;
          skillsScore = resume.skillsScore;
          experienceScore = resume.experienceScore;
          educationScore = resume.educationScore;
          overallScore = resume.overallScore;
          status;
          createdAt = resume.createdAt;
        };
        resumes.add(resumeId, updatedResume);
      };
    };
  };

  public query ({ caller }) func getResumesByJobId(jobId : Nat) : async [ResumeSubmission] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view resumes");
    };

    let filtered = resumes.values().toArray().filter(func(resume) { resume.jobId == jobId });
    filtered.sort();
  };

  public query ({ caller }) func getResume(resumeId : Nat) : async ?ResumeSubmission {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view resumes");
    };

    resumes.get(resumeId);
  };

  public query ({ caller }) func getJobStats(jobId : Nat) : async {
    totalResumes : Nat;
    avgScore : Nat;
    shortlistedCount : Nat;
  } {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view job statistics");
    };

    let jobResumes = resumes.values().toArray().filter(func(r) { r.jobId == jobId });
    let total = jobResumes.size();

    if (total == 0) {
      return {
        totalResumes = 0;
        avgScore = 0;
        shortlistedCount = 0;
      };
    };

    let sumScores = jobResumes.foldLeft(0, func(acc, r) { acc + r.overallScore });
    let shortlisted = jobResumes.foldLeft(0, func(acc, r) { acc + (if (r.status == "shortlisted") { 1 } else { 0 }) });

    {
      totalResumes = total;
      avgScore = sumScores / total;
      shortlistedCount = shortlisted;
    };
  };

  func containsIgnoringCase(text : Text, pattern : Text) : Bool {
    text.toLower().contains(#text(pattern));
  };

  func calculateSkillsScore(resumeText : Text, requiredSkills : [Text]) : Nat {
    let lowerResume = resumeText.toLower();
    var matches = 0;

    for (skill in requiredSkills.values()) {
      if (lowerResume.contains(#text(skill.toLower()))) {
        matches += 1;
      };
    };

    if (requiredSkills.size() == 0) { return 0 };
    (matches * 100) / requiredSkills.size();
  };

  func calculateExperienceScore(resumeText : Text) : Nat {
    let lowerResume = resumeText.toLower();
    if (containsIgnoringCase(lowerResume, "senior") or containsIgnoringCase(lowerResume, "lead") or containsIgnoringCase(lowerResume, "principal")) { return 90 };
    if (containsIgnoringCase(lowerResume, "mid") or containsIgnoringCase(lowerResume, "intermediate")) { return 60 };
    if (containsIgnoringCase(lowerResume, "junior") or containsIgnoringCase(lowerResume, "entry") or containsIgnoringCase(lowerResume, "intern")) { return 30 };
    50;
  };

  func calculateEducationScore(resumeText : Text) : Nat {
    let lowerResume = resumeText.toLower();
    if (containsIgnoringCase(lowerResume, "phd") or containsIgnoringCase(lowerResume, "doctorate")) { return 100 };
    if (containsIgnoringCase(lowerResume, "master") or containsIgnoringCase(lowerResume, "mba")) { return 80 };
    if (containsIgnoringCase(lowerResume, "bachelor") or containsIgnoringCase(lowerResume, "degree")) { return 60 };
    40;
  };
};
