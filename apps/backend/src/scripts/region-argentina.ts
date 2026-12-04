import { MedusaContainer } from "@medusajs/framework";
import { enableArgentinaMarketWorkflow } from "../workflows/enable-argentina-market";

/**
 * Turns on selling in Argentina. Run once with:
 *   cd apps/backend && npx medusa exec ./src/scripts/region-argentina.ts
 */
export default async function regionArgentina({
  container,
}: {
  container: MedusaContainer;
}) {
  await enableArgentinaMarketWorkflow(container).run({ input: {} });
}
