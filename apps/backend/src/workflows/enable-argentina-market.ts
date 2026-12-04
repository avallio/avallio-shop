import {
  createWorkflow,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { enableArgentinaMarketStep } from "./steps/enable-argentina-market"

export const enableArgentinaMarketWorkflow = createWorkflow(
  "enable-argentina-market",
  () => {
    return new WorkflowResponse(enableArgentinaMarketStep())
  }
)
