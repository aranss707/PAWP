"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "../database/supabase";

const MUNICIPIOS = {
  Balancan: "Balancán",
  Cardenas: "Cárdenas",
  Centla: "Centla",
  Centro: "Centro",
  Comalcalco: "Comalcalco",
  Cunduacan: "Cunduacán",
  Emliano_Zapata: "Emiliano Zapata",
  Huimanguillo: "Huimanguillo",
  Jalapa: "Jalapa",
  Jalpa_de_Mendez: "Jalpa de Méndez",
  Jonuta: "Jonuta",
  Macuspana: "Macuspana",
  Nacajuca: "Nacajuca",
  Paraiso: "Paraíso",
  Tacotalpa: "Tacotalpa",
  Teapa: "Teapa",
  Tenosique: "Tenosique",
};

function limpiarSVG(svgText) {
  const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
  const svg = doc.querySelector("svg");
  if (!svg || doc.querySelector("parsererror")) {
    throw new Error("No se pudo interpretar public/MapaTabasco.xml como SVG.");
  }

  // El SVG original enlaza los municipios a Wikipedia. Quitamos esos enlaces
  // para que el clic sea controlado por React y no abandone la aplicación.
  svg.querySelectorAll("a").forEach((anchor) => {
    const parent = anchor.parentNode;
    while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
    parent.removeChild(anchor);
  });

  svg.querySelectorAll("path, polygon").forEach((shape) => {
    const name = MUNICIPIOS[shape.id];
    if (!name) return;
    shape.setAttribute("data-municipio", name);
    shape.setAttribute("role", "button");
    shape.setAttribute("tabindex", "0");
    shape.setAttribute("aria-label", name);
    shape.setAttribute("focusable", "true");
    shape.style.cursor = "pointer";

    // Tooltip nativo del navegador: muestra el nombre al dejar el cursor.
    const titulo = doc.createElementNS("http://www.w3.org/2000/svg", "title");
    titulo.textContent = name;
    shape.insertBefore(titulo, shape.firstChild);
  });

  return new XMLSerializer().serializeToString(svg);
}

export default function MapaTabasco() {
  const [svgMarkup, setSvgMarkup] = useState("");
  const [errorMapa, setErrorMapa] = useState("");
  const [municipioActivo, setMunicipioActivo] = useState(null);
  const [municipioData, setMunicipioData] = useState(null);
  const [lugares, setLugares] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorDatos, setErrorDatos] = useState("");
  // Evita que una consulta anterior sobrescriba los datos del último municipio seleccionado.
  const solicitudActual = useRef(0);

  useEffect(() => {
    let activo = true;
    fetch("/MapaTabasco.xml")
      .then((response) => {
        if (!response.ok) throw new Error("No se encontró /MapaTabasco.xml en public.");
        return response.text();
      })
      .then((xml) => {
        if (activo) setSvgMarkup(limpiarSVG(xml));
      })
      .catch((error) => {
        if (activo) setErrorMapa(error.message);
      });
    return () => { activo = false; };
  }, []);

  async function abrirMunicipio(nombre) {
    const numeroSolicitud = ++solicitudActual.current;
    setMunicipioActivo(nombre);
    setMunicipioData(null);
    setLugares([]);
    setErrorDatos("");
    setCargando(true);

    try {
      const supabase = createClient();
      const { data: municipio, error: municipioError } = await supabase
        .from("municipios")
        .select("id, nombre, regiones(nombre)")
        .eq("nombre", nombre)
        .maybeSingle();

      if (numeroSolicitud !== solicitudActual.current) return;
      if (municipioError) throw municipioError;
      if (!municipio) {
        throw new Error(`No se encontró el municipio "${nombre}" en la tabla municipios.`);
      }

      const { data: sitios, error: lugaresError } = await supabase
        .from("lugares")
        .select("id, nombre, descripcion, direccion, ubicacion_url, horario, costo_mxn, eventos, lugar_categorias(categorias(nombre))")
        .eq("municipio_id", municipio.id)
        .order("nombre");

      if (numeroSolicitud !== solicitudActual.current) return;
      if (lugaresError) throw lugaresError;
      setMunicipioData(municipio);
      setLugares(sitios || []);
    } catch (error) {
      if (numeroSolicitud === solicitudActual.current) {
        setErrorDatos(error.message || "No fue posible consultar la información.");
      }
    } finally {
      if (numeroSolicitud === solicitudActual.current) {
        setCargando(false);
      }
    }
  }

  function cerrarModal() {
    // Invalida cualquier consulta que siga pendiente al cerrar la ventana.
    solicitudActual.current += 1;
    setMunicipioActivo(null);
    setCargando(false);
  }

  function obtenerMunicipio(event) {
    const shape = event.target.closest?.("[data-municipio]");
    return shape?.getAttribute("data-municipio") || null;
  }

  function manejarTeclado(event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    const nombre = obtenerMunicipio(event);
    if (nombre) {
      event.preventDefault();
      abrirMunicipio(nombre);
    }
  }

  return (
    <section className="mapa-seccion" aria-label="Mapa interactivo de Tabasco">
      <div className="mapa-encabezado">
        <div>
          <p className="mapa-etiqueta">Explora el estado</p>
          <h2>Descubre Tabasco municipio por municipio</h2>
          <p>Selecciona un municipio en el mapa para conocer sus atractivos turísticos.</p>
        </div>
        <span className="mapa-contador">17 municipios</span>
      </div>

      {errorMapa ? (
        <p className="mapa-error">{errorMapa}</p>
      ) : (
        <div
          className="mapa-svg-contenedor"
          onClick={(event) => {
            const nombre = obtenerMunicipio(event);
            if (nombre) abrirMunicipio(nombre);
          }}
          onKeyDown={manejarTeclado}
          onMouseOver={(event) => {
            const nombre = obtenerMunicipio(event);
            if (nombre) event.currentTarget.dataset.hoverMunicipio = nombre;
          }}
          onMouseOut={(event) => {
            if (!event.relatedTarget?.closest?.("[data-municipio]")) {
              delete event.currentTarget.dataset.hoverMunicipio;
            }
          }}
          dangerouslySetInnerHTML={svgMarkup ? { __html: svgMarkup } : undefined}
        />
      )}
      {!svgMarkup && !errorMapa && <p className="mapa-cargando">Cargando mapa...</p>}

      <p className="mapa-ayuda">Pasa el cursor sobre un municipio para resaltarlo. Haz clic para consultar sus lugares turísticos.</p>

      {municipioActivo && (
        <div className="modal-fondo" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) cerrarModal();
        }}>
          <section className="modal-municipio" role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
            <button className="modal-cerrar" onClick={cerrarModal} aria-label="Cerrar">×</button>
            <p className="mapa-etiqueta">Municipio de Tabasco</p>
            <h3 id="modal-titulo">{municipioActivo}</h3>
            {cargando ? (
              <p className="mapa-cargando">Consultando información...</p>
            ) : errorDatos ? (
              <p className="mapa-error">{errorDatos}</p>
            ) : (
              <>
                {municipioData?.regiones?.nombre && (
                  <p className="municipio-region">Región {municipioData.regiones.nombre}</p>
                )}
                <h4>Atractivos turísticos</h4>
                {lugares.length === 0 ? (
                  <p>Aún no hay lugares turísticos registrados para este municipio.</p>
                ) : (
                  <div className="lugares-lista">
                    {lugares.map((lugar) => {
                      const categorias = (lugar.lugar_categorias || [])
                        .map((relacion) => relacion.categorias?.nombre)
                        .filter(Boolean);
                      return (
                        <article className="lugar-card" key={lugar.id}>
                          <h5>{lugar.nombre}</h5>
                          {categorias.length > 0 && <p className="lugar-categorias">{categorias.join(" · ")}</p>}
                          {lugar.descripcion && <p>{lugar.descripcion}</p>}
                          {lugar.direccion && <p><strong>Dirección:</strong> {lugar.direccion}</p>}
                          {lugar.horario && <p><strong>Horario:</strong> {lugar.horario}</p>}
                          {lugar.costo_mxn != null && <p><strong>Costo:</strong> ${Number(lugar.costo_mxn).toFixed(2)} MXN</p>}
                          {lugar.eventos && <p><strong>Eventos:</strong> {lugar.eventos}</p>}
                          {lugar.ubicacion_url && (
                            <a href={lugar.ubicacion_url} target="_blank" rel="noreferrer">Ver ubicación</a>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )} <div className="flex flex-col items-center gap-4 py-6">

    <h3 className="text-sm font-semibold text-[#573923]">
        Regiones de Tabasco
    </h3>

    <div className="flex flex-wrap justify-center gap-5">

        {[
            { nombre: "Centro", color: "#B88760" },
            { nombre: "Chontalpa", color: "#82936B" },
            { nombre: "Sierra", color: "#52715B" },
            { nombre: "Pantanos", color: "#779C98" },
            { nombre: "Ríos", color: "#CBA66C" }

        ].map(region => (

            <div
                key={region.nombre}
                className="flex items-center gap-2"
            >
                <span
                    className="w-4 h-4 rounded-sm"
                    style={{ backgroundColor: region.color }}
                />

                <span className="text-sm text-[#704B31]">
                    {region.nombre}
                </span>
            </div>

        ))}

    </div>

</div>
    </section>
  );
}
