# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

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