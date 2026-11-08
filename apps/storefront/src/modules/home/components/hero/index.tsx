"use client"

import { useT } from "@lib/i18n/client"
import { Heading } from "@modules/common/components/ui";
const Hero = () => {
  const t = useT()
  return (
    <div className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle">
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center small:p-32 gap-6">
        <span>
          <Heading
            level="h1"
            className="text-3xl leading-10 text-ui-fg-base font-normal"
          >
            Avallio Shop
          </Heading>
          <Heading
            level="h2"
            className="text-3xl leading-10 text-ui-fg-subtle font-normal"
          >
            {t("Welcome to our store")}
          </Heading>
        </span>
      </div>
    </div>
  );
};

export default Hero;
