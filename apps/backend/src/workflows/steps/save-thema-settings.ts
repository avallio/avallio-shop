import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { THEMA_MODULE } from "../../modules/thema"
import ThemaModuleService, {
  SettingsInput,
} from "../../modules/thema/service"

export const saveThemaSettingsStep = createStep(
  "save-thema-settings",
  async (input: SettingsInput, { container }) => {
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    // `previous` guarda o hash da senha só para desfazer. Ele nunca sai no resultado.
    const { previous, ...result } = await service.saveSettings(input)
    return new StepResponse(result, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const service = container.resolve<ThemaModuleService>(THEMA_MODULE)
    await service.restoreSettings(previous)
  }
)
