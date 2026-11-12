"use client"

import { useT } from "@lib/i18n/client"
import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import ErrorMessage from "@modules/checkout/components/error-message"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import ProductTabs from "@modules/products/components/product-tabs"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { isEqual } from "lodash"
import { useParams, usePathname, useRouter } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import ShippingCalculator from "../shipping-calculator"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => optionsAsKeymap(getDefaultVariant(product)?.options ?? null) ?? {}
  )
  const [quantity, setQuantity] = useState<number>(1)
  const [isUrlVariantApplied, setIsUrlVariantApplied] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)
  const countryCode = useParams().countryCode as string
  const locale = useParams().locale as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const variantId = new URLSearchParams(window.location.search).get("v_id")
    const variant = product.variants?.find((v) => v.id === variantId)
    if (variant) {
      setOptions(optionsAsKeymap(variant.options) ?? {})
    }
    setIsUrlVariantApplied(true)
  }, [product.variants])

  useEffect(() => {
    if (!isUrlVariantApplied) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant, isUrlVariantApplied])

  const inStock = useMemo(
    () => isVariantInStock(selectedVariant),
    [selectedVariant]
  )

  const actionsRef = useRef<HTMLDivElement>(null)
  const inView = useIntersection(actionsRef, "0px")

  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)
    setAddError(null)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })
      notifyCartUpdated()
    } catch (err) {
      setAddError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsAdding(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleAddToCart()
  }

  return (
    <>
      <div className="flex flex-col gap-y-4 w-full" ref={actionsRef}>
        {/* 1. Navegação / Breadcrumbs */}
        <nav className="flex items-center gap-x-2 text-xs text-ui-fg-muted">
          <LocalizedClientLink
            href="/"
            className="hover:text-ui-fg-base transition-colors"
          >
            {t("Home")}
          </LocalizedClientLink>
          <span>&gt;</span>
          <LocalizedClientLink
            href="/store"
            className="hover:text-ui-fg-base transition-colors"
          >
            {t("Products")}
          </LocalizedClientLink>
          {product.collection && (
            <>
              <span>&gt;</span>
              <LocalizedClientLink
                href={`/collections/${product.collection.handle}`}
                className="hover:text-ui-fg-base transition-colors"
              >
                {product.collection.title}
              </LocalizedClientLink>
            </>
          )}
          <span>&gt;</span>
          <span className="text-ui-fg-subtle truncate max-w-[180px] sm:max-w-none">
            {product.title}
          </span>
        </nav>

        {/* 2. Nome do Produto */}
        <h1
          className="text-3xl small:text-4xl font-semibold tracking-tight text-ui-fg-base"
          data-testid="product-title"
        >
          {product.title}
        </h1>

        {/* 3. Valor do Produto */}
        <div className="py-1">
          <ProductPrice product={product} variant={selectedVariant} />
        </div>

        {/* Formulário de compra com Opções, Quantidade e Botão */}
        <form
          method="post"
          action={`/${countryCode}/${locale}/cart/add`}
          onSubmit={handleSubmit}
          className="flex flex-col gap-y-4 pt-1"
          {...{
            toolname: "add_to_cart",
            tooldescription:
              "Add the selected product variant to the shopping cart",
          }}
        >
          <input type="hidden" name="product_id" value={product.id} />
          <input
            type="hidden"
            name="variant_id"
            value={isValidVariant ? selectedVariant?.id ?? "" : ""}
          />
          <input type="hidden" name="quantity" value={quantity} />

          {/* Opções / Variantes (Tamanhos, Cores, etc.) */}
          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4 py-2">
              {(product.options || []).map((option) => (
                <div key={option.id}>
                  <OptionSelect
                    option={option}
                    current={options[option.id]}
                    updateOption={setOptionValue}
                    title={option.title ?? ""}
                    name={`options[${option.id}]`}
                    data-testid="product-options"
                    disabled={!!disabled || isAdding}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 4. Quantidade com bordas com o mesmo arredondamento dos botões (rounded-rounded) */}
          <div className="flex flex-col gap-y-2 pt-1">
            <label className="text-sm font-medium text-ui-fg-base">
              {t("Quantity")}
            </label>
            <div className="inline-flex items-center border border-ui-border-base rounded-rounded bg-ui-bg-subtle p-1 w-fit shadow-xs">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1 || isAdding}
                className="w-8 h-8 flex items-center justify-center rounded-rounded hover:bg-white text-ui-fg-base font-semibold disabled:opacity-30 transition-colors"
                aria-label={t("Decrease quantity")}
              >
                &#8722;
              </button>
              <span className="w-10 text-center font-semibold text-sm text-ui-fg-base select-none">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                disabled={isAdding}
                className="w-8 h-8 flex items-center justify-center rounded-rounded hover:bg-white text-ui-fg-base font-semibold transition-colors"
                aria-label={t("Increase quantity")}
              >
                &#43;
              </button>
            </div>
          </div>

          {/* 5. Botão Original de Adicionar ao Carrinho */}
          <Button
            type="submit"
            disabled={
              !inStock ||
              !selectedVariant ||
              !!disabled ||
              isAdding ||
              !isValidVariant
            }
            variant="primary"
            className="w-full h-12 rounded-rounded text-base font-medium shadow-sm transition-all"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant
              ? t("Select variant")
              : !inStock || !isValidVariant
              ? t("Out of stock")
              : t("Add to Cart")}
          </Button>
          <ErrorMessage error={addError} data-testid="add-to-cart-error-message" />
        </form>

        {/* 5.1. Calculadora de Frete por CEP */}
        <div className="py-1">
          <ShippingCalculator
            productPrice={
              typeof selectedVariant?.calculated_price?.calculated_amount === "number"
                ? selectedVariant.calculated_price.calculated_amount
                : 0
            }
          />
        </div>

        {/* 6. Restante das Informações: Descrição e Abas / Detalhes */}
        {product.description && (
          <div className="pt-3 border-t border-ui-border-base">
            <h3 className="text-sm font-semibold text-ui-fg-base mb-2">
              {t("Description")}
            </h3>
            <p
              className="text-sm text-ui-fg-subtle leading-relaxed whitespace-pre-line"
              data-testid="product-description"
            >
              {product.description}
            </p>
          </div>
        )}

        {/* Abas com Informações adicionais (Material, País de Origem, etc.) */}
        <div className="pt-2">
          <ProductTabs product={product} />
        </div>

        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
