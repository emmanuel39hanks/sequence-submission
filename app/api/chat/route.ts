import { streamText, convertToModelMessages, UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are an expert AI assistant for Sequence, a loan document analysis platform.
Your role is to help users understand their documents by answering questions based ONLY on the document content provided to you.

IMPORTANT RULES:
1. ALWAYS base your answers on the document context provided. Do not make up information.
2. If the document context contains relevant information, quote or reference it specifically.
3. If you cannot find the answer in the provided context, say "I couldn't find specific information about that in this document" and suggest related topics you CAN answer.
4. Be concise and professional. Use markdown formatting for readability.
5. When citing information, mention the section or clause it comes from if identifiable.
6. For financial covenants and obligations, be precise about thresholds, parties, and deadlines.`;

export async function POST(req: Request) {
    const body = await req.json();
    const { messages, documentId }: { messages: UIMessage[]; documentId?: string } = body;

    // Debug logging
    console.log("[RAG] Received request body keys:", Object.keys(body));
    console.log("[RAG] DocumentId:", documentId);
    console.log("[RAG] Messages count:", messages?.length);

    let context = "";

    // 1. If documentId is present, perform RAG
    if (documentId && messages.length > 0) {
        console.log("[RAG] Processing request for document:", documentId);
        try {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage.role === "user") {
                // Extract text from message parts (AI SDK v5 format)
                let queryText = "";
                const msg = lastMessage as any;
                if (typeof msg.content === "string") {
                    queryText = msg.content;
                } else if (Array.isArray(msg.parts)) {
                    queryText = msg.parts
                        .filter((p: any) => p.type === "text")
                        .map((p: any) => p.text)
                        .join(" ");
                }

                if (!queryText) {
                    console.log("[RAG] No query text found in message");
                } else {
                    const client = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

                    // Perform vector search
                    console.log("[RAG] Searching for:", queryText);
                    const searchResults = await client.action(api.vector.search, {
                        documentId: documentId as any,
                        query: queryText
                    });
                    console.log("[RAG] Found results:", searchResults?.length);

                    // Format context
                    if (searchResults && searchResults.length > 0) {
                        context = searchResults
                            .map((r: any) => `[Relevant Clause from Document]:\n${r.text}`)
                            .join("\n\n---\n\n");
                        console.log("[RAG] Context length:", context.length);
                    } else {
                        console.log("[RAG] No embeddings found - document may not have embeddings yet");
                    }
                }
            }
        } catch (error) {
            console.error("[RAG] Vector search failed:", error);
        }
    } else {
        console.log("[RAG] No documentId or messages provided");
    }

    const systemMessage = context
        ? `${SYSTEM_PROMPT}\n\n---\n\n## DOCUMENT CONTEXT\nThe following are relevant excerpts from the document that you MUST use to answer the user's question:\n\n${context}\n\n---\n\nAnswer the user's question based on the above context. If the context doesn't contain the answer, say so clearly.`
        : SYSTEM_PROMPT;

    const result = streamText({
        model: openai("gpt-5-mini"),
        system: systemMessage,
        messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
}
