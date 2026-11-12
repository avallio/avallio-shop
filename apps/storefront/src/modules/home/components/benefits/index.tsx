import { getT } from "@lib/i18n/server"
import {
  ArrowUturnLeft,
  ChatBubbleLeftRight,
  ShieldCheck,
  TruckFast,
} from "@medusajs/icons"
import { Text } from "@modules/common/components/ui"

const Benefits = () => {
  const t = getT()
  const items = [
    {
      Icon: TruckFast,
      title: t("Free shipping"),
      text: t("On every order, nationwide."),
    },
    {
      Icon: ShieldCheck,
      title: t("Secure checkout"),
      text: t("Encrypted payment, every time."),
    },
    {
      Icon: ArrowUturnLeft,
      title: t("Easy returns"),
      text: t("7 days to exchange or return."),
    },
    {
      Icon: ChatBubbleLeftRight,
      title: t("Human support"),
      text: t("Real people, every day of the week."),
    },
  ]

  return (
    <div className="border-b border-ui-border-base">
      <ul className="content-container grid grid-cols-2 gap-x-6 gap-y-8 py-10 small:grid-cols-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="flex flex-col items-center text-center">
            <Icon aria-hidden className="text-ui-fg-base" />
            <Text className="mt-3 font-medium text-ui-fg-base">{title}</Text>
            <Text className="txt-small mt-1 text-ui-fg-subtle">{text}</Text>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Benefits
