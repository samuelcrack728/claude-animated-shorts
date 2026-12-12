# Medición cuadro por cuadro: RicksClips vs. nuestra prueba (12 dic 2026)

Material: 5 shorts originales de RicksClips (grabaciones de pantalla del usuario, 60 fps, ~62–65 s) y nuestra prueba: `cable` renderizado con el motor actual (drift roll 1.2, push .05, kick .14, fundido de 4 f), 40,5 s.
Todo se analizó a **30 fps**, recortando la interfaz de YouTube y tapando la franja de subtítulos. Las mismas zonas proporcionales se usaron en ambos.

## Método
- Movimiento de cámara: puntos rastreados con flujo óptico (Lucas-Kanade) entre cada par de cuadros; RANSAC estima desplazamiento, zoom y giro del fondo dominante. Suavizado con mediana de 5 cuadros dentro de cada plano.
- Cortes y fundidos: caída del histograma de color (corte seco) o cambio gradual sostenido (fundido). Esos cuadros no cuentan como movimiento.
- "Velocidad percibida" = el mayor de: desplazamiento en % del ancho por segundo, zoom en % por segundo, giro en grados/s × 2.
- Clases de claridad por movimiento (velocidad mediana del tramo): **sutil** <3, **suave** 3–8, **clara** 8–20, **fuerte** >20.
- Un movimiento = tramo continuo de cuadros que se mueven dentro de un mismo plano (huecos de ≤4 cuadros se unen); se descartan tramos <0,2 s.
- Sombras: píxeles planos (sin bordes de tinta) con luminancia L* 12–45; tinta = L* ≤12. Tinte medido en a*/b* de esas sombras.
- Límite: cuando un personaje enorme se mueve y ocupa casi todo el cuadro, el rastreo puede tomar su movimiento como si fuera de cámara. Afecta igual a ambos.

## Resumen

| Métrica | RicksClips (promedio 5) | Rango Ricks | Nuestra prueba |
|---|---|---|---|
| Cortes por minuto | 30 | 23–41 | 19 |
| Duración mediana de plano (s) | 1.38 | 1.02–1.78 | 3.08 |
| Cuadros con cámara en movimiento, cualquier movimiento (%) | 96 | 94–97 | 91 |
| Cuadros con movimiento visible, ≥3 %/s (%) | 86 | 76–93 | 65 |
| Cuadros con movimiento claro, ≥8 %/s (%) | 69 | 50–82 | 36 |
| Velocidad mediana de cámara (% del ancho/s) | 22.0 | 8.0–37.9 | 5.3 |
| Velocidad p90 (% del ancho/s) | 145 | 109–171 | 26 |
| Área en sombra (%) | 26.4 | 23.8–28.6 | 38.0 |
| Negros de tinta (%) | 8.8 | 4.5–18.5 | 9.1 |
| Luminancia p5 (negros) | 14 | 11–18 | 8 |
| Luminancia mediana | 49 | 43–52 | 43 |
| Luminancia p95 (luces) | 86 | 79–91 | 72 |
| Contraste p95−p5 | 71 | 62–79 | 64 |
| Tinte de sombra a* (+ rojo/magenta) | +13.9 | +9.7–+20.1 | +7.4 |
| Tinte de sombra b* (− azul, + amarillo) | -2.7 | -13.7–+4.8 | -12.2 |
| Saturación media (%) | 45 | 38–49 | 50 |

## Movimientos (todos los tramos)

| | RicksClips | Nuestra prueba |
|---|---|---|
| Movimientos medidos | 150 en 317 s | 15 en 40 s |
| Duración mediana de cada movimiento | 1.10 s (50 % entre 0.63 y 2.16 s) | 2.37 s (0.95–2.95 s) |
| Velocidad mediana por movimiento | 33.3 %/s | 5.2 %/s |
| Tiempo en movimientos «sutil» | 3 % | 22 % |
| Tiempo en movimientos «suave» | 20 % | 48 % |
| Tiempo en movimientos «clara» | 26 % | 11 % |
| Tiempo en movimientos «fuerte» | 51 % | 19 % |
| Tipo dominante: paneo/desplazamiento | 46 % | 20 % |
| Tipo dominante: zoom/push | 54 % | 77 % |
| Tipo dominante: giro (roll) | 1 % | 3 % |

## Cada movimiento, video por video

### Espejo / carrera de caballos — 62.0 s, 33 cortes, 30 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.00 | 0.80 | paneo/desplazamiento | 9.6 | +8.5 | -1.97 | 12.1 | clara |
| 1.07 | 1.67 | zoom/push | 71.0 | +93.2 | -1.29 | 144.0 | fuerte |
| 3.20 | 6.37 | zoom/push | 12.0 | +22.6 | -0.11 | 4.9 | suave |
| 9.73 | 2.33 | zoom/push | 16.2 | +19.5 | -0.74 | 5.8 | suave |
| 12.73 | 1.93 | paneo/desplazamiento | 14.5 | -10.1 | -2.58 | 21.0 | fuerte |
| 15.10 | 0.97 | zoom/push | 2.9 | +3.6 | -0.25 | 4.1 | suave |
| 16.23 | 1.43 | paneo/desplazamiento | 61.3 | +12.2 | +2.22 | 33.0 | fuerte |
| 17.90 | 0.53 | paneo/desplazamiento | 43.1 | -1.3 | +1.48 | 46.3 | fuerte |
| 18.67 | 0.50 | zoom/push | 1.3 | +4.1 | +0.13 | 4.1 | suave |
| 19.37 | 0.33 | paneo/desplazamiento | 48.4 | -1.8 | +0.77 | 48.7 | fuerte |
| 20.17 | 1.23 | paneo/desplazamiento | 28.4 | -24.6 | +0.64 | 30.8 | fuerte |
| 21.77 | 1.60 | paneo/desplazamiento | 24.7 | +8.6 | +0.05 | 8.1 | clara |
| 23.60 | 1.70 | paneo/desplazamiento | 34.1 | +31.3 | +2.10 | 43.0 | fuerte |
| 25.70 | 0.27 | zoom/push | 0.4 | +1.2 | -0.02 | 1.3 | sutil |
| 27.07 | 2.37 | paneo/desplazamiento | 33.5 | +11.9 | -2.30 | 22.7 | fuerte |
| 29.73 | 0.67 | paneo/desplazamiento | 57.2 | -21.4 | -2.92 | 50.1 | fuerte |
| 30.57 | 3.13 | zoom/push | 48.7 | +85.8 | +1.55 | 122.7 | fuerte |
| 34.73 | 1.33 | paneo/desplazamiento | 48.1 | -37.1 | -0.12 | 68.1 | fuerte |
| 36.47 | 6.03 | paneo/desplazamiento | 38.9 | +13.8 | -2.26 | 18.3 | clara |
| 43.03 | 2.93 | zoom/push | 12.6 | +29.1 | -0.09 | 17.1 | clara |
| 46.40 | 0.23 | zoom/push | 0.4 | +4.0 | +0.00 | 3.9 | suave |
| 46.97 | 0.47 | zoom/push | 12.1 | +47.1 | +1.33 | 37.1 | fuerte |
| 47.73 | 0.47 | zoom/push | 66.4 | -71.4 | +1.28 | 75.2 | fuerte |
| 48.67 | 1.63 | zoom/push | 67.8 | +56.4 | -11.21 | 143.6 | fuerte |
| 50.53 | 1.50 | paneo/desplazamiento | 72.6 | +3.1 | +1.53 | 22.3 | fuerte |
| 52.37 | 1.10 | zoom/push | 39.8 | +226.9 | -0.34 | 214.0 | fuerte |
| 54.43 | 0.37 | giro (roll) | 58.2 | +27.3 | +31.13 | 55.6 | fuerte |
| 56.33 | 0.33 | paneo/desplazamiento | 183.8 | -0.3 | -0.77 | 195.3 | fuerte |
| 56.70 | 0.60 | paneo/desplazamiento | 203.8 | +7.4 | -2.08 | 204.8 | fuerte |
| 57.80 | 3.80 | zoom/push | 4.3 | +5.1 | +0.02 | 5.0 | suave |

### Pueblo del botón — 64.0 s, 25 cortes, 19 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.00 | 2.93 | zoom/push | 8.3 | -21.4 | +1.82 | 7.1 | suave |
| 4.07 | 0.27 | zoom/push | 25.8 | -86.4 | -0.21 | 83.5 | fuerte |
| 4.47 | 2.67 | zoom/push | 6.9 | +12.9 | +1.75 | 18.0 | clara |
| 7.17 | 4.33 | zoom/push | 28.2 | +35.0 | +1.38 | 30.8 | fuerte |
| 11.83 | 3.23 | paneo/desplazamiento | 64.0 | +63.4 | +3.82 | 64.9 | fuerte |
| 15.47 | 6.93 | paneo/desplazamiento | 39.6 | -9.9 | -0.87 | 43.1 | fuerte |
| 22.80 | 2.30 | paneo/desplazamiento | 65.4 | +19.5 | -8.92 | 37.7 | fuerte |
| 25.13 | 0.47 | paneo/desplazamiento | 146.4 | -22.0 | +0.27 | 146.0 | fuerte |
| 25.73 | 0.70 | paneo/desplazamiento | 13.2 | +2.7 | -0.48 | 9.4 | clara |
| 26.67 | 3.63 | paneo/desplazamiento | 24.4 | -15.2 | +0.14 | 9.1 | clara |
| 30.67 | 6.93 | paneo/desplazamiento | 29.4 | +15.8 | -0.29 | 17.1 | clara |
| 37.67 | 4.17 | zoom/push | 8.5 | +23.3 | -1.18 | 11.9 | clara |
| 42.60 | 1.13 | paneo/desplazamiento | 33.1 | +27.5 | +3.96 | 7.0 | suave |
| 44.27 | 1.07 | paneo/desplazamiento | 18.5 | -8.8 | -2.66 | 19.6 | clara |
| 45.80 | 1.37 | paneo/desplazamiento | 24.8 | +13.0 | -2.70 | 28.9 | fuerte |
| 49.20 | 0.27 | giro (roll) | 21.4 | -51.7 | -43.29 | 102.7 | fuerte |
| 49.70 | 4.87 | zoom/push | 38.3 | -46.0 | -1.59 | 59.5 | fuerte |
| 54.87 | 4.73 | paneo/desplazamiento | 53.7 | +4.2 | -0.35 | 16.8 | clara |
| 60.07 | 2.43 | zoom/push | 7.2 | +9.0 | -0.88 | 8.7 | clara |

### Raspaditos — 62.3 s, 27 cortes, 31 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.10 | 1.30 | paneo/desplazamiento | 6.5 | +1.5 | +0.53 | 4.2 | suave |
| 1.53 | 0.47 | zoom/push | 6.1 | +10.8 | -0.27 | 5.4 | suave |
| 2.20 | 1.77 | zoom/push | 2.3 | +6.5 | -0.41 | 6.8 | suave |
| 4.10 | 1.00 | paneo/desplazamiento | 76.4 | +66.8 | -6.77 | 105.3 | fuerte |
| 5.60 | 0.70 | zoom/push | 11.6 | +97.8 | -0.21 | 105.0 | fuerte |
| 6.80 | 1.70 | zoom/push | 38.7 | +48.4 | -0.09 | 71.1 | fuerte |
| 8.83 | 0.77 | zoom/push | 12.4 | -13.5 | +1.33 | 16.0 | clara |
| 9.73 | 1.07 | paneo/desplazamiento | 20.6 | +18.4 | -1.31 | 25.0 | fuerte |
| 11.57 | 0.20 | zoom/push | 4.7 | +4.7 | +0.13 | 4.8 | suave |
| 11.87 | 5.37 | paneo/desplazamiento | 29.3 | +28.5 | -0.74 | 5.3 | suave |
| 17.43 | 3.23 | zoom/push | 69.1 | -81.4 | -2.31 | 131.1 | fuerte |
| 20.93 | 1.47 | zoom/push | 25.4 | +24.2 | -0.09 | 36.2 | fuerte |
| 22.80 | 3.73 | paneo/desplazamiento | 9.6 | +7.5 | -0.07 | 5.4 | suave |
| 27.00 | 0.77 | zoom/push | 14.7 | -32.2 | -1.65 | 39.9 | fuerte |
| 28.17 | 1.50 | zoom/push | 17.6 | -23.3 | -0.51 | 26.3 | fuerte |
| 29.97 | 1.63 | zoom/push | 2.6 | +13.8 | +0.75 | 14.1 | clara |
| 32.00 | 1.40 | paneo/desplazamiento | 51.7 | +43.7 | -0.02 | 57.0 | fuerte |
| 34.07 | 4.53 | zoom/push | 1.8 | +1.8 | +0.01 | 2.0 | sutil |
| 39.33 | 1.23 | paneo/desplazamiento | 122.3 | +82.0 | +0.65 | 137.2 | fuerte |
| 41.13 | 0.40 | paneo/desplazamiento | 251.6 | -127.7 | -1.21 | 295.7 | fuerte |
| 41.60 | 0.30 | paneo/desplazamiento | 111.8 | -109.9 | -0.69 | 127.6 | fuerte |
| 42.77 | 2.03 | zoom/push | 3.9 | +12.3 | +1.00 | 13.0 | clara |
| 45.20 | 2.93 | zoom/push | 2.5 | +4.6 | -0.02 | 4.8 | suave |
| 48.60 | 1.03 | zoom/push | 6.8 | +42.6 | +1.27 | 11.8 | clara |
| 50.47 | 0.47 | zoom/push | 57.2 | -113.3 | -0.83 | 116.6 | fuerte |
| 51.00 | 0.93 | zoom/push | 27.3 | -59.4 | +2.10 | 40.3 | fuerte |
| 52.10 | 0.40 | paneo/desplazamiento | 10.8 | -4.9 | +0.64 | 2.6 | sutil |
| 52.53 | 0.50 | paneo/desplazamiento | 72.1 | -52.9 | +3.28 | 70.7 | fuerte |
| 53.10 | 6.90 | zoom/push | 17.2 | +3.2 | -0.06 | 5.0 | suave |
| 60.33 | 0.80 | zoom/push | 9.7 | +10.6 | +1.91 | 12.9 | clara |
| 61.47 | 0.83 | zoom/push | 9.0 | -40.7 | +0.97 | 45.5 | fuerte |

### Árbol falso (guerra) — 64.8 s, 29 cortes, 30 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.00 | 0.67 | paneo/desplazamiento | 4.6 | +0.0 | +0.49 | 3.4 | suave |
| 0.70 | 0.77 | zoom/push | 110.1 | -173.3 | -1.90 | 186.3 | fuerte |
| 1.93 | 0.63 | zoom/push | 67.4 | +136.0 | +3.28 | 156.0 | fuerte |
| 2.70 | 0.63 | zoom/push | 18.0 | +14.6 | -2.74 | 14.2 | clara |
| 3.53 | 1.87 | zoom/push | 31.9 | -65.4 | -0.81 | 45.0 | fuerte |
| 5.57 | 3.60 | paneo/desplazamiento | 24.5 | +17.1 | -0.77 | 8.6 | clara |
| 9.43 | 0.80 | zoom/push | 2.9 | +11.9 | +3.17 | 14.2 | clara |
| 11.40 | 0.63 | zoom/push | 2.0 | -1.4 | +0.09 | 1.4 | sutil |
| 12.27 | 5.50 | paneo/desplazamiento | 74.9 | -53.9 | +2.50 | 91.2 | fuerte |
| 17.90 | 2.03 | zoom/push | 21.6 | +39.9 | -1.76 | 7.5 | suave |
| 20.03 | 0.27 | zoom/push | 27.0 | +104.2 | +5.88 | 94.4 | fuerte |
| 20.37 | 0.37 | paneo/desplazamiento | 61.9 | +41.6 | +2.58 | 75.0 | fuerte |
| 21.03 | 0.40 | zoom/push | 89.9 | +179.7 | +63.17 | 229.0 | fuerte |
| 22.10 | 0.67 | giro (roll) | 6.6 | +57.9 | -25.12 | 48.9 | fuerte |
| 23.37 | 0.87 | zoom/push | 9.5 | +61.6 | +1.00 | 2.5 | sutil |
| 24.77 | 0.90 | zoom/push | 7.3 | +9.9 | +0.52 | 10.8 | clara |
| 25.73 | 0.40 | zoom/push | 15.9 | +40.8 | -3.31 | 27.0 | fuerte |
| 27.07 | 4.33 | zoom/push | 51.1 | +66.7 | +2.45 | 93.3 | fuerte |
| 31.77 | 0.80 | zoom/push | 6.2 | +9.6 | -0.88 | 10.5 | clara |
| 32.77 | 1.37 | paneo/desplazamiento | 2.4 | +1.7 | +0.53 | 2.0 | sutil |
| 34.50 | 0.63 | zoom/push | 15.4 | -22.7 | +1.04 | 6.3 | suave |
| 35.23 | 1.57 | zoom/push | 44.7 | +67.4 | +0.87 | 56.3 | fuerte |
| 37.10 | 1.77 | paneo/desplazamiento | 25.1 | -0.9 | +1.57 | 5.2 | suave |
| 38.93 | 2.00 | zoom/push | 36.8 | +210.0 | -3.50 | 74.4 | fuerte |
| 41.10 | 0.77 | zoom/push | 14.5 | +20.1 | +0.04 | 20.0 | clara |
| 43.50 | 1.47 | zoom/push | 2.9 | +3.9 | -0.04 | 4.8 | suave |
| 45.10 | 0.57 | paneo/desplazamiento | 25.0 | +15.1 | +4.58 | 28.9 | fuerte |
| 45.83 | 3.80 | zoom/push | 35.7 | +43.1 | -1.15 | 33.6 | fuerte |
| 50.23 | 10.87 | paneo/desplazamiento | 28.2 | +13.0 | +0.70 | 12.8 | clara |
| 61.43 | 3.30 | paneo/desplazamiento | 123.1 | +67.5 | +4.93 | 117.0 | fuerte |

### Ferrocarril / cañón — 63.9 s, 44 cortes, 40 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.00 | 1.93 | zoom/push | 31.3 | -14.5 | -6.58 | 32.4 | fuerte |
| 2.13 | 0.80 | paneo/desplazamiento | 21.9 | +11.3 | +4.02 | 24.4 | fuerte |
| 3.17 | 4.63 | zoom/push | 42.8 | +32.7 | +6.55 | 68.0 | fuerte |
| 7.87 | 1.30 | zoom/push | 65.3 | +95.3 | -2.03 | 140.7 | fuerte |
| 9.43 | 0.23 | zoom/push | 49.8 | +322.1 | +1.87 | 276.2 | fuerte |
| 9.83 | 1.03 | zoom/push | 12.1 | +74.6 | +1.34 | 62.5 | fuerte |
| 11.27 | 1.10 | paneo/desplazamiento | 17.5 | +1.6 | +2.27 | 16.5 | clara |
| 13.13 | 0.37 | paneo/desplazamiento | 81.0 | +11.8 | +34.06 | 87.4 | fuerte |
| 13.80 | 1.07 | paneo/desplazamiento | 68.1 | +40.6 | +2.18 | 56.2 | fuerte |
| 15.03 | 1.40 | paneo/desplazamiento | 63.8 | +27.5 | -8.37 | 54.2 | fuerte |
| 16.63 | 0.70 | paneo/desplazamiento | 53.9 | +15.6 | -10.12 | 46.2 | fuerte |
| 17.40 | 0.53 | paneo/desplazamiento | 122.0 | -52.6 | +27.60 | 129.1 | fuerte |
| 17.97 | 2.57 | paneo/desplazamiento | 64.0 | -14.5 | +14.23 | 43.6 | fuerte |
| 20.60 | 0.30 | paneo/desplazamiento | 246.2 | +83.9 | +31.06 | 215.1 | fuerte |
| 21.30 | 1.07 | paneo/desplazamiento | 58.0 | +13.2 | +5.20 | 49.0 | fuerte |
| 22.67 | 0.60 | zoom/push | 28.9 | +30.5 | -2.71 | 33.9 | fuerte |
| 23.53 | 0.43 | paneo/desplazamiento | 142.4 | +13.7 | -0.28 | 125.6 | fuerte |
| 24.17 | 1.27 | paneo/desplazamiento | 111.0 | -41.9 | -0.73 | 28.3 | fuerte |
| 25.77 | 0.40 | zoom/push | 16.5 | +143.3 | +0.43 | 129.5 | fuerte |
| 26.33 | 1.33 | zoom/push | 4.9 | +31.9 | +0.18 | 14.0 | clara |
| 28.10 | 0.77 | zoom/push | 92.4 | +286.5 | -2.20 | 334.0 | fuerte |
| 28.90 | 1.10 | paneo/desplazamiento | 42.6 | -1.3 | +0.22 | 34.2 | fuerte |
| 30.03 | 0.50 | paneo/desplazamiento | 55.6 | -4.0 | -3.00 | 29.2 | fuerte |
| 30.73 | 2.03 | zoom/push | 13.7 | +24.5 | +1.57 | 32.3 | fuerte |
| 33.17 | 2.13 | paneo/desplazamiento | 85.7 | -33.6 | -1.36 | 76.6 | fuerte |
| 35.67 | 0.20 | zoom/push | 68.4 | -151.3 | +2.63 | 139.2 | fuerte |
| 36.00 | 0.30 | paneo/desplazamiento | 256.6 | -89.9 | -7.38 | 170.9 | fuerte |
| 36.47 | 1.00 | zoom/push | 32.4 | +12.7 | -0.48 | 23.0 | fuerte |
| 37.60 | 0.33 | zoom/push | 53.5 | +99.7 | -3.06 | 107.7 | fuerte |
| 38.07 | 2.57 | zoom/push | 7.7 | +10.6 | -2.05 | 12.0 | clara |
| 41.13 | 0.77 | zoom/push | 6.4 | -49.7 | -3.92 | 58.5 | fuerte |
| 42.07 | 1.17 | zoom/push | 2.8 | +3.7 | -1.68 | 3.9 | suave |
| 43.97 | 3.17 | zoom/push | 11.3 | +1.8 | +2.00 | 6.0 | suave |
| 47.53 | 2.17 | paneo/desplazamiento | 73.7 | +18.7 | +8.74 | 38.3 | fuerte |
| 50.90 | 2.67 | zoom/push | 56.9 | +55.8 | -2.51 | 89.5 | fuerte |
| 54.00 | 1.83 | zoom/push | 23.4 | +21.2 | +3.48 | 20.4 | fuerte |
| 56.27 | 0.33 | paneo/desplazamiento | 47.3 | +1.4 | +2.99 | 41.4 | fuerte |
| 57.50 | 1.00 | zoom/push | 11.4 | -18.7 | +1.12 | 17.0 | clara |
| 59.03 | 3.13 | zoom/push | 28.4 | +58.9 | -11.48 | 61.8 | fuerte |
| 62.47 | 1.03 | paneo/desplazamiento | 88.8 | +0.5 | -0.18 | 87.5 | fuerte |

### Nuestra prueba (cable) — 40.5 s, 13 cortes, 15 movimientos

| Inicio (s) | Duración (s) | Tipo | Desplaz. %/s | Zoom %/s | Giro °/s | Velocidad (mediana) | Claridad |
|---|---|---|---|---|---|---|---|
| 0.00 | 1.07 | zoom/push | 5.4 | +17.7 | +1.66 | 4.4 | suave |
| 1.40 | 2.93 | zoom/push | 4.7 | +7.9 | -0.45 | 5.2 | suave |
| 4.50 | 2.87 | paneo/desplazamiento | 14.6 | +5.5 | -0.22 | 9.8 | clara |
| 7.53 | 0.70 | paneo/desplazamiento | 29.7 | +12.8 | -0.42 | 49.3 | fuerte |
| 9.23 | 3.00 | zoom/push | 3.9 | -3.3 | +0.33 | 2.7 | sutil |
| 12.43 | 0.43 | paneo/desplazamiento | 1.3 | +0.8 | -0.10 | 1.4 | sutil |
| 13.90 | 2.67 | zoom/push | 1.6 | +4.0 | +1.25 | 2.4 | sutil |
| 16.73 | 4.63 | zoom/push | 2.6 | +6.5 | -0.97 | 4.4 | suave |
| 21.40 | 0.63 | zoom/push | 3.9 | +28.9 | +0.27 | 18.0 | clara |
| 24.37 | 0.93 | giro (roll) | 3.1 | +1.4 | -3.63 | 7.3 | suave |
| 25.47 | 0.97 | zoom/push | 9.3 | +3.8 | -0.03 | 1.9 | sutil |
| 28.10 | 2.37 | paneo/desplazamiento | 20.6 | +4.1 | -2.03 | 25.0 | fuerte |
| 31.33 | 3.50 | zoom/push | 2.5 | +8.4 | -0.36 | 3.1 | suave |
| 35.00 | 2.97 | zoom/push | 5.6 | +11.3 | +1.43 | 20.3 | fuerte |
| 38.00 | 2.07 | zoom/push | 5.0 | +11.6 | -0.98 | 5.7 | suave |

## Entrada y salida de cada movimiento (ease in / ease out)

Gráfica: `curvas_velocidad_camara_2026-12-12.png` (velocidad de cámara cuadro a cuadro, plano tras plano). Herramientas: `tools/ease.py`, `tools/bumps.py`, `tools/curves.py`.

| | RicksClips | Nuestra prueba |
|---|---|---|
| Forma de cada movimiento | «loma»: acelera, llega al máximo, frena | pico de golpe al empezar el plano (kick) y luego deriva casi plana |
| Velocidad al primer cuadro del plano / velocidad típica | 0,7 | 2,1 (arranca de golpe) |
| Movimientos que arrancan suave (subida 20→80 % ≥ 0,15 s) | 70 % | 20 % |
| Movimientos que frenan suave | 68 % | 40 % |
| Subida / bajada típica de cada loma | ~0,2 s / ~0,2 s | ~0,1 s / ~0,1 s |
| Duración típica de una loma medida | ~0,75 s (las grandes, de 1–2 s, se salen del detector) | ~0,4 s |
| Tiempo en deriva constante (velocidad casi fija) | 24 % | 57 % |
| Planos con cámara quieta | 0 % | 0 % |

Conclusión: en RicksClips la cámara nunca se detiene, pero tampoco va a velocidad fija. Encadena movimientos que entran y salen suave (ease in-out) sobre una deriva lenta. Nosotros arrancamos cada plano con un golpe de zoom y luego vamos casi a velocidad constante.
