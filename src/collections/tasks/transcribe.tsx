import { TaskConfig, getPayload } from "payload"
import { execa } from "execa"
import fs from "node:fs"
import path from "node:path"
import ffmpegPath from "ffmpeg-static"
import { fileURLToPath } from "url"
import { OpenAI } from "openai"
import payloadConfig from "@/payload.config"

const __filename = fileURLToPath(import.meta.url)
const __dirname  = path.dirname(__filename)
const { experimental_transcribe: transcribe } = await import("ai")

const baseDir = path.resolve(__dirname, "..", "media")


export const Transcribe: TaskConfig<'transcribe'> = {
  slug: "transcribe",
  inputSchema: [
    { name: "id", type: "text", required: true },
    { name: "filename", type: "text", required: true },
    { name: "filesize", type: "number", required: true }
  ],
  outputSchema: [{ name: "transcription", type: "text" }],
  handler: async ({ inlineTask, input, req }) => {
    console.log("🔍 RAW INPUT:", input)
    console.log("🔍 INPUT ID:", input.id, typeof input.id)
    console.log("🔍 INPUT FILENAME:", input.filename)
    
    const _openai = new OpenAI()

    // const t = await transcribe({
    //   model: openai.transcription("whisper-1"),
    //   audio: fs.readFileSync(path.join(path.resolve(__dirname, "..", "..", "media"), input.filename)),
    //   providerOptions: {
    //     response_format: "srt"
    //   }
    // })


    const transcript = await _openai.audio.transcriptions.create({
      model: "whisper-1",
      file: fs.createReadStream(path.join(path.resolve(__dirname, "..", "..", "media"), input.filename)),
      response_format: "srt"
    })

    const m = transcript
      .trim()
      .split(/\r?\n\r?\n/) // split on blank lines
      .map(chunk => {
        const lines = chunk.split(/\r?\n/)
        const timeLine = lines[1] // "00:00:00,000 --> 00:00:04,520"
        const text = lines.slice(2).join(" ")

        // take the start timestamp only
        const start = timeLine?.split("-->")?.[0]?.trim() ?? "00:00:00,000"

        // convert to ms
        const [hh, mm, ssMs] = start.split(":")
        const [ss, ms] = ssMs.split(",")
        const timeMs = (+hh * 3600 + +mm * 60 + +ss) * 1000 + +ms

        return {
          time: timeMs,
          text,
        }
      })

  
    // console.log("RESPONSE", m)

    console.log("input", input)

    
    
    try {
      console.log("💾 Getting fresh payload instance...")
      const payload = await getPayload({ config: payloadConfig })
      
      // First, let's see if the record exists AT ALL
      console.log(`🔍 Checking if record ${input.id} exists...`)
      try {
        const existing = await payload.findByID({
          collection: "recordings",
          id: String(input.id),
          overrideAccess: true
        })
        console.log("✅ Record found:", { id: existing.id, filename: existing.filename })
      } catch (findError) {
        console.log("❌ Record not found during lookup:", findError instanceof Error ? findError.message : String(findError))
        
        // Let's see what records DO exist
        const allRecords = await payload.find({
          collection: "recordings",
          overrideAccess: true,
          sort: '-createdAt',
          limit: 5
        })
        console.log("📋 Recent records:", allRecords.docs.map(doc => ({ id: doc.id, filename: doc.filename, createdAt: doc.createdAt })))
        
        throw new Error(`Record ${input.id} not found in database`)
      }
      
      console.log("💾 Updating transcript with override access...")
      
      // Update the recording with all transcript blocks at once
      const update = await payload.update({
        collection: "recordings",
        id: String(input.id), // Convert to string
        overrideAccess: true, // Bypass access control
        data: {
          transcript: m.map(({ time, text }) => ({
            blockType: "cue", 
            time,
            text
          }))
        }
      })

      console.log("✅ Update successful:", update.id)
    } catch (error) {
      console.error("❌ Update failed:", error instanceof Error ? error.message : String(error))
      console.error("❌ Full error:", error)
    }

    return {
      output: {
        // transcription: t.text
      }
    }
  }
}






//   console.log(input)
//   const filePath = path.join(path.resolve(dirname, "../media"), input.filename)
//   if (!fs.existsSync(filePath)) {
//      req.payload.logger.error(`file is missing at ${filePath}`)
//   }

// await inlineTask("extract", {
//   task: Extract,
//   // task: Extract
// })













/*

  

        


   
        if (!transcription.text) throw new Error("No transcription text found")
        const { text } = await generateText({
          model: openai("gpt-3.5-turbo"),
          system: "",
          messages: [
            { role: "user", content: "Process this transcript into a structured meeting summary by adding timestamps at every 30–60 seconds and speaker changes, extracting key phrases that capture the most important ideas, writing short highlights of major topics in 2–3 sentences, and clearly listing action items with owners and deadlines where mentioned. Include any explicit decisions reached as well as open follow-ups or unresolved questions. Organize the output under the headings: Timestamps, Key Phrases, Highlights, Action Items, Decisions, and Follow-ups." },
            { role: "user", content: transcription.text }
          ]
        })
        console.log("MEW2", text)
        
        
        // payload.update({
        //   collection: "recordings",
        //   id: doc.id,
        //   data: {
        //     timestamps: text
        //   },
        //})
        



        //  create a new transcription entry in the transcripts collection
        //  attach the new transcription entry to the recording entry


        // TO DO:
        // timestamps
        // key phrases
        // highlights
        // action items !!!!
        // decisions
        // follow-ups


*/
