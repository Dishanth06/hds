import { Suspense } from "react"
import ManageItems from "@/components/inventory/ManageItems"

export default function ManageItemsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ManageItems />
    </Suspense>
  )
}