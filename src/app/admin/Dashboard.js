
"use client";

import { useState } from "react";
import { createClient } from "../database/supabase";
import FormularioLugar from "./FormularioLugar";

export default function Dashboard({
    lugaresIniciales,
    municipios,
    categorias
}) {

    const [lugares, setLugares] = useState(lugaresIniciales);
    const [busqueda, setBusqueda] = useState("");
    const [municipioFiltro, setMunicipioFiltro] = useState("");
    const [modalAbierto, setModalAbierto] = useState(false);
    const [lugarEditar, setLugarEditar] = useState(null);
    const [mensaje, setMensaje] = useState("");
    const [error, setError] = useState("");
    const [eliminando, setEliminando] = useState(null);

    const actualizarLugares = async () => {

        const supabase = createClient();

        const { data, error } = await supabase
            .from("lugares")
            .select(`
                *,
                municipios(nombre),
                lugar_categorias(categoria_id)
            `)
            .order("nombre");

        if (error) {
            setError(error.message);
            return false;
        }

        setLugares(data || []);
        return true;
    };

    const nuevoLugar = () => {
        setLugarEditar(null);
        setModalAbierto(true);
        setMensaje("");
        setError("");
    };

    const editarLugar = (lugar) => {
        setLugarEditar(lugar);
        setModalAbierto(true);
        setMensaje("");
        setError("");
    };

    const eliminarLugar = async (lugar) => {

        const confirmar = window.confirm(
            `¿Deseas eliminar "${lugar.nombre}"?
            Esta acción no se puede deshacer.`
        );

        if (!confirmar) return;

        setError("");
        setMensaje("");
        setEliminando(lugar.id);

        try {

            const supabase = createClient();

            const { data, error } = await supabase
                .from("lugares")
                .delete()
                .eq("id", lugar.id)
                .select("id")
                .single();

            if (error || !data) {
                throw new Error(
                    error?.message || "No se pudo eliminar."
                );
            }

            setLugares(actual =>
                actual.filter(item => item.id !== lugar.id)
            );

            setMensaje("Atractivo eliminado correctamente.");

        } catch (error) {

            setError(error.message);

        } finally {

            setEliminando(null);

        }
    };

    const normalizar = (texto) =>
        texto.toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    const lugaresFiltrados = lugares.filter(lugar => {

        const coincideNombre = normalizar(lugar.nombre)
            .includes(normalizar(busqueda));

        const coincideMunicipio =
            municipioFiltro === "" ||
            String(lugar.municipio_id) === municipioFiltro;

        return coincideNombre && coincideMunicipio;
    });

    return (

        <div className="max-w-7xl mx-auto p-4 md:p-8">

            {/* TARJETAS DE ESTADÍSTICAS */}

            <div className="grid grid-cols-1 sm:grid-cols-3
                            gap-5 mb-8">

                {[
                    {
                        nombre: "Atractivos turísticos",
                        cantidad: lugares.length
                    },
                    {
                        nombre: "Municipios",
                        cantidad: municipios.length
                    },
                    {
                        nombre: "Categorías",
                        cantidad: categorias.length
                    }
                ].map(tarjeta => (

                    <div
                        key={tarjeta.nombre}
                        className="bg-white p-6 rounded-xl
                                   border border-[#E5D9CC]"
                    >

                        <p className="text-sm text-gray-500">
                            {tarjeta.nombre}
                        </p>

                        <h2 className="text-4xl font-bold
                                       text-[#704B31] mt-2">
                            {tarjeta.cantidad}
                        </h2>

                    </div>

                ))}

            </div>

            {/* MENSAJES */}

            {mensaje && (
                <p role="status"
                   className="bg-green-50 text-green-700
                              p-4 rounded-lg mb-4">
                    {mensaje}
                </p>
            )}

            {error && (
                <p role="alert"
                   className="bg-red-50 text-red-700
                              p-4 rounded-lg mb-4">
                    {error}
                </p>
            )}

            {/* TABLA DE ATRACTIVOS */}

            <div className="bg-white rounded-xl border
                            border-[#E5D9CC] p-5">

                <div className="flex flex-wrap justify-between
                                items-center gap-4 mb-6">

                    <h2 className="text-xl font-bold text-[#573923]">
                        Atractivos turísticos
                    </h2>

                    <button
                        onClick={nuevoLugar}
                        className="bg-[#704B31] text-white
                                   px-5 py-3 rounded-lg
                                   hover:bg-[#573923]"
                    >
                        + Nuevo atractivo
                    </button>

                </div>

                {/* BUSCADOR Y FILTROS */}

                <div className="flex flex-col md:flex-row
                                gap-3 mb-6">

                    <input
                        type="search"
                        placeholder="Buscar atractivo..."
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                        className="flex-1 border border-gray-300
                                   rounded-lg p-3"
                    />

                    <select
                        value={municipioFiltro}
                        onChange={e =>
                            setMunicipioFiltro(e.target.value)
                        }
                        className="border border-gray-300
                                   rounded-lg p-3"
                    >

                        <option value="">
                            Todos los municipios
                        </option>

                        {municipios.map(municipio => (
                            <option
                                key={municipio.id}
                                value={municipio.id}
                            >
                                {municipio.nombre}
                            </option>
                        ))}

                    </select>

                </div>

                <p className="text-sm text-gray-500 mb-3">
                    {lugaresFiltrados.length} resultados
                </p>

                <div className="overflow-x-auto">

                    <table className="w-full text-left text-sm">

                        <thead className="bg-[#F8F5F0]
                                          text-[#573923]">

                            <tr>
                                <th className="p-4">Nombre</th>
                                <th className="p-4">Municipio</th>
                                <th className="p-4">Categorías</th>
                                <th className="p-4">Costo</th>
                                <th className="p-4">Acciones</th>
                            </tr>

                        </thead>

                        <tbody>

                            {lugaresFiltrados.map(lugar => (

                                <tr
                                    key={lugar.id}
                                    className="border-b border-gray-100
                                               hover:bg-gray-50"
                                >

                                    <td className="p-4 font-medium
                                                   text-[#573923]">
                                        {lugar.nombre}
                                    </td>

                                    <td className="p-4">
                                        {lugar.municipios?.nombre}
                                    </td>

                                    <td className="p-4">

                                        <div className="flex flex-wrap gap-1">

                                            {lugar.lugar_categorias?.map(relacion => (

                                                <span
                                                    key={relacion.categoria_id}
                                                    className="bg-[#F1E8DD]
                                                               text-[#704B31]
                                                               px-2 py-1
                                                               rounded text-xs"
                                                >
                                                    {categorias.find(
                                                        categoria =>
                                                            categoria.id ===
                                                            relacion.categoria_id
                                                    )?.nombre}
                                                </span>

                                            ))}

                                        </div>

                                    </td>

                                    <td className="p-4 whitespace-nowrap">

                                        {lugar.costo_mxn == null
                                            ? "Sin especificar"
                                            : Number(lugar.costo_mxn) === 0
                                                ? "Gratis"
                                                : `$${lugar.costo_mxn} MXN`
                                        }

                                    </td>

                                    <td className="p-4">

                                        <div className="flex gap-2">

                                            <button
                                                onClick={() =>
                                                    editarLugar(lugar)
                                                }
                                                className="bg-[#F1E8DD]
                                                           text-[#704B31]
                                                           px-3 py-2 rounded"
                                            >
                                                Editar
                                            </button>

                                            <button
                                                onClick={() =>
                                                    eliminarLugar(lugar)
                                                }
                                                disabled={eliminando !== null}
                                                className="bg-red-50 text-red-600
                                                           px-3 py-2 rounded
                                                           disabled:opacity-50"
                                            >
                                                {eliminando === lugar.id
                                                    ? "Eliminando..."
                                                    : "Eliminar"}
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                            {lugaresFiltrados.length === 0 && (

                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center p-10
                                                   text-gray-500"
                                    >
                                        No se encontraron atractivos.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

            {/* MODAL DE REGISTRO Y EDICIÓN */}

            {modalAbierto && (

                <FormularioLugar
                    lugar={lugarEditar}
                    municipios={municipios}
                    categorias={categorias}
                    onCerrar={() => setModalAbierto(false)}
                    onGuardar={async () => {

                        setModalAbierto(false);

                        const actualizado =
                            await actualizarLugares();

                        setMensaje(
                            actualizado
                                ? "Atractivo guardado correctamente."
                                : "Atractivo guardado. Recarga la página para ver los cambios."
                        );

                    }}
                />

            )}

        </div>

    );
}
