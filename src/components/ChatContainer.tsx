"use client";

import { useEffect, useRef } from "react";

import {
	ChatContainerContent,
	ChatContainerRoot,
} from "@/components/ui/chat-container";
import { ScrollButton } from "@/components/ui/scroll-button";

import {
	LoadingMessage,
	ErrorMessage,
	UserMessage,
	AgentThinking,
	AgentToolUse,
	AgentResponse,
	AgentCost,
	AgentCompleted,
} from "@/components/ChatMessages";

// import { SessionMessage } from "@/lib/types";

// interface ChatContainerProps {
//   sessionMessages: SessionMessage[];
//   isLoading: boolean;
//   errorMessage: string;
// }

export function ChatContainer() {
	// Props (sessionMessages, isLoading, etc.) added in Section 3
	const chatContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const container = chatContainerRef.current;
		if (!container) return;

		const isNearBottom =
			container.scrollHeight -
				container.scrollTop -
				container.clientHeight <
			150;

		if (isNearBottom) {
			container.scrollTo({
				top: container.scrollHeight,
				behavior: "smooth",
			});
		}
	}, []); // add `sessionMessages` in dependency array

	return (
		<div ref={chatContainerRef} className="relative flex-1 overflow-y-auto">
			<ChatContainerRoot>
				<ChatContainerContent className="mx-auto w-full px-2 py-6 flex flex-col space-y-3 animate-fadeIn transition-all duration-300">
					<div></div>
					{/*
					 * Dynamic rendering logic added in Section 3:
					 * - `sessionMessages.map(...)`
					 * - `{isLoading && <LoadingMessage />}`
					 * - `{errorMessage && <ErrorMessage />}`
					 */}
				</ChatContainerContent>
				<div className="absolute bottom-4 left-1/2 flex w-full max-w-3xl -translate-x-1/2 justify-end px-5">
					<ScrollButton className="shadow-sm" />
				</div>
			</ChatContainerRoot>
		</div>
	);
}
