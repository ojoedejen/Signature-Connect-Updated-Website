import { query } from './db'
export async function alertStatus(chat: string) {
  const rows = await query(
    `SELECT state,error,
 (SELECT status FROM receipts WHERE message_id=d.message_id ORDER BY CASE status WHEN 'read' THEN 4 WHEN 'delivered' THEN 3 WHEN 'failed' THEN 2 ELSE 1 END DESC LIMIT 1) AS receipt
 FROM deliveries d WHERE chat=$1`,
    [chat],
  )
  if (!rows.length) return null
  const states = rows.map((r) => r.receipt || r.state)
  if (states.every((s) => s === 'delivered' || s === 'read'))
    return 'Your WhatsApp alert was delivered to customer care. The team can review this chat and contact you using the number you provided.'
  if (states.some((s) => ['failed', 'not sent', 'review'].includes(s)))
    return 'Your request is saved, but the WhatsApp alert was not delivered to every recipient or could not be confirmed. Please use Talk to Customer Care on WhatsApp or call your support line for help.'
  if (states.some((s) => s === 'retry'))
    return 'Your request is saved. The WhatsApp alert failed and is waiting for another attempt. You can contact customer care directly if you need help now.'
  if (
    states.every((s) => ['accepted', 'sent', 'delivered', 'read'].includes(s))
  )
    return 'Meta accepted your WhatsApp alert. Delivery is not confirmed yet. Customer care can review this chat and contact you using your number.'
  return 'Your request is saved and the WhatsApp alert is pending. Customer care can read this chat. You can also contact them directly.'
}
