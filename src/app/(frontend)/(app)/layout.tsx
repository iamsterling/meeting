import { cookies } from "next/headers"
import { unauthorized } from "next/navigation"

export default async function Layout({
    children
}: {
    children: React.ReactNode
}) {

    const store = await cookies()
    if (!store.get("payload-token")) unauthorized()

    return <div>
        { children }
    </div>
}