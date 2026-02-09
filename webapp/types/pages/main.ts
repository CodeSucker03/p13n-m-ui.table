import type { WithResults } from "../odata";
import type { Dict } from "../utils";

export interface DetailRouteArgs {
  stepId: string;
  substepId: string;
  layout?: string;
}

interface ODataMetadata {
  id: string;
  uri: string;
  type: string;
}

export interface RouteArguments {}

export interface TaskItem {
  __metadata: ODataMetadata;
  Step: string;
  Substep: string;
  Task: string;
  TaskDescr: string;
  WiText: string;
  WiId: string;
  WiCd: string;
  WiCt: string; // ISO 8601 duration format (e.g., "PT00H00M00S")
  WiPrio: string;
  WiStat: string;
  WiAed: string; // Date/Time info
  WiForwBy: string;
  Screen: string;
  Magms: string;
  Mancc: string;
}

export interface TreeNode {
  NodeID: string;
  HierarchyLevel: number;
  Description: string;
  ParentNodeID: string | null;
  Icon: string;
  IsParent: boolean;
  Count: number;
  Nodes: TreeNode[];
}


export interface SubStep {
  Step: string;
  Substep: string;
  SubstepDescr: string;
  Count: string;
  ToTaskList: WithResults<Dict>;
}

export interface StepItem {
  Step: string;
  StepDescr: string;
  ToSubstepList: WithResults<SubStep[]>;
}

/**
 * The structure for the "queries" JSONModel
 */
export interface QueriesModelData {
  ActiveQueries: TreeNode[];
}

export interface FieldValueHelpItem {
  FieldKey: string;
  FieldValue: string;
  FieldName: string;
}
