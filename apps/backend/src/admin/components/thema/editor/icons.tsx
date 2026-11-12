import {
  ChatBubbleLeftRight,
  CommandLine,
  DocumentText,
  Envelope,
  LayoutBottom,
  LayoutLeftRight,
  LayoutTop,
  Link,
  Photo,
  QuestionMarkCircle,
  Sparkles,
  SquaresPlus,
  Star,
  Tag,
  Window,
} from "@medusajs/icons"

// Ícones do esquema do tema (schema.ts) para os do painel.
const ICONS: Record<string, typeof DocumentText> = {
  megaphone: ChatBubbleLeftRight,
  "panel-top": LayoutTop,
  gallery: Photo,
  grid: SquaresPlus,
  bag: Tag,
  type: DocumentText,
  image: Photo,
  sparkles: Sparkles,
  columns: LayoutLeftRight,
  mail: Envelope,
  "panel-bottom": LayoutBottom,
  file: DocumentText,
  link: Link,
  layout: Window,
  star: Star,
  question: QuestionMarkCircle,
  code: CommandLine,
}

export const NodeIcon = ({ name, className = "size-4" }: { name: string; className?: string }) => {
  const Icon = ICONS[name] ?? DocumentText
  return <Icon className={className} />
}
