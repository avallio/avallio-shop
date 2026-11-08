import { Module } from "@medusajs/framework/utils"
import ThemaModuleService from "./service"

export const THEMA_MODULE = "thema"

export default Module(THEMA_MODULE, {
  service: ThemaModuleService,
})
