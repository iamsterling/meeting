"use client"

import { Payload } from "payload"
import { useDocumentInfo } from "@payloadcms/ui"

export const TestComponent = async function Component({
    payload
}: {
    payload: Payload
}) {
    const { id } = useDocumentInfo()
    const page = await payload.findByID({
        collection: "recordings",
        id: String(id)
    })

    return <div>
        Custom media player thingy
    </div>
}