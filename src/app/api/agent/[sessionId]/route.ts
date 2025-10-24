import { NextRequest, NextResponse } from "next/server";
import { getAgentbaseClient } from "@/lib/agentClient";

// GET /api/agent/[sessionId]
export async function GET(
	_request: NextRequest,
	context: { params: Promise<{ sessionId: string }> }
) {
	try {
		// Get the session ID from the dynamic URL parameter
		const { sessionId } = await context.params;

		if (!sessionId) {
			return NextResponse.json(
				{ error: "Missing session ID" },
				{ status: 400 }
			);
		}

		const agentbase = getAgentbaseClient();

		// Use the SDK to fetch the history for the given session
		const retrievedMessages = await agentbase.messages.get({
			session: sessionId,
		});

		// The SDK returns an async iterator; we collect all messages into an array
		const messages = [];
		for await (const response of retrievedMessages) {
			messages.push(response);
		}

		// Unlike streaming a new response, we're loading past history.
		// It's more efficient to send the entire conversation at once as a single JSON payload.
		return NextResponse.json(messages);
	} catch (error) {
		console.error(error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
