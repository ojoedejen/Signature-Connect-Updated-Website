export function metaError(data: unknown) {
  const item = data as {
    error?: {
      message?: string
      type?: string
      code?: number
      error_subcode?: number
      error_data?: { details?: string }
      fbtrace_id?: string
    }
  }
  const e = item?.error
  if (!e) return null
  const clean = (value: unknown) => {
    let text = String(value ?? '')
    for (const key of [
      'WHATSAPP_TOKEN',
      'WHATSAPP_APP_SECRET',
      'WHATSAPP_VERIFY_TOKEN',
      'AI_API_KEY',
      'GEMINI_API_KEY',
    ]) {
      const secret = process.env[key]
      if (secret) text = text.split(secret).join('[redacted]')
    }
    return text
      .replace(/Bearer\s+\S+|access_token=[^&\s]+/gi, '[redacted]')
      .slice(0, 3000)
  }
  return JSON.stringify({
    message: clean(e.message),
    type: clean(e.type),
    code: e.code,
    error_subcode: e.error_subcode,
    details: clean(e.error_data?.details),
    fbtrace_id: clean(e.fbtrace_id),
  })
}
