import { setRequestLocale } from "@lib/i18n/server"
import { getT } from "@lib/i18n/server"
import { declineTransferRequest } from "@lib/data/orders"
import { Heading, Text } from "@modules/common/components/ui"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ locale: string; id: string; token: string }>
}) {
  setRequestLocale((await params).locale)
  const t = getT()
  const { id, token } = await params

  const { success, error } = await declineTransferRequest(id, token)

  return (
    <div className="flex flex-col gap-y-4 items-start w-2/5 mx-auto mt-10 mb-20">
      <TransferImage />
      <div className="flex flex-col gap-y-6">
        {success && (
          <>
            <Heading level="h1" className="text-xl text-zinc-900">
              {t("Order transfer declined!")}
            </Heading>
            <Text className="text-zinc-600">
              {t("Transfer of order")}{" "}{id}{" "}{t("has been successfully declined.")}
            </Text>
          </>
        )}
        {!success && (
          <>
            <Text className="text-zinc-600">
              {t("There was an error declining the transfer. Please try again.")}
            </Text>
            {error && (
              <Text className="text-red-500">{t("Error message:")}{" "}{error}</Text>
            )}
          </>
        )}
      </div>
    </div>
  )
}
