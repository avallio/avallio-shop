"use client"

import { useT } from "@lib/i18n/client"
import { Dialog } from "@headlessui/react"
import { HttpTypes } from "@medusajs/types"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

const ImageGallery = ({ images }: ImageGalleryProps) => {
  const t = useT()
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isZoomOpen, setIsZoomOpen] = useState(false)
  const [isZoomed, setIsZoomed] = useState(false)
  const zoomPanelRef = useRef<HTMLDivElement>(null)

  const closeZoom = () => {
    setIsZoomOpen(false)
    setIsZoomed(false)
  }

  useEffect(() => {
    setSelectedIndex(0)
  }, [images])

  useEffect(() => {
    const panel = zoomPanelRef.current
    if (!isZoomed || !panel) return
    panel.scrollLeft = (panel.scrollWidth - panel.clientWidth) / 2
    panel.scrollTop = (panel.scrollHeight - panel.clientHeight) / 2
  }, [isZoomed])

  if (!images || images.length === 0) {
    return (
      <div className="w-full aspect-square bg-ui-bg-subtle rounded-[12px] flex items-center justify-center text-ui-fg-muted border border-ui-border-base">
        <span>{t("No image available")}</span>
      </div>
    )
  }

  const currentImage = images[selectedIndex] || images[0]

  return (
    <div className="flex flex-col gap-y-4 w-full">
      {/* Imagem Principal em Destaque com bordas arredondadas suaves */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-ui-bg-subtle border border-ui-border-base shadow-xs group">
        {!!currentImage?.url && (
          <Image
            src={currentImage.url}
            priority={true}
            className="object-contain object-center w-full h-full transition-all duration-300"
            alt={`${t("Product image")} ${selectedIndex + 1}`}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
          />
        )}

        {/* Área clicável que abre a foto ampliada */}
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          className="absolute inset-0 cursor-zoom-in"
          aria-label={t("Zoom image")}
        />
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-gray-800 shadow-md">
          {t("Zoom")}
        </span>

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
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-xs transition-opacity opacity-100 md:opacity-0 md:group-hover:opacity-100"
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
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-gray-800 shadow-md flex items-center justify-center backdrop-blur-xs transition-opacity opacity-100 md:opacity-0 md:group-hover:opacity-100"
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
              className={`relative w-20 aspect-square flex-shrink-0 overflow-hidden rounded-[12px] border-2 transition-all ${
                selectedIndex === index
                  ? "border-black shadow-xs ring-1 ring-black"
                  : "border-ui-border-base opacity-70 hover:opacity-100"
              }`}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  className="object-contain object-center w-full h-full p-1"
                  alt={`${t("Thumbnail")} ${index + 1}`}
                  fill
                  sizes="80px"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {/* Visualizador em tela cheia: toque na foto para ampliar e arraste para ver os detalhes */}
      <Dialog open={isZoomOpen} onClose={closeZoom} className="relative z-[80]">
        <div className="fixed inset-0 bg-white" aria-hidden="true" />
        <Dialog.Panel
          ref={zoomPanelRef}
          className="fixed inset-0 overflow-auto"
        >
          <div
            className={
              isZoomed
                ? "relative w-[250vw] h-[250vh]"
                : "relative w-screen h-screen"
            }
          >
            {!!currentImage?.url && (
              <Image
                src={currentImage.url}
                className={`object-contain p-4 ${
                  isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
                alt={`${t("Product image")} ${selectedIndex + 1}`}
                fill
                sizes="100vw"
                onClick={() => setIsZoomed((prev) => !prev)}
              />
            )}
          </div>
        </Dialog.Panel>

        <button
          type="button"
          onClick={closeZoom}
          className="fixed top-4 right-4 z-10 w-12 h-12 rounded-full bg-white text-gray-900 shadow-md flex items-center justify-center"
          aria-label={t("Close")}
        >
          &#10005;
        </button>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setSelectedIndex((prev) =>
                  prev > 0 ? prev - 1 : images.length - 1
                )
              }
              className="fixed left-3 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/90 text-gray-900 shadow-md flex items-center justify-center"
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
              className="fixed right-3 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white/90 text-gray-900 shadow-md flex items-center justify-center"
              aria-label={t("Next image")}
            >
              &#10095;
            </button>
          </>
        )}
      </Dialog>
    </div>
  )
}

export default ImageGallery
