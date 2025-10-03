
import { TaskConfig } from "payload"



export const Extract: TaskConfig<'extract'> = {
    slug: "extract",
    inputSchema: [
        {
            name: "filename",
            type: "text",
            required: false,
        }
    ],
    outputSchema: [],
    handler: async ({ input, job, req }) => {
        // after transcribing the meeting,
        // analyze it to extract key information
        // and format it for our CMS


        console.log("testing from transcribe task!")
        return {
        output: {
            message: "Test task completed successfully"
        }
        }
    }
}