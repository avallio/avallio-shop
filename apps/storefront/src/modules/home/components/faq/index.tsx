import { getT } from "@lib/i18n/server"
import { Heading, Text } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const Faq = () => {
  const t = getT()
  const items = [
    {
      q: t("How long does delivery take?"),
      a: t("Orders ship within 1 business day. Delivery takes 2 to 7 business days depending on your region."),
    },
    {
      q: t("Can I exchange or return an item?"),
      a: t("Yes. You have 7 days after delivery to request an exchange or return, free of charge."),
    },
    {
      q: t("Which payment methods do you accept?"),
      a: t("Pix, credit card in up to 6 installments and bank slip (boleto)."),
    },
    {
      q: t("How do I choose my size?"),
      a: t("Each product page has a size guide. If in doubt, our support team can help you pick."),
    },
  ]

  return (
    <div className="border-t border-ui-border-base bg-ui-bg-subtle">
      <div className="content-container grid gap-10 py-12 small:grid-cols-3 small:py-20">
        <div>
          <Heading level="h2" className="text-2xl font-normal leading-8">
            {t("Frequently asked questions")}
          </Heading>
          <Text className="txt-small mt-2 text-ui-fg-subtle">
            {t("Still have questions?")}{" "}
            <LocalizedClientLink href="/contact" className="underline">
              {t("Contact us")}
            </LocalizedClientLink>
          </Text>
        </div>
        <ul className="divide-y divide-ui-border-base small:col-span-2">
          {items.map((item) => (
            <li key={item.q}>
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ui-fg-base">
                  {item.q}
                  <span
                    aria-hidden
                    className="text-xl leading-none text-ui-fg-subtle transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <Text className="mt-3 text-ui-fg-subtle">{item.a}</Text>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default Faq
