import React, { Suspense } from "react"

import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import RelatedProducts from "@modules/products/components/related-products"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  return (
    <>
      <div
        className="content-container py-8 sm:py-12 relative"
        data-testid="product-container"
      >
        <div className="grid grid-cols-1 small:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-x-12 lg:gap-x-16 gap-y-10 items-start">
          {/* LADO ESQUERDO: Galeria de Fotos / Imagem em destaque */}
          <div className="w-full small:sticky small:top-24">
            <VariantImageGallery product={product} />
          </div>

          {/* LADO DIREITO: Nome, Preço, Quantidade, Botão de Compra e Detalhes */}
          <div className="flex flex-col w-full gap-y-4">
            <ProductOnboardingCta />
            <ProductActions product={product} region={region} />
          </div>
        </div>
      </div>

      {/* Produtos Relacionados */}
      <div
        className="content-container my-16 small:my-32"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
