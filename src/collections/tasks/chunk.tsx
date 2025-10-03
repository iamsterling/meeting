
import { TaskConfig } from "payload"



export const Chunk: TaskConfig<'chunk'> = {
    slug: "chunk",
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


        console.log("testing from chunk task!")
        return {
        output: {
            message: "chunk task completed successfully"
        }
        }
    }
}