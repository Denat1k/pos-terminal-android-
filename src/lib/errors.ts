import { RequestTimeoutError } from '@/db/timeout';

export function toUserMessage(error: unknown): string {
  if (error instanceof RequestTimeoutError) {
    return error.message;
  }

  const raw = error instanceof Error ? error.message : String(error);

  if (
    raw.includes('UnknownHostException') ||
    raw.includes('Unable to resolve host') ||
    raw.includes('ENOTFOUND') ||
    raw.includes('getaddrinfo')
  ) {
    return (
      'Нет доступа к Supabase: устройство не может найти сервер (DNS/интернет). ' +
      'На Android-эмуляторе: перезапустите эмулятор (Cold Boot), отключите VPN на Mac, ' +
      'проверьте Wi‑Fi в настройках эмулятора или используйте физический телефон в той же сети.'
    );
  }

  if (raw.includes('Network request failed') || raw.includes('Failed to fetch')) {
    return 'Сетевая ошибка. Проверьте интернет на устройстве и перезапустите приложение.';
  }

  return raw;
}
