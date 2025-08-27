import pandas as pd

def load_data(filepath):
    """
    Carga datos de mercado desde un archivo CSV.
    Espera columnas: Date,Open,High,Low,Close,Volume

    :param filepath: Ruta al archivo CSV.
    :return: Un DataFrame de pandas con los datos, indexado por fecha.
    """
    try:
        print(f"Cargando datos desde {filepath}...")
        df = pd.read_csv(filepath)

        # Convertir la columna 'Date' a datetime y establecerla como índice
        df['Date'] = pd.to_datetime(df['Date'])
        df.set_index('Date', inplace=True)

        # Asegurarse de que las columnas OHLCV son numéricas
        for col in ['Open', 'High', 'Low', 'Close', 'Volume']:
            df[col] = pd.to_numeric(df[col])

        print("Datos cargados y procesados correctamente.")
        return df
    except FileNotFoundError:
        print(f"Error: El archivo no se encontró en la ruta {filepath}")
        return None
    except Exception as e:
        print(f"Ocurrió un error al cargar los datos: {e}")
        return None
