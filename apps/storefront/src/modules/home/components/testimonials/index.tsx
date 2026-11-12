import { getT } from "@lib/i18n/server"
import { StarSolid } from "@medusajs/icons"
import { Heading, Text } from "@modules/common/components/ui"

const Testimonials = () => {
  const t = getT()
  const reviews = [
    {
      name: "Mariana S.",
      city: "São Paulo, SP",
      text: t("The sweatshirt is incredibly soft and the fit is perfect. Already ordered a second one."),
    },
    {
      name: "Rafael T.",
      city: "Curitiba, PR",
      text: t("Fast delivery and beautiful packaging. The quality is way above the price."),
    },
    {
      name: "Camila R.",
      city: "Belo Horizonte, MG",
      text: t("Exchanged a size with no hassle. Great support and great products."),
    },
  ]

  return (
    <div className="border-t border-ui-border-base">
      <div className="content-container py-12 small:py-20">
        <div className="mb-10 flex flex-col items-center text-center">
          <Heading level="h2" className="text-2xl font-normal leading-8">
            {t("What customers say")}
          </Heading>
          <Text className="txt-small mt-2 text-ui-fg-subtle">
            {t("Rated 4.9 out of 5 from verified orders.")}
          </Text>
        </div>
        <ul className="grid gap-6 small:grid-cols-3">
          {reviews.map((review) => (
            <li
              key={review.name}
              className="flex flex-col rounded-large border border-ui-border-base p-6"
            >
              <div className="flex gap-0.5 text-ui-fg-base" aria-label="5/5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarSolid key={i} aria-hidden />
                ))}
              </div>
              <Text className="mt-4 flex-1 text-ui-fg-base">“{review.text}”</Text>
              <div className="mt-6">
                <Text className="txt-compact-small-plus text-ui-fg-base">
                  {review.name}
                </Text>
                <Text className="txt-compact-small text-ui-fg-subtle">
                  {review.city}
                </Text>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default Testimonials
