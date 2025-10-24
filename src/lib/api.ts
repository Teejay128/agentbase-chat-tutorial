import { SessionMessage, SendMessageParams } from "@/lib/types";

// Helper function to stream the agent's response
export async function fetchAgentResponse({
	message,
	sessionId,
	agentMode,
	agentSystem,
	agentRules,
	onChunk,
}: SendMessageParams): Promise<SessionMessage[] | void> {
	if (!message.trim()) throw new Error("Message content cannot be empty");

	// Pass only the message for this section
	const body = {
		message,
		...(sessionId && { session: sessionId }),
		...(agentMode && { mode: agentMode }),
		...(agentSystem && { system: agentSystem }),
		...(agentRules && agentRules.length > 0 && { rules: agentRules }),
	};

	// POST request to our backend API route
	const response = await fetch("/api/agent", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});

	// Handle server errors
	if (!response.ok) {
		let errorMessage = `HTTP error! status: ${response.status}`;
		try {
			const errorData = await response.json();
			errorMessage = errorData.error || errorMessage;
		} catch {
			const text = await response.text();
			errorMessage = `Server error (${response.status}): ${text.substring(
				0,
				100
			)}...`;
		}
		throw new Error(errorMessage);
	}

	// Get the reader and decoder for the stream
	const reader = response.body?.getReader();
	const decoder = new TextDecoder();

	if (!reader) throw new Error("No readable stream returned from response.");

	let buffer = "";

	// Read the stream
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;

		buffer += decoder.decode(value).trim();

		// Split the stream by the delimiter from the backend
		const parts = buffer.split("<<<END_OF_CHUNK>>>");
		buffer = parts.pop() || "";

		// Parse and handle each complete chunk
		for (const part of parts) {
			if (!part.trim()) continue;
			try {
				const data = JSON.parse(part);
				onChunk(data);
			} catch (err) {
				console.error("Failed to parse: ", part, err);
			}
		}
	}
}

export async function fetchSessionMessages(
	sessionId: string
): Promise<SessionMessage[]> {
	if (!sessionId) throw new Error("Session ID is required");

	// Call the new dynamic API route to get the session history
	const response = await fetch(`/api/agent/${sessionId}`, {
		method: "GET",
		headers: { "Content-Type": "application/json" },
	});

	// Handle any server-side errors
	if (!response.ok) {
		let errorMessage = `HTTP error! status: ${response.status}`;
		try {
			const errorData = await response.json();
			errorMessage = errorData.error || errorMessage;
		} catch {
			const text = await response.text();
			errorMessage = `Server error (${response.status}): ${text.substring(
				0,
				100
			)}...`;
		}
		throw new Error(errorMessage);
	}

	// Parse the full array of messages from the non-streaming response
	let messages: SessionMessage[];
	try {
		messages = await response.json();
	} catch {
		const text = await response.text();
		throw new Error(`Failed to parse JSON: ${text.substring(0, 100)}...`);
	}

	return messages;
}
