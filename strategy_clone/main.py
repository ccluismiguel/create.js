from src.data_handler import load_data
from src.backtester import Backtester
from src.moving_average_cross import MovingAverageCross

def main():
    """
    Función principal para configurar y ejecutar un backtest.
    """
    print("Iniciando clon de StrategyQuant X...")

    # 1. Cargar datos
    data_filepath = 'strategy_clone/data/sample_forex_data.csv'
    data = load_data(data_filepath)

    if data is None:
        print("No se pudieron cargar los datos. Abortando.")
        return

    # 2. Inicializar la estrategia
    # Usaremos ventanas pequeñas (3 y 7) para nuestro pequeño set de datos
    strategy = MovingAverageCross(short_window=3, long_window=7)

    # 3. Configurar y ejecutar el backtester
    backtester = Backtester(strategy, data)
    backtester.run()

    print("\nSimulación finalizada.")


if __name__ == "__main__":
    main()
