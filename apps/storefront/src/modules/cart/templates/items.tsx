"use client"

import { useT } from "@lib/i18n/client"
import repeat from "@lib/util/repeat"
import { HttpTypes } from "@medusajs/types"
import { Heading, Table } from "@modules/common/components/ui"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
  maxItemsPerOrder?: number
  preview?: boolean
}

const ItemsTemplate = ({ cart, maxItemsPerOrder, preview }: ItemsTemplateProps) => {
  const t = useT()
  const items = cart?.items
  const totalQuantity = items?.reduce((sum, it) => sum + it.quantity, 0) ?? 0
  return (
    <div>
      <div className="pb-3 flex items-center">
        <Heading className="text-[2rem] leading-[2.75rem]">{t("Cart")}</Heading>
      </div>
      <Table>
        <Table.Header className="border-t-0">
          <Table.Row className="text-ui-fg-subtle txt-medium-plus">
            <Table.HeaderCell className="!pl-0 pr-2 small:pr-4">{t("Item")}</Table.HeaderCell>
            <Table.HeaderCell className="px-2 small:px-4"></Table.HeaderCell>
            <Table.HeaderCell className="px-2 small:px-4">{t("Quantity")}</Table.HeaderCell>
            <Table.HeaderCell className="hidden small:table-cell">
              {t("Price")}
            </Table.HeaderCell>
            <Table.HeaderCell className="!pr-0 pl-2 small:pl-4 text-right">
              {t("Total")}
            </Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {items
            ? items
                .sort((a, b) => {
                  return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
                })
                .map((item) => {
                  return (
                    <Item
                      key={item.id}
                      item={item}
                      currencyCode={cart?.currency_code}
                      limit={maxItemsPerOrder === undefined ? undefined : maxItemsPerOrder - (totalQuantity - item.quantity)}
                      preview={preview}
                    />
                  )
                })
            : repeat(5).map((i) => {
                return <SkeletonLineItem key={i} />
              })}
        </Table.Body>
      </Table>
    </div>
  )
}

export default ItemsTemplate
