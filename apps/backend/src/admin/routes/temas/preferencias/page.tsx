import { PageLayout, themaTabs } from "../../../components/thema/page-layout"
import { HomeSwitch } from "../../../components/thema/home-switch"
import { PreferencesForm } from "../../../components/thema/preferences-form"

const PreferencesPage = () => (
  <PageLayout
    title="Temas"
    description="Página inicial da loja e quem pode vê-la: modo privado, senha e mensagem para os visitantes."
    tabs={themaTabs}
  >
    <div className="flex flex-col gap-y-6">
      <HomeSwitch />
      <PreferencesForm />
    </div>
  </PageLayout>
)

export const handle = {
  breadcrumb: () => "Preferências",
}

export default PreferencesPage
