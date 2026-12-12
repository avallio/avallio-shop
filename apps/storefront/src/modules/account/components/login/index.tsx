"use client"

import { useT } from "@lib/i18n/client"
import { login } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import Image from "next/image"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
  themed?: boolean
}

const Login = ({ setCurrentView, themed = false }: Props) => {
  const t = useT()
  const [message, formAction] = useActionState(login, null)

  return (
    <div
      className="max-w-sm w-full flex flex-col items-center"
      data-testid="login-page"
    >
      {!themed && (
        <>
          <Image
            src="/avallio-logo-black.png"
            alt="Avallio"
            width={96}
            height={96}
            className="rounded-2xl mb-6"
            priority
          />
          <h1 className="text-large-semi uppercase mb-6">{t("Welcome back")}</h1>
          <p className="text-base-semi mb-2">Avallio Shop</p>
          <p className="text-center text-base-regular mb-8">
            {t("Sign in to access an enhanced shopping experience.")}
          </p>
        </>
      )}
      {message?.state === "verification_required" && (
        <div
          className="w-full mb-6 text-center text-base-regular text-ui-fg-base bg-ui-bg-subtle border border-ui-border-base rounded-rounded p-4"
          data-testid="login-verification-message"
        >
          {t("We sent a verification link to")}{" "}<strong>{message.email}</strong>{t(". Please verify your email, then sign in.")}
        </div>
      )}
      <form className="w-full" action={formAction}>
        <div className="flex flex-col w-full gap-y-2">
          <Input
            label={t("Email")}
            name="email"
            type="email"
            title={t("Enter a valid email address.")}
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <Input
            label={t("Password")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <SubmitButton data-testid="sign-in-button" className="w-full mt-6">
          {t("Sign in")}
        </SubmitButton>
      </form>
      <span className="text-center text-small-regular mt-6">
        {t("Not a member?")}{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="underline"
          data-testid="register-button"
        >
          {t("Join us")}
        </button>
        .
      </span>
    </div>
  )
}

export default Login
