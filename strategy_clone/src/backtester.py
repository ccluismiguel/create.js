class Backtester:
    """
    Motor de Backtesting.
    Orquesta el proceso de prueba de una estrategia con datos históricos.
    """
    def __init__(self, strategy, data, initial_cash=10000):
        """
        Inicializa el Backtester.

        :param strategy: La estrategia a probar.
        :param data: Un DataFrame de pandas con los datos del mercado (OHLCV).
        :param initial_cash: Cantidad inicial de dinero en la cartera.
        """
        self.strategy = strategy
        self.data = data
        self.initial_cash = initial_cash
        self.cash = initial_cash
        self.trades = []
        self.invested = False
        self.current_trade = {}

        self.strategy.set_data(self.data)

    def run(self):
        """
        Ejecuta el backtest.
        """
        print("Ejecutando backtest...")

        if hasattr(self.strategy, 'init_indicators'):
            self.strategy.init_indicators()

        for i in range(len(self.data)):
            signal = self.strategy.next(i)

            # Comprar si hay señal y no estamos invertidos
            if signal == 'buy' and not self.invested:
                self.invested = True
                self.current_trade['entry_price'] = self.data['Close'].iloc[i]
                self.current_trade['entry_date'] = self.data.index[i]
                print(f"{self.current_trade['entry_date']}: COMPRA a {self.current_trade['entry_price']:.4f}")

            # Vender si hay señal y estamos invertidos
            elif signal == 'sell' and self.invested:
                self.invested = False
                self.current_trade['exit_price'] = self.data['Close'].iloc[i]
                self.current_trade['exit_date'] = self.data.index[i]

                # Calcular P/L y añadir a la lista de trades
                pnl = self.current_trade['exit_price'] - self.current_trade['entry_price']
                self.current_trade['pnl'] = pnl
                self.trades.append(self.current_trade)
                self.cash += pnl # Simplificación: PnL por unidad, no por tamaño de posición

                print(f"{self.current_trade['exit_date']}: VENTA a {self.current_trade['exit_price']:.4f} | PnL: {pnl:.4f}")
                self.current_trade = {}

        print("\nBacktest finalizado.")
        self._calculate_performance()

    def _calculate_performance(self):
        """
        Calcula y muestra las métricas de rendimiento del backtest.
        """
        print("\n--- Resumen de Rendimiento ---")
        if not self.trades:
            print("No se realizaron operaciones.")
            return

        total_pnl = sum(trade['pnl'] for trade in self.trades)
        num_trades = len(self.trades)
        winning_trades = sum(1 for trade in self.trades if trade['pnl'] > 0)
        losing_trades = num_trades - winning_trades
        win_rate = (winning_trades / num_trades) * 100 if num_trades > 0 else 0

        print(f"Balance Inicial: {self.initial_cash:.2f}")
        print(f"Balance Final: {self.cash:.2f}")
        print(f"Beneficio Neto Total: {total_pnl:.4f}")
        print(f"Total de Operaciones: {num_trades}")
        print(f"Operaciones Ganadoras: {winning_trades}")
        print(f"Operaciones Perdedoras: {losing_trades}")
        print(f"Tasa de Acierto (Win Rate): {win_rate:.2f}%")
        print("----------------------------")
