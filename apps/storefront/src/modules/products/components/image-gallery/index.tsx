"use client"

import { useT } from "@lib/i18n/client"
import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useEffect, useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  const t = useT()
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    setSelectedIndex(0)
  }, [images])

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-[4/5] bg-ui-bg-subtle rounded-3xl flex items-center justify-center text-ui-fg-muted border border-ui-border-base">
        <span>{t("No image available")}</span>
      </div>
    )
  }

  const currentImage = images[selectedIndex] || images[0]

  return (
    <div className="flex flex-col gap-y-4 w-full">
      {/* Imagem Principal em Destaque com bordas arredondadas suaves */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-ui-bg-subtle border border-ui-border-base shadow-xs group">
        {!!currentImage?.url && (
          <Image
            src={currentImage.url}
            priority={true}
            className="object-cover object-center w-full h-full transition-all duration-300"
            alt={`${t("Product image")} ${selectedIndex + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        )}

        {/* Setas de navegação direta sobre a imagem quando houver mais de uma */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((prev) =>
                  prev > 0 ? prev - 1 : images.length - 1
                )
              }
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-xs transition-opacity opacity-0 group-hover:opacity-100"
              aria-label={t("Previous image")}
            >
              &#10094;
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((prev) =>
                  prev < images.length - 1 ? prev + 1 : 0
                )
              }
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-xs transition-opacity opacity-0 group-hover:opacity-100"
              aria-label={t("Next image")}
            >
              &#10095;
            </button>
          </>
        )}
      </div>

      {/* Miniaturas de Fotos (Thumbnails) */}
      {images.length > 1 && (
        <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
          {images.map((image, index) => (
            <button
              key={image.id || index}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={`relative w-20 h-24 flex-shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                selectedIndex === index
                  ? "border-black shadow-xs ring-1 ring-black"
                  : "border-ui-border-base opacity-70 hover:opacity-100"
              }`}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  className="object-cover object-center w-full h-full"
                  alt={`${t("Thumbnail")} ${index + 1}`}
                  fill
                  sizes="80px"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ImageGallery
