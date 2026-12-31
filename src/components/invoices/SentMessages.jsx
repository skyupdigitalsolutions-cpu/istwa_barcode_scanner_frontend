import { formatDateTime } from '../../utils/formatDate.js';

export function SentMessages({ messages = [] }) {
  if (messages.length === 0) return null;
  return (
    <ul className="mb-5 rounded-lg bg-success-soft p-3 text-sm text-success print:hidden">
      {messages.map((message) => <li key={message.message_id ?? message.at}>Sent on WhatsApp to {message.phone}, {formatDateTime(message.at)}, by {message.by_name}</li>)}
    </ul>
  );
}
