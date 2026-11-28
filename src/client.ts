export interface ClientOptions {
  /** API key from the Acme dashboard. */
  apiKey: string;
  /** Request timeout in milliseconds. */
  timeoutMs?: number;
  /** Number of retries for 5xx and 429 responses. */
  retries?: number;
  /** API origin, for the EU region or a proxy. */
  baseUrl?: string;
  /** Units for temperatures and wind speed. */
  units?: "metric" | "imperial";
}

export class WeatherClient {
  private readonly timeoutMs: number;
  private readonly retries: number;
  private readonly baseUrl: string;
  private readonly units: "metric" | "imperial";

  constructor(private readonly options: ClientOptions) {
    if (!options.apiKey) throw new Error("apiKey is required");
    this.timeoutMs = options.timeoutMs ?? 10_000;
    this.retries = options.retries ?? 3;
    this.baseUrl = (options.baseUrl ?? "https://api.acme-weather.dev").replace(/\/$/, "");
    this.units = options.units ?? "metric";
  }

  async forecast(city: string, days = 3) {
    if (days < 1 || days > 10) throw new RangeError("days must be between 1 and 10");
    return this.request(`/forecast?city=${encodeURIComponent(city)}&days=${days}`);
  }

  async current(city: string) {
    return this.request(`/current?city=${encodeURIComponent(city)}`);
  }

  private async request(path: string) {
    let attempt = 0;
    while (true) {
      const separator = path.includes("?") ? "&" : "?";
      const res = await fetch(`${this.baseUrl}/v1${path}${separator}units=${this.units}`, {
        headers: { Authorization: `Bearer ${this.options.apiKey}` },
        signal: AbortSignal.timeout(this.timeoutMs),
      });
      const retryable = res.status >= 500 || res.status === 429;
      if (!retryable || attempt >= this.retries) return res.json();
      attempt += 1;
      // Exponential backoff: 250 ms, 500 ms, 1 s, ...
      await new Promise((resolve) => setTimeout(resolve, 250 * 2 ** (attempt - 1)));
    }
  }
}
