import { defineRouteConfig } from "@medusajs/admin-sdk"
import { BackupManager } from "../../../components/checkout-2/backup-manager"
import { PageLayout } from "../../../components/checkout-2/page-layout"

const BackupPage = () => (
  <PageLayout
    title="Backup local"
    description="Exporte um arquivo para guardar suas configurações ou levá-las para outro computador."
  >
    <BackupManager />
  </PageLayout>
)

export const config = defineRouteConfig({
  label: "Backup local",
  rank: 8,
})

export const handle = {
  breadcrumb: () => "Backup local",
}

export default BackupPage
