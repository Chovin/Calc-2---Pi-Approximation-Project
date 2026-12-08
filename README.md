# Estimating π with Calculus (Calc II project, part 5)

A scroll-snap slide deck: semicircle → Midpoint → Trapezoidal → Simpson's → results table →
error-vs-n plot with error slider → theory → a twist.

## Run
```bash
npm install
npm run dev            # dev server with live reload
npm run build          # normal site in dist/ (GitHub Pages / Cloudflare Pages)
npm run build:offline  # ONE html file in dist-offline/ for presenting while offline
```

## Presenting
← → / Space / PageUp / PageDown navigate · Home / End · F fullscreen · T light/dark.
The n slider (bottom bar) is shared by slides 2–8. Tick buttons jump to 10 / 50 / 100 / 500.

## Layout
```
src/math/        pure math, no Vue (IntegrationProblem, methods, error bounds, plot paths)
src/store.js     shared slider state + everything precomputed once
src/equations.js LaTeX builders with live numbers (pure)
src/slides/      one component per slide (MethodSlide is reused for all three methods)
src/components/  IntegralPlot, ErrorPlot, DerivativePlot, MathEquation, ControlBar
```
To present a different integral, change the single `problem` line in `src/store.js`
(slides are worded for π though).


## LaTeX notes

$$
\Delta x = \frac{b-a}{n} \\

\\
x_i = a + i\,\Delta x \\
x_{i-1} = a + (i-1)\,\Delta x \\

\\

\begin{array}{rcl}
\bar{x}_i 
  & = & \frac{x_{i-1} + x_i}{2} \\
  & = & \frac{a + i\,\Delta x + a + (i-1)\,\Delta x }{2} \\
  & = & \frac{2a + \Delta x (2i - 1)}{2} \\
  & = & a + \left(i - \tfrac{1}{2}\right)\Delta x \\
\end{array} \\

\\

x_{2i} = a + 2i\,\Delta x \\
x_{2i-1} = a + (2i-1)\,\Delta x \\

M_n = \Delta x \sum_{i=1}^{n} f(\bar{x}_i) \\

T_n = \frac{\Delta x}{2}\left[ f(x_0) + f(x_n) + 2\sum_{i=1}^{n-1} f(x_i) \right] \\

S_n = \frac{\Delta x}{3}\left[ f(x_0) + f(x_n) + 4\sum_{i=1}^{n/2} f(x_{2i-1}) + 2\sum_{i=1}^{n/2-1} f(x_{2i}) \right]\\

\\

|E_M| \le \frac{K(b-a)^3}{24n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [A, B] \\ 

|E_T| \le \frac{K(b-a)^3}{12n^2}, \quad \text{where } |f''(x)| \le K \text{ for all } x \in [A, B] \\ 

|E_S| \le \frac{K(b-a)^5}{180n^4}, \quad \text{where } |f^{(4)}(x)| \le K \text{ for all } x \in [A, B] \\ 


$$