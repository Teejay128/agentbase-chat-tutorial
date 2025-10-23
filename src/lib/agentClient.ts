import { Agentbase } from "agentbase-sdk";

// Initialize a singleton client instance
let agentbase: Agentbase | null = null;

export function getAgentbaseClient(): Agentbase {
	// Reuse existing client if it exists
	if (agentbase) return agentbase;

	// Get API key from environment
	const apiKey = process.env.AGENTBASE_API_KEY;
	if (!apiKey) {
		throw new Error("AGENTBASE_API_KEY not found in environment variables");
	}

	// Create and cache the new client instance
	agentbase = new Agentbase({ apiKey });
	return agentbase;
}
