"use client"

import { useActionState, useEffect } from "react"
import { testAction } from "./unauthorized.action"
import { revalidatePath } from "next/cache"
import { usePathname, useRouter } from "next/navigation"

export default function UnauthorizedPage() {

    console.log("unauthorized action")
    const [ state, action, pending ] = useActionState(testAction, { success: false, error: undefined })
    console.log("STATE", state)
    console.log("ACTION", action)

    const pathname = usePathname()


    return <main>
        <h1>401 - Unauthorized</h1>
        <p>Please log in to access this page.</p>

        <form action={action}>
            <input type="text" name="username" placeholder="placeholder" />
            <input type="text" name="password" placeholder="placeholder" />
            <input type="hidden" name="path" value={pathname} />
            <button type="submit">Submit</button>
        </form>
        {/* <Login /> */}
    </main>
}