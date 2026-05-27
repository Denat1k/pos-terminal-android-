/** Таймаут HTTP к Supabase (из РФ сеть часто > 15 с) */
export const SUPABASE_REQUEST_TIMEOUT_MS = 45_000;

export class RequestTimeoutError extends Error {
  constructor(ms: number) {
    super(
      `Нет ответа от сервера за ${ms / 1000} с. Проверьте интернет на телефоне (Wi‑Fi/моб. данные). Supabase из России часто отвечает медленно — попробуйте ещё раз.`,
    );
    this.name = 'RequestTimeoutError';
  }
}

export function withTimeout<T>(
  promise: PromiseLike<T>,
  ms = SUPABASE_REQUEST_TIMEOUT_MS,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new RequestTimeoutError(ms)), ms);
    Promise.resolve(promise)
      .then(resolve)
      .catch(reject)
      .finally(() => clearTimeout(timer));
  });
}
