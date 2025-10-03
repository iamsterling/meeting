import fs, { readFile } from "fs"
import { generateText } from "ai"
import { experimental_transcribe as transcribe } from "ai"
import OpenAI from 'openai'
import path from "path"
import { getPayload, type CollectionConfig } from 'payload'
import { fileURLToPath } from "url"
// import openai from "openai"
import { openai } from "@ai-sdk/openai"
import payloadConfig from "@/payload.config"
import { TestComponent } from "@/test"
// Custom block component will be loaded from the path specified in admin config


const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)


export const Recordings: CollectionConfig = {
  slug: 'recordings',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: "timestamps",
      type: "text",
    },
    {
      name: "transcript",
      type: "blocks",
      blocks: [
        {
          slug: "cue",
          fields: [
            { name: "time", type: "number"},
            { name: "text", type: "text" }
          ]
        }
      ]
    }
  ],
  upload: {
    staticDir: path.resolve(dirname, '../media'),
  },
  hooks: {
    afterOperation: [
      async ({ req, operation, result }) => {
        // Only trigger on create operations
        if (operation !== 'create') return
        
        console.log("🎯 Operation:", operation)
        console.log("🎯 Result object:", { id: result?.id, filename: result?.filename, filesize: result?.filesize })
        
        if (!result?.filename) {
          console.log("❌ No filename, skipping transcription")
          return
        }
        
        if (!result?.id) {
          console.log("❌ No ID in result, skipping transcription")
          return
        }
        const job = await req.payload.jobs.queue({
          task: "transcribe",
          input: {
            id: result.id,
            filename: result.filename,
            filesize: result.filesize
          }
        })
        
        console.log("✅ Job queued:", job.id)
        console.log("📋 Job details:", { taskSlug: job.taskSlug, input: job.input })
        
        // Run the job after a 3-second delay to allow transaction to commit
        setTimeout(async () => {
          console.log("⏰ Running delayed transcription job...")
          try {
            await req.payload.jobs.runByID({ id: job.id })
            console.log("✅ Delayed job completed successfully")
          } catch (error) {
            console.error("❌ Delayed job failed:", error)
          }
        }, 3000)
        
        return null
      }
      // async ({ req, operation }) => {
        // if anything that isnt the upload is changing
        // if (doc === previousDoc || doc.filename === previousDoc.filename) return null








        // const test = await req.payload.jobs.queue({
        //   task: "transcribe",
        //   input: {
        //     // filename: doc.filename,
        //     ...doc
        //   }
        // })


        // const { docs } = await req.payload.find({
        //   collection: "payload-jobs",
        //   where: {
        //     id: {
        //       equals: test.id
        //     }
        //   },
        //   // depth: 1,
        // })
        // console.log("OUTPUT", docs[0].log![0].output)





        // return null
      // }
    ],
  }
}
