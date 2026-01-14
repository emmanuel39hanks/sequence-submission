import { streamText, convertToModelMessages, UIMessage, tool, stepCountIs } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";

export const maxDuration = 60;

const AGENT_SYSTEM_PROMPT = `You are an AI agent specialized in loan agreement risk management and compliance.
You help loan administrators by:
- Analyzing risks in obligations and covenants
- Drafting waiver letters when breaches occur
- Generating compliance reports
- Suggesting mitigation strategies

Use the available tools to provide actionable help. Be professional and thorough.`;

export async function POST(req: Request) {
    const { messages, obligationContext }: { messages: UIMessage[]; obligationContext?: any } = await req.json();

    const result = streamText({
        model: openai("gpt-5-mini"),
        system: AGENT_SYSTEM_PROMPT + (obligationContext ? `\n\nContext:\n${JSON.stringify(obligationContext, null, 2)}` : ""),
        messages: await convertToModelMessages(messages),
        stopWhen: stepCountIs(5),
        tools: {
            analyzeRisk: tool({
                description: "Perform deep risk analysis on an obligation or covenant. Use when user asks about risk levels, potential impacts, or exposure.",
                inputSchema: z.object({
                    obligationSummary: z.string().describe("Summary of the obligation to analyze"),
                    currentStatus: z.string().describe("Current status: on_track, at_risk, or breached"),
                    threshold: z.string().optional().describe("Threshold value if applicable"),
                    currentValue: z.string().optional().describe("Current value if applicable"),
                }),
                execute: async ({ obligationSummary, currentStatus, threshold, currentValue }) => {
                    // AI-powered risk analysis
                    const riskLevel = currentStatus === "breached" ? "CRITICAL" : currentStatus === "at_risk" ? "HIGH" : "LOW";
                    const impactScore = currentStatus === "breached" ? 9 : currentStatus === "at_risk" ? 6 : 2;

                    return {
                        riskLevel,
                        impactScore,
                        analysis: `Risk analysis for: "${obligationSummary}"`,
                        factors: [
                            "Covenant compliance status",
                            "Historical performance trends",
                            "Market conditions"
                        ],
                        recommendations: [
                            currentStatus === "breached" ? "Immediate waiver request recommended" : "Continue monitoring",
                            "Document all relevant communications",
                            "Prepare contingency plan"
                        ]
                    };
                }
            }),

            draftWaiver: tool({
                description: "Generate a waiver letter template for a covenant breach. Use when user needs to draft a waiver or request lender approval.",
                inputSchema: z.object({
                    covenantName: z.string().describe("Name of the breached covenant"),
                    breachDescription: z.string().describe("Description of the breach"),
                    borrowerName: z.string().describe("Name of the borrowing entity"),
                    proposedRemedy: z.string().optional().describe("Proposed remedy or cure plan"),
                }),
                execute: async ({ covenantName, breachDescription, borrowerName, proposedRemedy }) => {
                    const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

                    return {
                        subject: `Waiver Request - ${covenantName} Covenant`,
                        letterTemplate: `
**WAIVER REQUEST**

Date: ${date}

To: Administrative Agent
Re: Waiver Request for ${covenantName} Covenant Breach

Dear Sir/Madam,

${borrowerName} hereby respectfully requests a waiver from the Lenders under the Credit Agreement dated [DATE] regarding the following covenant breach:

**Covenant Breached:** ${covenantName}
**Nature of Breach:** ${breachDescription}

${proposedRemedy ? `**Proposed Remedy:**\n${proposedRemedy}` : ""}

We believe this breach is temporary and does not materially affect our ability to service the debt. We request the Lenders' favorable consideration of this waiver request.

We remain at your disposal for any additional information.

Respectfully submitted,

[Authorized Officer]
${borrowerName}
                        `.trim()
                    };
                }
            }),

            generateComplianceReport: tool({
                description: "Generate a compliance summary report. Use when user needs an overview of compliance status.",
                inputSchema: z.object({
                    reportPeriod: z.string().describe("Period for the report (e.g., 'Q4 2025')"),
                    totalObligations: z.number().describe("Total number of obligations"),
                    atRiskCount: z.number().describe("Number of at-risk items"),
                    breachedCount: z.number().describe("Number of breached items"),
                }),
                execute: async ({ reportPeriod, totalObligations, atRiskCount, breachedCount }) => {
                    const complianceRate = ((totalObligations - breachedCount) / totalObligations * 100).toFixed(1);

                    return {
                        title: `Compliance Report - ${reportPeriod}`,
                        summary: {
                            totalObligations,
                            compliant: totalObligations - atRiskCount - breachedCount,
                            atRisk: atRiskCount,
                            breached: breachedCount,
                            complianceRate: `${complianceRate}%`
                        },
                        recommendation: breachedCount > 0
                            ? "Immediate attention required for breached covenants"
                            : atRiskCount > 0
                                ? "Proactive monitoring recommended for at-risk items"
                                : "Portfolio in good standing"
                    };
                }
            }),

            suggestMitigation: tool({
                description: "Suggest mitigation strategies for a risk or issue. Use when user asks for solutions or next steps.",
                inputSchema: z.object({
                    issue: z.string().describe("The issue or risk to mitigate"),
                    severity: z.enum(["low", "medium", "high", "critical"]).describe("Severity level"),
                }),
                execute: async ({ issue, severity }) => {
                    const strategies: Record<string, string[]> = {
                        "critical": [
                            "Schedule emergency meeting with lender",
                            "Prepare waiver request immediately",
                            "Document all relevant financials",
                            "Engage legal counsel",
                            "Develop 30-60-90 day cure plan"
                        ],
                        "high": [
                            "Notify lender proactively",
                            "Prepare explanation memo",
                            "Review cure options",
                            "Assess potential covenant modifications"
                        ],
                        "medium": [
                            "Increase monitoring frequency",
                            "Prepare contingency plans",
                            "Review upcoming obligations"
                        ],
                        "low": [
                            "Continue standard monitoring",
                            "Document for audit trail"
                        ]
                    };

                    return {
                        issue,
                        severity,
                        strategies: strategies[severity] || strategies.medium,
                        timeline: severity === "critical" ? "Immediate" :
                            severity === "high" ? "Within 48 hours" :
                                severity === "medium" ? "Within 1 week" : "Ongoing"
                    };
                }
            })
        }
    });

    return result.toUIMessageStreamResponse();
}
