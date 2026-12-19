import { GetAuthSession } from "@krak-stack/auth/auth-provider/react";
import { createIsomorphicFn } from "@tanstack/react-start";
import { Effect, Layer, Redacted, flow } from "effect";
import { Query } from "effect/ui";

const appBaseUrl = createIsomorphicFn()
  .server(() => import.meta.env.VITE_SITE_URL)
  .client(() => window.location.origin);

export const krakstackAuthUrl = import.meta.env.VITE_KRAKSTACK_AUTH_URL;

export const authUrl = (path: string) =>
  new URL(path, krakstackAuthUrl).toString();

export const authLoginUrl = (
  callbackURL: string,
  locale: "en" | "fr" = "en",
  emailHint?: string,
) => {
  const url = new URL("/sign-in", appBaseUrl());
  url.searchParams.set("redirect", callbackURL);
  url.searchParams.set("locale", locale);
  if (emailHint) url.searchParams.set("login_hint", emailHint);
  return url.toString();
};

export const authCallbackUrl = createIsomorphicFn()
  .server((path: string) => path)
  .client((path: string) => {
    const url = new URL(path, window.location.origin);
    return `${url.pathname}${url.search}${url.hash}`;
  });

const readSession = flow(
  GetAuthSession.get.bind(GetAuthSession),
  Effect.map(Redacted.value),
  Effect.provide(Layer.merge(GetAuthSession.live, Query.layer())),
  Effect.runPromise,
);

export const getAuthSession = () => readSession({ baseUrl: appBaseUrl() });
