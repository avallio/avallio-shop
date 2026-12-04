import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { Modules } from "@medusajs/framework/utils"
import type { IProductModuleService } from "@medusajs/framework/types"

export interface RestoreProductsStepInput {
  ids: string[]
}

export const restoreProductsStep = createStep(
  "restore-products",
  async (input: RestoreProductsStepInput, { container }) => {
    const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
    await productService.restoreProducts(input.ids)
    return new StepResponse({ restored: input.ids.length }, input.ids)
  },
  async (restoredIds, { container }) => {
    if (!restoredIds?.length) return
    const productService = container.resolve<IProductModuleService>(Modules.PRODUCT)
    await productService.softDeleteProducts(restoredIds)
  }
)
