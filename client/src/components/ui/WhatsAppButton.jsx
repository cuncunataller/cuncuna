import Button from './Button';
import { WhatsAppIcon } from './Icons';
import { buildWhatsAppLink } from '../../lib/whatsapp';
import { PRIMARY_WHATSAPP, WHATSAPP_MESSAGES } from '../../data/site';

/**
 * CTA that opens WhatsApp with a predefined message.
 * @param {string} messageKey key in WHATSAPP_MESSAGES (or pass `message` directly)
 */
export default function WhatsAppButton({
  messageKey = 'default',
  message,
  number = PRIMARY_WHATSAPP,
  variant = 'whatsapp',
  children = 'Escribinos por WhatsApp',
  showIcon = true,
  ...props
}) {
  const text = message || WHATSAPP_MESSAGES[messageKey] || WHATSAPP_MESSAGES.default;
  return (
    <Button
      href={buildWhatsAppLink(number, text)}
      external
      variant={variant}
      icon={showIcon ? <WhatsAppIcon className="h-5 w-5 shrink-0" /> : null}
      {...props}
    >
      {children}
    </Button>
  );
}
