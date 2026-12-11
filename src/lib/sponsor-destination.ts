const INVALID_URL = {
  code: "INVALID_SPONSOR_URL",
  message: "Sponsor destination must be a valid HTTPS website.",
} as const;

const DNS_NAME = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function validateSponsorDestination(value: unknown) {
  if (
    typeof value !== "string" ||
    value.length > 2048 ||
    !value.startsWith("https://") ||
    /[\s\\]/.test(value)
  ) {
    return { ok: false, error: INVALID_URL } as const;
  }

  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !DNS_NAME.test(url.hostname) ||
      /\.(localhost|local|internal)$/i.test(url.hostname)
    ) {
      return { ok: false, error: INVALID_URL } as const;
    }

    return { ok: true, url: url.href } as const;
  } catch {
    return { ok: false, error: INVALID_URL } as const;
  }
}
