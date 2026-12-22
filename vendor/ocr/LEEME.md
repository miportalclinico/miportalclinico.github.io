# Lectura de texto en fotos (funciona en el propio dispositivo)

- `deteccion.onnx` y `lectura.onnx`: modelos PP-OCRv6 «small» de PaddleOCR (licencia Apache 2.0), tomados del
  paquete PyPI `rapidocr` 3.10.1 (Apache 2.0) y aligerados con `tests/fotos/aligerar.py`: solo las letras del
  español y pesos en 16 bits (de 31 a 11 MB).
- `letras.json`: letras que reconoce el modelo, en su orden.
- `../ort/`: ONNX Runtime Web 1.31.1 (Microsoft, licencia MIT).

Licencias: https://github.com/PaddlePaddle/PaddleOCR/blob/main/LICENSE ·
https://github.com/RapidAI/RapidOCR/blob/main/LICENSE · https://github.com/microsoft/onnxruntime/blob/main/LICENSE
