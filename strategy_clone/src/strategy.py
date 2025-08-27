class Strategy:
    """
    Clase base para todas las estrategias de trading.
    """
    def __init__(self):
        self.data = None

    def set_data(self, data):
        """
        Inyecta los datos del mercado en la estrategia.
        """
        self.data = data

    def next(self, current_bar_index):
        """
        Punto de entrada principal para la lógica de la estrategia.
        Esta función será llamada para cada vela (barra) en los datos.

        :param current_bar_index: El índice de la vela actual que se está procesando.
        :return: Una señal de trading ('buy', 'sell', 'hold').
        """
        raise NotImplementedError("El método `next` debe ser implementado por la subclase.")
