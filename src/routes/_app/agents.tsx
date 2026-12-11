import { AgentsPage } from "@/features/agents/agents-page"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_app/agents")({ component: AgentsPage })
