"use server";

export async function extractDocument(fileUrl: string) {
    const apiKey = process.env.REDUCTO_API_KEY;
    if (!apiKey) {
        throw new Error("REDUCTO_API_KEY is not set");
    }

    console.log("Reducto: Calling parse API with URL:", fileUrl.substring(0, 100) + "...");

    const response = await fetch("https://platform.reducto.ai/parse", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            input: fileUrl,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error("Reducto API Error:", response.status, errorText);
        throw new Error(`Reducto API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // DEBUG: Log response structure
    console.log("Reducto Response received with job_id:", data.job_id);
    console.log("Reducto result.type:", data.result?.type);

    // Handle URL response type - fetch actual content if result is at a URL
    if (data.result?.type === "url" && data.result?.url) {
        console.log("Reducto: Result is at URL, fetching content...");
        const contentResponse = await fetch(data.result.url);
        if (!contentResponse.ok) {
            throw new Error(`Failed to fetch Reducto result from URL: ${contentResponse.status}`);
        }
        const fetchedContent = await contentResponse.json();

        // DEBUG: Log the structure of fetched content
        console.log("Reducto: Fetched content type:", typeof fetchedContent);
        console.log("Reducto: Fetched content isArray:", Array.isArray(fetchedContent));
        if (!Array.isArray(fetchedContent)) {
            console.log("Reducto: Fetched content keys:", Object.keys(fetchedContent));
        }

        // The URL might return either an array of chunks directly, or an object with chunks property
        let chunks: any[];
        if (Array.isArray(fetchedContent)) {
            chunks = fetchedContent;
        } else if (fetchedContent.chunks && Array.isArray(fetchedContent.chunks)) {
            chunks = fetchedContent.chunks;
        } else {
            // Wrap single object in array
            console.log("Reducto: Unexpected content structure, wrapping in array");
            chunks = [fetchedContent];
        }

        console.log("Reducto: Parsed chunks count:", chunks.length);

        // Build markdown from chunks
        const markdown = chunks
            .map((c: any) => c.content || c.text || JSON.stringify(c))
            .join("\n\n");

        console.log("Reducto: Built markdown length:", markdown.length);

        // Return in the expected format
        return {
            ...data,
            result: {
                type: "full",
                chunks: chunks,
                markdown: markdown,
            }
        };
    }

    // For "full" type, add markdown from chunks if missing
    if (data.result?.type === "full" && data.result?.chunks && !data.result?.markdown) {
        data.result.markdown = data.result.chunks
            .map((c: any) => c.content || c.text || "")
            .join("\n\n");
    }

    console.log("Reducto: Chunks count:", data.result?.chunks?.length);
    console.log("Reducto: Markdown length:", data.result?.markdown?.length);

    return data;
}
