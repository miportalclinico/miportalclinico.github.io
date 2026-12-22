"""Aligera los modelos PP-OCRv6 small (Apache-2.0, incluidos en el paquete PyPI rapidocr):
- reconocimiento: deja solo las letras que se usan en español (de 18.710 clases a ~150);
- pesos guardados en 16 bits (se convierten a 32 al cargar): la mitad de descarga.
Uso: python3 aligerar.py carpeta_modelos carpeta_salida"""
import sys, os, json, numpy as np, onnx
from onnx import numpy_helper as nh, helper, TensorProto
ent, sal = sys.argv[1:3]
LETRAS = set("0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZáéíóúüñçÁÉÍÓÚÜÑÇàèìòùÀÈÒ.,:;-–+/()[]%&'\"!?*#@=<>_·•°ºª®™½¼¾µμαβ≤≥±×→|\\€ ")
def fp16(m):
    g = m.graph; nuevos = []; casts = []
    for t in g.initializer:
        a = nh.to_array(t)
        if a.dtype == np.float32 and a.size > 256:
            t2 = nh.from_array(a.astype(np.float16), t.name + '_h'); nuevos.append(t2)
            casts.append(helper.make_node('Cast', [t.name + '_h'], [t.name], to=TensorProto.FLOAT))
        else: nuevos.append(t)
    nodos = casts + list(g.node)
    del g.initializer[:]; g.initializer.extend(nuevos)
    del g.node[:]; g.node.extend(nodos)
    return m
m = onnx.load(os.path.join(ent, 'PP-OCRv6_rec_small.onnx'))
dic = [p.value for p in m.metadata_props if p.key == 'character'][0].splitlines()
# clase 0 = blanco; 1..n = diccionario; la última = espacio
ids = [0] + [i + 1 for i, c in enumerate(dic) if c in LETRAS and c != ' ']
n = next(t for t in m.graph.initializer if t.name == 'linear_8.w_0').dims[1]
print('diccionario', len(dic), 'clases', n, 'faltan', LETRAS - set(dic))
espacio = n - 1
if espacio not in ids: ids.append(espacio)
chars = [''] + [dic[i - 1] for i in ids[1:-1]] + [' ']
for t in m.graph.initializer:
    if t.name == 'linear_8.w_0': t.CopyFrom(nh.from_array(nh.to_array(t)[:, ids], t.name))
    if t.name == 'linear_8.b_0': t.CopyFrom(nh.from_array(nh.to_array(t)[..., ids], t.name))
m.graph.output[0].type.tensor_type.shape.dim[2].dim_value = len(ids)
del m.metadata_props[:]; del m.graph.value_info[:]
onnx.save(fp16(m), os.path.join(sal, 'lectura.onnx'))
json.dump(chars, open(os.path.join(sal, 'letras.json'), 'w'), ensure_ascii=False)
d = onnx.load(os.path.join(ent, 'PP-OCRv6_det_small.onnx')); del d.metadata_props[:]
onnx.save(fp16(d), os.path.join(sal, 'deteccion.onnx'))
print(len(ids), ''.join(chars))
