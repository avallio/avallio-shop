import { Module } from "@medusajs/framework/utils"
import CheckoutSettingsModuleService from "./service"

export const CHECKOUT_SETTINGS_MODULE = "checkout_settings"

export default Module(CHECKOUT_SETTINGS_MODULE, {
  service: CheckoutSettingsModuleService,
})
