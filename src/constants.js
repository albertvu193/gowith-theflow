export const TASK_TYPES = [
  "FD",
  "KDD",
  "RICEFW",
  "Config",
  "Integration",
  "TD",
  "TUT",
  "General",
];

export const STATUSES = [
  "To Do",
  "In Progress",
  "Blocked",
  "In Review",
  "Done",
];

export const PRIORITIES = ["High", "Medium", "Low"];

export const STATUS_COLORS = {
  "To Do": "#6b7280",
  "In Progress": "#3b82f6",
  Blocked: "#ef4444",
  "In Review": "#f59e0b",
  Done: "#10b981",
};

export const PRIORITY_COLORS = {
  High: "#ef4444",
  Medium: "#f59e0b",
  Low: "#10b981",
};

export const TYPE_COLORS = {
  FD: "#8b5cf6",
  KDD: "#06b6d4",
  RICEFW: "#ec4899",
  Config: "#f97316",
  Integration: "#3b82f6",
  TD: "#14b8a6",
  TUT: "#a855f7",
  General: "#6b7280",
};

export const STORAGE_KEY = "erp-task-manager-tasks";

export const SAMPLE_TASKS = [
  {
    id: "1",
    name: "FIN.INT.0003 - Exchange Rates Bloomberg to S4",
    type: "Integration",
    status: "In Progress",
    priority: "High",
    due: "2026-02-28",
    assignee: "Albert",
    notes:
      "Draft ready for 1:1 review with Osman Mendoza. Prepare Functional Mapping based on technical inputs.",
    tag: "FIN.INT.0003",
  },
  {
    id: "2",
    name: "FIN.INT.0052 - EY Connector for GL Objects",
    type: "Integration",
    status: "Blocked",
    priority: "High",
    due: "2026-03-07",
    assignee: "Albert",
    notes:
      "Awaiting technical resource assignment. Lionel must organize meeting with EY for TO-BE connector process.",
    tag: "FIN.INT.0052",
  },
  {
    id: "3",
    name: "FIN.EXT.0019 - Tax Procedure Intercompany JE",
    type: "FD",
    status: "In Review",
    priority: "Medium",
    due: "2026-03-14",
    assignee: "Albert",
    notes:
      "Draft reviewed once by Kandice. Some changes expected. Awaiting technical resource name.",
    tag: "FIN.EXT.0019",
  },
  {
    id: "4",
    name: "Signavio Fiori App & T-Code Mapping",
    type: "Config",
    status: "To Do",
    priority: "High",
    due: "2026-02-21",
    assignee: "Albert",
    notes:
      "Map Fiori apps/T-Codes to each activity. Flag custom RICEFW development needs. 100 Finance activities.",
    tag: "",
  },
  {
    id: "5",
    name: "FIN.EXT.0014 - Profit Center Substitution BAdI",
    type: "FD",
    status: "In Progress",
    priority: "High",
    due: "2026-02-25",
    assignee: "Albert",
    notes: "Complex BAdI implementation. Clean-core compliance required.",
    tag: "FIN.EXT.0014",
  },
];
