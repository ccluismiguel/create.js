# Guía de Usuario de EA Factory

¡Bienvenido a EA Factory! Esta es una guía rápida para entender qué hace la aplicación y cómo interpretar lo que ves.

## ¿Qué es EA Factory?

EA Factory es una aplicación de escritorio diseñada para descubrir y construir automáticamente Asesores Expertos (EAs) para MetaTrader 5. En lugar de que tengas que diseñar y probar tus propias estrategias, la aplicación utiliza algoritmos genéticos para encontrar estrategias rentables por sí misma.

## Flujo de Trabajo Automático al Iniciar

Cuando inicias la aplicación, esta comienza a trabajar inmediatamente en un proceso de varias etapas. Puedes seguir el progreso detallado en la consola de comandos desde la que lanzaste la aplicación.

El flujo es el siguiente:

1.  **Descubrimiento (Genetic Algorithm):** La aplicación primero genera una población de estrategias de trading completamente aleatorias. Durante varias "generaciones", las prueba, selecciona las mejores y las combina (cruce) y modifica (mutación) para crear nuevas y mejores estrategias. El objetivo de esta fase es encontrar una **estructura de estrategia** prometedora (por ejemplo, que un cruce de Medias Móviles es una buena idea).

2.  **Optimización (Parameter Optimization):** Una vez que se ha encontrado una buena estructura, el trabajo no ha terminado. La aplicación inicia un segundo algoritmo genético, esta vez para **optimizar los parámetros** de esa estrategia. Por ejemplo, si se descubrió una estrategia de cruce de Medias Móviles, el optimizador probará cientos de combinaciones de períodos (período corto 10 y largo 20, o corto 12 y largo 28, etc.) para encontrar la combinación más rentable.

3.  **Validación y Visualización:** Al finalizar la optimización, la aplicación realiza un backtest final sobre la estrategia ya optimizada y muestra los resultados en la ventana principal. Aquí podrás ver métricas clave como:
    *   **Beneficio Neto (Net Profit):** La ganancia o pérdida total de la estrategia.
    *   **Operaciones Totales (Total Trades):** Cuántas operaciones se realizaron.
    *   **Ratio de Aciertos (Win Rate):** El porcentaje de operaciones ganadoras.

4.  **Generación de Código MQL5:** Simultáneamente, la aplicación toma esta estrategia final y optimizada y genera un archivo de código fuente completo (`.mq5`).

## ¿Dónde está mi Asesor Experto (EA)?

El archivo del Asesor Experto generado se guarda automáticamente en el directorio `output` dentro de la carpeta de la aplicación.

-   **Nombre del archivo:** El nombre será similar a `Optimized_Random_SMA_Crossover_10_25__EA.mq5`.
-   **Cómo usarlo:** Puedes tomar este archivo `.mq5`, abrirlo en tu **MetaEditor** (el editor de código de MetaTrader 5), compilarlo (presionando F7), y el EA aparecerá en tu plataforma de MetaTrader 5, listo para ser usado en un gráfico o en el Strategy Tester.

## Interfaz Visual (Prueba de Concepto)

La interfaz principal también incluye un constructor visual. En esta versión, puedes:
-   Arrastrar un indicador "SMA" desde la **Caja de Herramientas (Toolbox)** de la izquierda.
-   Soltarlo en el **Lienzo (Canvas)** central.
-   Ver cómo la estructura de la estrategia en formato JSON se actualiza en el **Inspector** de la derecha.

Esta funcionalidad es una demostración y no está conectada al motor de backtesting en esta fase.
