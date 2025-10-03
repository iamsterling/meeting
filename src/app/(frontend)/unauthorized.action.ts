"use server"

import payloadConfig from "@/payload.config"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { Router } from "next/router"
import { getPayload } from "payload"

export async function testAction(prev: any, form: FormData) {
    console.log("SERVER ACTION!")

    try {
        const payload = await getPayload({ config: payloadConfig})
        if (!payload) throw new Error("No payload instance found")

        const username = form.get("username")
        const password = form.get("password")
        // if (!username || !password) throw new Error("Missing username or password") 
        console.log(form.get("username"))
        console.log(form.get("password"))
        
        
        const user = await payload.login({
            collection: "users",
            data: {
                email: String(username),
                password: String(password)
            }
        })

        console.log(user)
        if (!user) throw new Error("Login failed")
        const store = await cookies()
        store.set("payload-token", String(user.token))
        revalidatePath(String(form.get("path")))


        return { success: true }
    } catch (error) {
        console.error(error)
        return { success: false, error }
    }

}