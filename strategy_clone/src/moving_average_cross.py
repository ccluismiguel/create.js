from .strategy import Strategy

class MovingAverageCross(Strategy):
    """
    Estrategia de cruce de medias móviles.
    - Compra cuando la media móvil corta cruza por encima de la larga.
    - Vende cuando la media móvil corta cruza por debajo de la larga.
    """
    def __init__(self, short_window=5, long_window=10):
        super().__init__()
        if short_window >= long_window:
            raise ValueError("La ventana corta debe ser menor que la ventana larga.")
        self.short_window = short_window
        self.long_window = long_window
        self.invested = False

    def init_indicators(self):
        """
        Calcula y añade las medias móviles al DataFrame de datos.
        """
        print("Calculando indicadores (Medias Móviles)...")
        self.data[f'SMA_{self.short_window}'] = self.data['Close'].rolling(window=self.short_window).mean()
        self.data[f'SMA_{self.long_window}'] = self.data['Close'].rolling(window=self.long_window).mean()

    def next(self, i):
        """
        Define la lógica para cada vela.
        :param i: índice de la vela actual.
        :return: Señal de 'buy', 'sell', o 'hold'.
        """
        # Asegurarse de que hay datos suficientes para las medias móviles
        if i < self.long_window:
            return 'hold'

        sma_short_prev = self.data[f'SMA_{self.short_window}'].iloc[i-1]
        sma_long_prev = self.data[f'SMA_{self.long_window}'].iloc[i-1]
        sma_short_curr = self.data[f'SMA_{self.short_window}'].iloc[i]
        sma_long_curr = self.data[f'SMA_{self.long_window}'].iloc[i]

        # Condición de cruce hacia arriba (compra)
        if sma_short_prev < sma_long_prev and sma_short_curr > sma_long_curr:
            return 'buy'
        # Condición de cruce hacia abajo (venta)
        elif sma_short_prev > sma_long_prev and sma_short_curr < sma_long_curr:
            return 'sell'

        return 'hold'
