import MapaTabasco from "./componentes/MapaTabasco";

export default function Home() {
  return (
    <>
      <section className="inicio-portada">
        <div className="inicio-contenido">
          <p className="inicio-etiqueta">CacaoExpress · Turismo en Tabasco</p>
          <h1>La aventura comienza en Tabasco</h1>
          <p>Conoce sus municipios, descubre lugares extraordinarios y encuentra tu próximo destino.</p>
          <a href="#mapa-tabasco" className="inicio-boton">Explorar el mapa</a>
        </div>
      </section>
      <div id="mapa-tabasco" className="contenedor-principal">
        <MapaTabasco />
      </div>
    </>
  );
}
