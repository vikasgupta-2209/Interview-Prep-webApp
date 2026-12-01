const { GoogleGenAI } = require("@google/genai");
const { zodToJsonSchema } = require("zod-to-json-schema");
const { reportSchema, givePrompt } = require("./describePrompt.service.js");


const geminiJsonSchema = zodToJsonSchema(reportSchema, {
    target: "openApi3",
    $refStrategy: "none",
});




// Detect a broken Zod conversion before sending an unconstrained request.
for (const field of [
    "technicalQuestions",
    "behavioralQuestions",
    "skillGaps",
    "preparationPlan",
]) {
    if (geminiJsonSchema.properties?.[field]?.items?.type !== "object") {
        throw new Error(`Generated Gemini schema is missing the object item definition for ${field}.`);
    }
}




async function generateReport({ resume, selfDescription, jobDescription }) {
    const apiKey = process.env.GOOGLE_GENAI_API_KEY;
    if (!apiKey) {
        const error = new Error("Report generation is not configured on the server.");
        error.statusCode = 503;
        throw error;
    }

    const ai = new GoogleGenAI({ apiKey });
    const basePrompt = givePrompt(resume, selfDescription, jobDescription);
    let correction = "";

    // Structured output is constrained by Gemini and checked again by Zod.
    // Retry once with a focused correction if the model still returns bad JSON.
    for (let attempt = 0; attempt < 2; attempt += 1) {
        let response;
        try {
            response = await ai.models.generateContent({
                model: process.env.GOOGLE_GENAI_MODEL || "gemini-3.5-flash-lite",
                contents: `${basePrompt}${correction}`,
                config: {
                    responseMimeType: "application/json",
                    responseJsonSchema: geminiJsonSchema,
                },
            });
        } catch (cause) {
            console.error("Gemini report generation failed:", cause.message);
            const error = new Error("The report service is temporarily unavailable. Please try again.", { cause });
            error.statusCode = 503;
            throw error;
        }

        const text = response.text?.trim();
        if (!text) {
            correction = "\n\nRETRY: Your previous response was empty. Regenerate the complete report as JSON that exactly follows the supplied schema.";
            continue;
        }

        let parsedReport;
        try {
            parsedReport = JSON.parse(text);
        } catch {
            correction = "\n\nRETRY: Your previous response was not valid JSON. Regenerate the complete report as JSON that exactly follows the supplied schema. Return no markdown or text outside the JSON.";
            continue;
        }

        const result = reportSchema.safeParse(parsedReport);
        if (result.success) {
            return result.data;
        }

        console.error("Report validation failed:", result.error.issues);
        const issues = result.error.issues
            .map((issue) => `${issue.path.join(".") || "report"}: ${issue.message}`)
            .join("\n");
        correction = `\n\nRETRY: Your previous output did not pass validation. Correct these issues and regenerate the entire report from the original inputs:\n${issues}\nEvery question, skill gap, and preparation day must be a JSON object with the exact fields required by the schema. Do not return strings in place of objects.`;
    }

    const error = new Error("The AI service could not produce a valid report. Please try again.");
    error.statusCode = 502;
    throw error;
}

module.exports = {generateReport};
