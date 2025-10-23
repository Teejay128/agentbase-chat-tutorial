import { NextRequest, NextResponse } from "next/server";
import { getAgentbaseClient } from "@/lib/agentClient";

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();

		const { message, session, mode, system, rules } = body;

		// message is the only required field
		if (!message) {
			return NextResponse.json(
				{ error: "Message is required" },
				{ status: 400 }
			);
		}

		// Get the singleton client instance
		const agentbase = getAgentbaseClient();

		const params = {
			message,
			...(session && { session }),
			...(mode && { mode }),
			...(system && { system }),
			...(rules && { rules }),
		};

		// Get the event stream from the agent
		const agentStream = await agentbase.runAgent(params);

		// Define a delimiter to split chunks on the client
		const DELIMITER = "<<<END_OF_CHUNK>>>";

		// Create a new ReadableStream to pipe the response
		const stream = new ReadableStream({
			async start(controller) {
				const encoder = new TextEncoder();

				try {
					// Forward each chunk from the Agentbase stream
					for await (const chunk of agentStream) {
						const jsonChunk =
							typeof chunk === "string"
								? JSON.stringify({ message: chunk })
								: JSON.stringify(chunk);

						// Enqueue the chunk followed by the delimiter
						controller.enqueue(
							encoder.encode(jsonChunk + DELIMITER)
						);

						// Artificial delay to better visualize streaming in the tutorial
						await new Promise((r) => setTimeout(r, 1000));
					}

					controller.close();
				} catch (err) {
					controller.error(err);
				}
			},
		});

		// Return the stream
		return new Response(stream, {
			headers: {
				"Content-Type": "application/json; charset=utf-8",
				"Cache-Control": "no-cache",
			},
		});
	} catch (error) {
		console.log(error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
