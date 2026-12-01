export type JsonObject = Record<string, unknown>;
export type BankName = 'otp' | 'raiffeisen';

export interface ConfigurationSummaryResponse {
  id: number;
  name: string | null;
}

export interface ConfigurationResponse extends ConfigurationSummaryResponse {
  generationMode: string | null;
  bank?: string | null;
  templateVersion?: string | null;
  promptVersion?: string | null;
  modelName?: string | null;
  modelParameters?: JsonObject | null;
  retrievalTopK?: number | null;
  retrievalMinSimilarity?: number | null;
}

export interface RequestTemplateConfiguration {
  name: string;
  templateVersion: string;
  bank: BankName;
}

export interface RequestLlmConfiguration {
  name: string;
  promptVersion: string;
  modelName: string;
  modelParameters: JsonObject;
  bank: BankName;
}

export interface RequestRagConfiguration {
  name: string;
  bank: BankName;
  retrievalTopK: number;
  retrievalMinSimilarity: number;
  modelName: string;
  modelParameters: JsonObject;
}

export interface RequestConversation {
  title: string;
}

export interface ConversationResponse {
  id: number;
  title: string | null;
  status: string | null;
  createdAt: string;
}

export interface RequestMessage {
  content: string;
  configurationId: number;
}

export interface MessageResponse {
  id: number;
  conversationId: number;
  processingId: number;
  role: string;
  content: string;
  createdAt: string;
}

export interface ConversationRequestMessageResponse {
  id: number;
  content: string | null;
  createdAt: string;
  configurationId?: number | null;
}

export interface ConversationGeneratedMessageResponse {
  content: string | null;
  generationMode: string | null;
  createdAt: string | null;
}

export interface ConversationMessageErrorResponse {
  type: string | null;
  message: string | null;
}

export interface ConversationExchangeResponse {
  processingId: number;
  status: string | null;
  configurationId?: number | null;
  request: ConversationRequestMessageResponse | null;
  response: ConversationGeneratedMessageResponse | null;
  error: ConversationMessageErrorResponse | null;
}

export interface ConversationMessagesResponse {
  conversationId: number;
  messages: ConversationExchangeResponse[] | null;
}

export interface EvaluationResultResponse {
  metric: string | null;
  score: number;
  unit: string | null;
  comment: string | null;
}

export interface GeneratedResponseResultResponse {
  text: string | null;
  generationMode: string | null;
  templateVersion: string | null;
  promptVersion: string | null;
  modelName: string | null;
  processingTimeMs: number;
  sources: ResponseSource[] | null;
}

export interface ResponseSource {
  sourceId: string | null;
  documentName: string | null;
  chunkIndex: number;
  text: string | null;
  startChar: number;
  endChar: number;
  similarity: number;
}

export interface RuleConditionResultResponse {
  field: string | null;
  operator: string | null;
  expected: string | null;
  fieldPresent: boolean;
  isMatched: boolean;
}

export interface RuleEvaluationTraceResponse {
  ruleId: string | null;
  ruleName: string | null;
  prioScore: number;
  isMatched: boolean;
  isSelected: boolean;
  allConditionsMatched: boolean;
  anyConditionsMatched: boolean;
  allConditions: RuleConditionResultResponse[] | null;
  anyConditions: RuleConditionResultResponse[] | null;
}

export interface PreProcessingResultResponse {
  cleanedText: string | null;
  caseType: string | null;
  structuredCaseStateJson: string | null;
}

export interface RuleDecisionResultResponse {
  decision: string | null;
  reason: string | null;
  bank: string | null;
  evaluationTrace: RuleEvaluationTraceResponse[] | null;
}

export interface ResponsePlanResultResponse {
  decision: string | null;
  reason: string | null;
  requiredElementsJson: string | null;
  responseStructureJson: string | null;
  sourcesJson: string | null;
}

export interface ProcessingArtifactsResponse {
  preProcessing: PreProcessingResultResponse | null;
  ruleDecision: RuleDecisionResultResponse | null;
  responsePlan: ResponsePlanResultResponse | null;
  response: GeneratedResponseResultResponse | null;
  evaluationResults: EvaluationResultResponse[] | null;
}

export interface ProcessingErrorResponse {
  type: string | null;
  message: string | null;
}

export interface ProcessingDetailsResponse {
  processing: {
    id: number;
    conversationId: number;
    inputMessageId: number;
    configurationId: number;
    status: string | null;
    errorType: string | null;
    errorMessage: string | null;
    createdAt: string;
    startedAt: string | null;
    finishedAt: string | null;
  } | null;
  message: MessageResponse | null;
  conversation: ConversationResponse | null;
  configuration: {
    id: number;
    name: string | null;
    bank: string | null;
    generationMode: string | null;
    templateVersion: string | null;
    promptVersion: string | null;
    modelName: string | null;
    modelParametersJson: string | null;
    retrievalTopK: number | null;
    retrievalMinSimilarity: number | null;
    createdAt: string;
  } | null;
  preProcessing: (PreProcessingResultResponse & { id: number; processingId: number }) | null;
  rules: {
    id: number;
    processingId: number;
    decision: string | null;
    reason: string | null;
    bank: string | null;
    evaluationTraceJson: string | null;
  } | null;
  responsePlan: (ResponsePlanResultResponse & { id: number; processingId: number }) | null;
  response: {
    id: number;
    processingId: number;
    generationMode: string | null;
    responseText: string | null;
    templateVersion: string | null;
    promptVersion: string | null;
    modelName: string | null;
    modelParametersJson: string | null;
    inputContextJson: string | null;
    ragSourcesJson: string | null;
    processingTimeMs: number;
  } | null;
  evaluationResults: (EvaluationResultResponse & { id: number; processingId: number })[] | null;
  messages: MessageResponse[] | null;
}

export interface ProcessingResultResponse {
  id: number;
  status: string | null;
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  isFinished: boolean;
  resultsAvailable: boolean;
  availabilityMessage: string | null;
  error: ProcessingErrorResponse | null;
  results: ProcessingArtifactsResponse | null;
  details: ProcessingDetailsResponse | null;
}

export interface AiServiceErrorResponse {
  code?: string | null;
  message?: string | null;
  correlation_id?: string | null;
}

export interface AiModel {
  name: string;
  is_default: boolean;
}

export interface AiModelsResponse {
  models: AiModel[];
  success: boolean;
  error: AiServiceErrorResponse | null;
}

export interface AiPreprocessingRequest {
  message: string;
}

export interface AiPreprocessingResponse {
  message: string;
  facts: Record<string, string[]>;
  category: string;
  success: boolean;
  partial_success: boolean;
  warnings: string[];
  error: AiServiceErrorResponse | null;
}

export interface AiGenerateRequest {
  input_data: {
    case_state: JsonObject;
    decision: string;
    reason: string;
    rule_result: JsonObject;
  };
  message: string;
  facts: Record<string, string[]>;
  category: string;
  prompt_name: string;
  model_name: string;
  model_parameters: JsonObject;
}

export interface AiGenerateResponse {
  response: string;
  prompt_version: string;
  model_name: string;
  model_id: string;
  model_parameters: JsonObject;
  success: boolean;
  reference_similarity?: number | null;
  reference_similarity_metric?: string | null;
  error: AiServiceErrorResponse | null;
}
