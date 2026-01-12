
"use server";

import OpenAI from "openai";
import { z } from "zod";
import { zodResponseFormat } from "openai/helpers/zod";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const ClauseSchema = z.object({
    clauses: z.array(
        z.object({
            type: z.enum([
                "termination",
                "indemnification",
                "confidentiality",
                "payment",
                "reporting",
                "compliance",
                "other",
            ]),
            sourceText: z.string(),
            normalizedText: z.string(),
            confidence: z.number(),
        })
    ),
});

export async function classifyClauses(text: string) {
    const completion = await openai.chat.completions.create({
        model: "gpt-4o-2024-08-06",
        messages: [
            {
                role: "system",
                content:
                    `You are a legal expert AI. Analyze the provided legal text and extract key clauses. Classify each clause into standard types: "termination", "indemnification", "confidentiality", "payment", "reporting", "compliance", "other".
                    
                    Return a JSON object with this structure:
                    {
                      "clauses": [
                        {
                          "type": "string",
                          "sourceText": "string",
                          "normalizedText": "string",
                          "confidence": number (0-1)
                        }
                      ]
                    }`,
            },
            {
                role: "user",
                content: text,
            },
        ],
        response_format: { type: "json_object" },
    });

    const content = completion.choices[0].message.content;
    if (!content) return null;
    return JSON.parse(content);
}
