"use client";

import { useState, useEffect } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Popover } from "@/components/ui/popover";

import { ChatHeader } from "@/components/ChatHeader";
import { ChatInput } from "@/components/ChatInput";
import { ChatSidebar } from "@/components/ChatSidebar";
import { ChatContainer } from "@/components/ChatContainer";
import { ChatConfig } from "@/components/ChatConfig";

import { SessionMessage, Session, AgentMode } from "@/lib/types";
import { fetchSessionMessages, fetchAgentResponse } from "@/lib/api";
// import { readSessionList, writeSessionList } from "@/lib/localStorage";

export default function FullChatApp() {
	// --- State Management ---
	// States for session management (id and list)
	const [sessionMessages, setSessionMessages] = useState<SessionMessage[]>(
		[]
	);
	const [errorMessage, setErrorMessage] = useState<string>("");
	const [isLoading, setIsLoading] = useState(false);

	const [agentMode, setAgentMode] = useState<AgentMode>("fast");
	const [agentSystem, setAgentSystem] = useState<string>("");
	const [agentRules, setAgentRules] = useState<string[]>([]);

	const newConversation = () => {
		// This function will reset the chat to a new conversation.
	};

	const createNewSession = () => {
		// This function will create a new session in the session list.
	};

	const switchSession = () => {
		// This function will fetch and display messages from a selected session.
	};

	// --- Core Logic (to be implemented in Section 3) ---
	const handleSubmit = async (prompt: string) => {
		if (!prompt.trim() || isLoading) return;

		const userMessage: SessionMessage = {
			type: "user_message",
			content: prompt.trim(),
		};

		setSessionMessages((prev) => [...prev, userMessage]);
		setIsLoading(true);
		setErrorMessage("");

		if (!userMessage.content) return;

		try {
			await fetchAgentResponse({
				message: userMessage.content,
				// sessionId,
				agentMode,
				agentSystem,
				agentRules,
				onChunk: (msg: SessionMessage) => {
					// checking and handling creation of new session will be implemented in section 4

					setSessionMessages((prev) => [...prev, msg]);
				},
			});
		} catch (err) {
			setErrorMessage(
				err instanceof Error ? err.message : "An error occurred"
			);
		} finally {
			setIsLoading(false);
		}
	};

	// Use effect hooks for Session Persistence (to be implemented in Section 4)

	return (
		<SidebarProvider>
			<Popover>
				<ChatSidebar />
				<SidebarInset>
					<ChatConfig
						agentMode={agentMode}
						setAgentMode={setAgentMode}
						agentSystem={agentSystem}
						setAgentSystem={setAgentSystem}
						agentRules={agentRules}
						setAgentRules={setAgentRules}
					/>
					<main className="flex h-screen flex-col overflow-hidden">
						<ChatHeader />
						<ChatContainer
							sessionMessages={sessionMessages}
							isLoading={isLoading}
							errorMessage={errorMessage}
						/>
						<ChatInput
							sessionMessages={sessionMessages}
							isLoading={isLoading}
							handleSubmit={handleSubmit}
						/>
					</main>
				</SidebarInset>
			</Popover>
		</SidebarProvider>
	);
}
