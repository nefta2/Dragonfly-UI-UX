import { createFileRoute } from "@tanstack/react-router"
import { DataRoomPage } from "@/components/data-room/DataRoomPage"

export const Route = createFileRoute("/data-room")({
  component: DataRoomPage,
})
