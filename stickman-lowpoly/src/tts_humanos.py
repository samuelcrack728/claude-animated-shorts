import asyncio, json, os, ssl, edge_tts, edge_tts.communicate as ec
ec._SSL_CTX = ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt')
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
TEXT = ("¡Un mundo sin humanos! "
 "Daniel sale de su casa y descubre algo imposible. "
 "No hay nadie en las calles. "
 "Los carros están abandonados, las tiendas abiertas, y los teléfonos siguen sonando. "
 "¡Toda la humanidad ha desaparecido! "
 "Al principio, Daniel piensa que es una broma. "
 "Pero después de recorrer la ciudad, comprende que está completamente solo. "
 "Decide entrar a un supermercado, buscar comida, y utilizar todo lo que quiera. "
 "Sin embargo, cuando llega la noche, todas las pantallas del mundo se encienden al mismo tiempo. "
 "Aparece un mensaje: "
 "«La humanidad regresará en veinticuatro horas». "
 "Pero debajo hay una segunda frase: "
 "«Uno de ustedes no debería regresar».")
async def main():
    c = edge_tts.Communicate(TEXT, "es-MX-JorgeNeural", rate="+12%", pitch="+3Hz", boundary="WordBoundary", proxy=PROXY)
    words = []
    with open("audio/humanos.mp3", "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio": f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    json.dump(words, open("audio/humanos_boundaries.json", "w"), ensure_ascii=False, indent=0)
    print(len(words), words[-1])
asyncio.run(main())
