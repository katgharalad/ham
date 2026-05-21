export type SourceConfidence =
  | "documented"
  | "inferred"
  | "industry-pattern"
  | "fde-assumption";

export type AbstractionLevel =
  | "beginner"
  | "intermediate"
  | "system-design"
  | "fde";

export type CaseStudy = {
  id: string;
  name: string;
  industry: string;
  theme: string;
  beginnerSummary: string;
  oneLineLesson: string;
  technicalFocus: string[];
  businessFocus: string[];

  documentedFacts: {
    text: string;
    confidence: SourceConfidence;
  }[];

  hammingSolution: {
    summary: string;
    automated: string[];
    scenarioCreation: string;
    callExecution: string;
    evaluation: string;
    resultsUsage: string[];
  };

  businessProblem: {
    workflow: string;
    painPoints: string[];
    manualProcessFailure: string[];
    stakeholders: string[];
    businessRisks: string[];
    industryMetrics: {
      metric: string;
      whyItMatters: string;
      exampleTarget?: string;
    }[];
  };

  technicalWorkflow: {
    summary: string;
    steps: {
      id: string;
      title: string;
      beginnerExplanation: string;
      technicalExplanation: string;
      systemDesignView?: string;
      fdeExplanation?: string;
      input?: string;
      output?: string;
      stateChange?: string;
      possibleFailures: string[];
    }[];
  };

  systemDesign: {
    components: {
      name: string;
      role: string;
      beginnerExplanation: string;
      technicalDetails: string[];
      implementationChoices: string[];
      failureModes: string[];
    }[];
    dataFlow: string[];
    stateModel?: string;
    concurrencyModel?: string;
    observabilityModel?: string;
  };

  scenarioExamples: {
    title: string;
    persona: string;
    objective: string;
    environment: string[];
    variables: string[];
    passCriteria: string[];
    failureModes: string[];
    evaluatorRubric: string[];
  }[];

  evaluationRubric: {
    category: string;
    beginnerMeaning: string;
    technicalCheck: string;
    businessImportance: string;
    examplePass: string;
    exampleFail: string;
  }[];

  fdeLens: {
    discoveryQuestions: string[];
    technicalQuestions: string[];
    businessQuestions: string[];
    buyerObjections: {
      objection: string;
      response: string;
    }[];
    roiFrame: string[];
    deploymentRisks: string[];
    successMetrics: string[];
    stakeholderPitch: {
      stakeholder: string;
      message: string;
    }[];
  };

  buildFromScratch: {
    mvpSteps: string[];
    dataStructures: string[];
    pseudoCode: string;
    yamlExample: string;
    requiredServices: string[];
    stretchFeatures: string[];
  };

  keyTakeaways: string[];
};

export type GlossaryTerm = {
  term: string;
  beginner: string;
  technical: string;
  fdeNote?: string;
  related?: string[];
};

export type Pattern = {
  id: string;
  name: string;
  usedIn: string[];
  technical: string;
  business: string;
  implementationHints: string[];
  confidence: SourceConfidence;
};

export type PrepModuleId =
  | "company-product"
  | "voice-ai"
  | "backend"
  | "frontend"
  | "system-design"
  | "evals-observability"
  | "fde-business"
  | "behavioral"
  | "competitors"
  | "questions-to-ask"
  | "mock-drills";

export type PrepTopic = {
  id: string;
  title: string;
  confidence: SourceConfidence;
  tags?: string[];
  beginner?: string;
  technical: string;
  interviewAnswer: string;
  fdeAngle?: string;
  followUps?: string[];
  mistakesToAvoid?: string[];
  relatedCaseIds?: string[];
  relatedPatternIds?: string[];
  websiteRef?: string;
};

export type PrepModule = {
  id: PrepModuleId;
  title: string;
  description: string;
  icon?: string;
  topics: PrepTopic[];
};

export type SystemDesignPrompt = {
  id: string;
  title: string;
  prompt: string;
  requirements: string[];
  scaffold: string[];
  tradeoffs: string[];
  hammingMapping: string;
  confidence: SourceConfidence;
};

export type ExpandedPattern = Pattern & {
  category:
    | "simulation"
    | "evaluation"
    | "monitoring"
    | "enterprise"
    | "integration";
  websiteFeature?: string;
  antiPatterns: string[];
  interviewQuestions: string[];
  systemDesignNotes: string[];
  relatedModuleIds: PrepModuleId[];
  caseStudyIds: string[];
  deepDive: {
    whenToUse: string;
    whenNotToUse: string;
    failureStories: string[];
    metricsToCite: string[];
  };
};

export type ArchitectureNode = {
  id: string;
  name: string;
  layer: number;
  beginnerExplanation: string;
  technicalFunction: string;
  implementationChoices: string[];
  possibleTechnologies: string[];
  dataStored: string[];
  commonBugs: string[];
  fdeQuestion: string;
  confidence: SourceConfidence;
  connections: string[];
};

export type IndustryMetric = {
  id: string;
  name: string;
  definition: string;
  technicalMeasurement: string;
  businessRelevance: string;
  exampleUseCase: string;
  exampleTarget?: string;
};

export type DashboardMetric = {
  id: string;
  name: string;
  category: "technical" | "business";
  beginner: string;
  technical: string;
  business: string;
  howToMeasure: string;
  goodRange: string;
  failureDiagnosis: string;
};

export type InterviewQuestion = {
  id: string;
  question: string;
  beginner: string;
  technical: string;
  fdeAngle: string;
};

export type Flashcard = {
  caseId: string;
  oneLine: string;
  technicalPattern: string;
  businessPattern: string;
  metricToMention: string;
  interviewInsight: string;
};

export type TraceSpan = {
  id: string;
  name: string;
  durationMs: number;
  description: string;
  whyItMatters: string;
  failureModes: string[];
  fdeDebug: string;
  logsToRequest: string[];
};

export type SequentialStep = {
  id: string;
  title: string;
  callerObjective: string;
  transcript: string;
  expectedBackendState: Record<string, unknown>;
  evaluatorCheck: string;
  technicalExplanation: string;
  fdeExplanation: string;
  happyPass: boolean;
  failureExplanation?: string;
};

export type SectionId =
  | "landing"
  | "fundamentals"
  | "cases"
  | "workflow"
  | "sequential"
  | "scenarios"
  | "evaluation"
  | "load"
  | "traces"
  | "architecture"
  | "fde"
  | "metrics"
  | "compare"
  | "roadmaps"
  | "interview"
  | "patterns"
  | "voice-qa";
