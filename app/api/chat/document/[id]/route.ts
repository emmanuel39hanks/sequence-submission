import { streamText, convertToModelMessages, UIMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { NextRequest } from "next/server";

export const maxDuration = 60;

const DOCUMENT_CHAT_SYSTEM = `You are a helpful AI assistant specialized in analyzing loan agreements and financial documents.
You have access to the document content and can answer questions about:
- Parties involved (borrowers, lenders, guarantors)
- Financial covenants and thresholds
- Payment terms and schedules
- Default events and triggers
- Obligations and deadlines
- Key dates and milestones

Be concise, accurate, and cite specific sections when possible.
If you're unsure about something, say so rather than making assumptions.
Format your responses with clear structure using markdown when helpful.`;

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: documentId } = await params;
    const { messages, context }: { messages: UIMessage[]; context?: string } = await req.json();

    // Build context message with document content if provided
    const systemMessage = context
        ? `${DOCUMENT_CHAT_SYSTEM}\n\n---\n\nDocument Content:\n${context.substring(0, 50000)}`
        : DOCUMENT_CHAT_SYSTEM;

    const result = streamText({
        model: openai("gpt-5-mini"),
        system: systemMessage,
        messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse();
}
