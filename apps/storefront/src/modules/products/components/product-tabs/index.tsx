"use client"

import { useT } from "@lib/i18n/client"
import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const t = useT()
  const tabs = [
    ...(product.description
      ? [
          {
            label: t("Description"),
            component: <ProductDescriptionTab product={product} />,
          },
        ]
      : []),
    {
      label: t("Product Information"),
      component: <ProductInfoTab product={product} />,
    },
    {
      label: t("Shipping & Returns"),
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full">
      <Accordion type="multiple" defaultValue={tabs.slice(0, 1).map((tab) => tab.label)}>
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductDescriptionTab = ({ product }: ProductTabsProps) => {
  return (
    <p
      className="text-small-regular py-8 text-ui-fg-subtle leading-relaxed whitespace-pre-line"
      data-testid="product-description"
    >
      {product.description}
    </p>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const t = useT()
  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-2 gap-x-8">
        <div className="flex flex-col gap-y-4">
          <div>
            <span className="font-semibold">{t("Material")}</span>
            <p>{product.material ? product.material : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("Country of origin")}</span>
            <p>{product.origin_country ? product.origin_country : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("Type")}</span>
            <p>{product.type ? product.type.value : "-"}</p>
          </div>
        </div>
        <div className="flex flex-col gap-y-4">
          <div>
            <span className="font-semibold">{t("Weight")}</span>
            <p>{product.weight ? `${product.weight} g` : "-"}</p>
          </div>
          <div>
            <span className="font-semibold">{t("Dimensions")}</span>
            <p>
              {product.length && product.width && product.height
                ? `${product.length}L x ${product.width}W x ${product.height}H`
                : "-"}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const ShippingInfoTab = () => {
  const t = useT()
  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">{t("Fast delivery")}</span>
            <p className="max-w-sm">
              {t("Your package will arrive in 3-5 business days at your pick up location or in the comfort of your home.")}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Refresh />
          <div>
            <span className="font-semibold">{t("Simple exchanges")}</span>
            <p className="max-w-sm">
              {t("Is the fit not quite right? No worries - we'll exchange your product for a new one.")}
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Back />
          <div>
            <span className="font-semibold">{t("Easy returns")}</span>
            <p className="max-w-sm">
              {t("Just return your product and we'll refund your money. No questions asked – we'll do our best to make sure your return is hassle-free.")}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
