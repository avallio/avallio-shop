"use client"

import { Popover, PopoverButton, PopoverPanel, Transition } from "@headlessui/react"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"
import { Fragment } from "react"

const ACCOUNT_LINKS = [
  { href: "/account", label: "Minha conta" },
  { href: "/account/orders", label: "Meus pedidos" },
  { href: "/account/profile", label: "Dados pessoais" },
  { href: "/account/addresses", label: "Endereços" },
]

/** Botão "Minha conta" do cabeçalho vitrine, com atalhos da área do cliente em um menu suspenso. */
export default function VitrineAccountMenu({ label }: { label: string }) {
  return (
    <Popover className="relative">
      <PopoverButton className="flex items-center gap-x-1 text-ui-fg-base hover:text-[var(--vitrine-accent)] outline-none">
        {label}
        <ChevronDown />
      </PopoverButton>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-150"
        enterFrom="opacity-0 translate-y-1"
        enterTo="opacity-100 translate-y-0"
        leave="transition ease-in duration-100"
        leaveFrom="opacity-100"
        leaveTo="opacity-0"
      >
        <PopoverPanel className="absolute right-0 top-full mt-3 w-52 z-50 rounded-lg border border-ui-border-base bg-white p-2 shadow-lg">
          {ACCOUNT_LINKS.map((link) => (
            <LocalizedClientLink
              key={link.href}
              href={link.href}
              className="block rounded-md px-3 py-2 text-ui-fg-base hover:bg-ui-bg-base"
            >
              {link.label}
            </LocalizedClientLink>
          ))}
        </PopoverPanel>
      </Transition>
    </Popover>
  )
}
