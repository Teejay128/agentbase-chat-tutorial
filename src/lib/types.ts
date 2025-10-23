// This type is used by ChatConfig in the static UI
export type AgentMode = "flash" | "fast" | "max";

// Type for API responses, used in Section 3
export interface SessionMessage {
	type: string;
	content?: string;
	session?: string;
	cost?: string | number;
	balance?: number;
	tool_name?: string;
	tool_input?: Record<string, unknown>;
	tool_output?: Record<string, unknown>;
	tool_call_id?: string;
	error?: string;
}

// Type for API requests, used in Section 3
export interface SendMessageParams {
	message: string;
	sessionId?: string | null;
	agentMode?: string;
	agentSystem?: string;
	agentRules?: string[];
	onChunk: (msg: SessionMessage) => void;
}

// Type for session list, used in Section 4
export interface Session {
	id: string;
	title: string;
	timestamp: number;
}
