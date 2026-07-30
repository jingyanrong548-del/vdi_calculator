# VDI 4646 COP — POST /calculate

Open Thermal AI remote engine endpoint for the VDI 4646 formula (15) COP calculator.

## Run locally

```bash
npm run calculate-api          # http://127.0.0.1:9105/calculate
npm run test:calculate-api
```

Environment: `PORT` (default **9105**), `HOST` (default **127.0.0.1**), optional `ENGINE_API_KEY`.

## Contract

**POST** `/calculate` with JSON body:

```json
{ "inputs": { ... }, "locale": "zh" }
```

Response: `{ ok, version, results, missingInputs, warnings, assumptions }`.

Missing required inputs → `ok: false`; numbers are never invented.

## Inputs

| Field | Aliases | Unit | Required |
|-------|---------|------|----------|
| `targetTemperatureC` | `t_ha_aus`, `sinkTemperatureC` | °C | yes |
| `sourceTemperatureC` | `t_ka_ein` | °C | yes |

ΔT_WP = target − source must be **> 0**.

## Results (ok: true)

- `deltaTwp` — temperature lift (K)
- `copHa` / `cop_ha` — heating COP from VDI 4646 formula (15)

## Example

```bash
curl -sS -X POST http://127.0.0.1:9105/calculate \
  -H 'Content-Type: application/json' \
  -d '{"locale":"zh","inputs":{"sourceTemperatureC":30,"targetTemperatureC":80}}'
```

## Deploy

- systemd: `deploy/vdi-calculate-api.service` → `/opt/vdi-calculate-api`
- nginx (optional, future `vdi.jingyanrong.com`): `deploy/nginx-calculate-location.conf`
