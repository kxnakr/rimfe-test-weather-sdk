# Configuration

`new WeatherClient(options)` accepts:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `apiKey` | string | required | API key from the Acme dashboard. |
| `units` | string | `metric` | Unit system for temperatures and wind speed: `metric` or `imperial`. |
| `timeoutMs` | number | `10000` | Request timeout in milliseconds. |
| `baseUrl` | string | `https://api.acme-weather.dev` | API origin, for example for the EU region or a proxy. |
| `retries` | number | `3` | Retries for 5xx and 429 responses, waiting 250 ms, then 500 ms, then 1 s and so on between attempts. |

The client throws `Error("apiKey is required")` when the key is missing.
