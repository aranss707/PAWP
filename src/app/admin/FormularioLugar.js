
"use client";

import { useState } from "react";
import { createClient } from "../database/supabase";

export default function FormularioLugar({
    lugar,
    municipios,
    categorias,
    onCerrar,
    onGuardar
}) {

    const [formulario, setFormulario] = useState({

        nombre: lugar?.nombre ?? "",
        municipio_id: lugar?.municipio_id ?? "",
        descripcion: lugar?.descripcion ?? "",
        direccion: lugar?.direccion ?? "",
        ubicacion_url: lugar?.ubicacion_url ?? "",
        horario: lugar?.horario ?? "",
        costo_mxn: lugar?.costo_mxn ?? "",
        eventos: lugar?.eventos ?? ""

    });

    const [categoriasSeleccionadas, setCategoriasSeleccionadas] =
        useState(
            lugar?.lugar_categorias?.map(
                relacion => relacion.categoria_id
            ) || []
        );

    const [guardando, setGuardando] = useState(false);
    const [error, setError] = useState("");

    const cambiarCampo = (e) => {

        const { name, value } = e.target;

        setFormulario(actual => ({
            ...actual,
            [name]: value
        }));

    };

    const cambiarCategoria = (id) => {

        setCategoriasSeleccionadas(actual =>

            actual.includes(id)
                ? actual.filter(categoria => categoria !== id)
                : [...actual, id]

        );

    };

    const guardarLugar = async (e) => {

        e.preventDefault();

        setGuardando(true);
        setError("");

        try {

            const supabase = createClient();

            const textoOpcional = valor =>
                valor.trim() || null;

            if (
                !formulario.nombre.trim() ||
                !formulario.descripcion.trim() ||
                !formulario.municipio_id
            ) {
                throw new Error(
                    "Completa los campos obligatorios."
                );
            }

            const costo = formulario.costo_mxn === ""
                ? null
                : Number(formulario.costo_mxn);

            if (
                costo !== null &&
                (!Number.isFinite(costo) ||
                 costo < 0 ||
                 costo > 999999.99)
            ) {
                throw new Error("Introduce un costo válido.");
            }

            if (formulario.ubicacion_url.trim()) {

                const url = new URL(
                    formulario.ubicacion_url.trim()
                );

                if (!["https:", "http:"].includes(url.protocol)) {
                    throw new Error(
                        "La ubicación debe ser una URL HTTP o HTTPS."
                    );
                }
            }

            const { error } = await supabase.rpc(
                "guardar_lugar",
                {
                    p_id: lugar?.id ?? null,
                    p_nombre: formulario.nombre.trim(),
                    p_municipio_id: Number(formulario.municipio_id),
                    p_descripcion: formulario.descripcion.trim(),
                    p_direccion: textoOpcional(formulario.direccion),
                    p_ubicacion_url: textoOpcional(formulario.ubicacion_url),
                    p_horario: textoOpcional(formulario.horario),
                    p_costo_mxn: costo,
                    p_eventos: textoOpcional(formulario.eventos),
                    p_categorias: categoriasSeleccionadas
                }
            );

            if (error) {
                throw error;
            }

            await onGuardar();

        } catch (error) {

            setError(error.message);

        } finally {

            setGuardando(false);

        }
    };

    const estiloInput =
        "w-full border border-gray-300 rounded-lg p-3 " +
        "outline-none focus:border-[#704B31]";

    const estiloLabel =
        "block text-sm font-medium text-[#573923] mb-2";

    return (

        <div className="fixed inset-0 z-[100] bg-black/50
                        flex items-center justify-center p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="titulo-formulario"
                className="bg-white rounded-2xl w-full
                           max-w-3xl max-h-[90vh]
                           overflow-y-auto p-6 md:p-8"
            >

                <div className="flex justify-between
                                items-center mb-6">

                    <h2
                        id="titulo-formulario"
                        className="text-2xl font-bold text-[#573923]"
                    >
                        {lugar
                            ? "Editar atractivo turístico"
                            : "Registrar atractivo turístico"}
                    </h2>

                    <button
                        type="button"
                        onClick={onCerrar}
                        disabled={guardando}
                        aria-label="Cerrar formulario"
                        className="text-2xl text-gray-500"
                    >
                        ×
                    </button>

                </div>

                <form onSubmit={guardarLugar} className="space-y-5">

                    {/* NOMBRE */}

                    <div>
                        <label htmlFor="nombre" className={estiloLabel}>
                            Nombre del atractivo *
                        </label>

                        <input
                            id="nombre"
                            name="nombre"
                            value={formulario.nombre}
                            onChange={cambiarCampo}
                            required
                            className={estiloInput}
                        />
                    </div>

                    {/* MUNICIPIO */}

                    <div>
                        <label htmlFor="municipio" className={estiloLabel}>
                            Municipio *
                        </label>

                        <select
                            id="municipio"
                            name="municipio_id"
                            value={formulario.municipio_id}
                            onChange={cambiarCampo}
                            required
                            className={estiloInput}
                        >

                            <option value="">
                                Selecciona un municipio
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

                    {/* DESCRIPCIÓN */}

                    <div>
                        <label htmlFor="descripcion" className={estiloLabel}>
                            Descripción *
                        </label>

                        <textarea
                            id="descripcion"
                            name="descripcion"
                            rows={5}
                            value={formulario.descripcion}
                            onChange={cambiarCampo}
                            required
                            className={estiloInput}
                        />
                    </div>

                    {/* DIRECCIÓN */}

                    <div>
                        <label htmlFor="direccion" className={estiloLabel}>
                            Dirección
                        </label>

                        <input
                            id="direccion"
                            name="direccion"
                            value={formulario.direccion}
                            onChange={cambiarCampo}
                            className={estiloInput}
                        />
                    </div>

                    {/* UBICACIÓN */}

                    <div>
                        <label htmlFor="ubicacion_url" className={estiloLabel}>
                            Enlace de Google Maps
                        </label>

                        <input
                            id="ubicacion_url"
                            name="ubicacion_url"
                            type="url"
                            placeholder="https://maps.google.com/..."
                            value={formulario.ubicacion_url}
                            onChange={cambiarCampo}
                            className={estiloInput}
                        />
                    </div>

                    {/* HORARIO Y COSTO */}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div>
                            <label htmlFor="horario" className={estiloLabel}>
                                Horario
                            </label>

                            <input
                                id="horario"
                                name="horario"
                                value={formulario.horario}
                                onChange={cambiarCampo}
                                placeholder="Lunes a viernes..."
                                className={estiloInput}
                            />
                        </div>

                        <div>
                            <label htmlFor="costo_mxn" className={estiloLabel}>
                                Costo de entrada (MXN)
                            </label>

                            <input
                                id="costo_mxn"
                                name="costo_mxn"
                                type="number"
                                min="0"
                                max="999999.99"
                                step="0.01"
                                value={formulario.costo_mxn}
                                onChange={cambiarCampo}
                                className={estiloInput}
                            />

                            <p className="text-xs text-gray-500 mt-1">
                                Escribe 0 si es gratuito.
                                Déjalo vacío si se desconoce.
                            </p>
                        </div>

                    </div>

                    {/* EVENTOS */}

                    <div>
                        <label htmlFor="eventos" className={estiloLabel}>
                            Eventos y actividades
                        </label>

                        <textarea
                            id="eventos"
                            name="eventos"
                            rows={3}
                            value={formulario.eventos}
                            onChange={cambiarCampo}
                            className={estiloInput}
                        />
                    </div>

                    {/* CATEGORÍAS */}

                    <fieldset>

                        <legend className={estiloLabel}>
                            Categorías
                        </legend>

                        <div className="grid grid-cols-2
                                        md:grid-cols-3 gap-3">

                            {categorias.map(categoria => (

                                <label
                                    key={categoria.id}
                                    className="flex items-center gap-2
                                               border border-gray-200
                                               p-3 rounded-lg cursor-pointer"
                                >

                                    <input
                                        type="checkbox"
                                        checked={categoriasSeleccionadas
                                            .includes(categoria.id)}
                                        onChange={() =>
                                            cambiarCategoria(categoria.id)
                                        }
                                        className="accent-[#704B31]"
                                    />

                                    <span className="text-sm">
                                        {categoria.nombre}
                                    </span>

                                </label>

                            ))}

                        </div>

                    </fieldset>

                    {error && (

                        <p role="alert"
                           className="bg-red-50 text-red-600
                                      p-3 rounded-lg">
                            {error}
                        </p>

                    )}

                    {/* BOTONES */}

                    <div className="flex justify-end gap-3
                                    pt-5 border-t border-gray-200">

                        <button
                            type="button"
                            onClick={onCerrar}
                            disabled={guardando}
                            className="border border-gray-300
                                       px-5 py-3 rounded-lg"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={guardando}
                            className="bg-[#704B31] text-white
                                       px-5 py-3 rounded-lg
                                       hover:bg-[#573923]
                                       disabled:opacity-50"
                        >
                            {guardando
                                ? "Guardando..."
                                : "Guardar atractivo"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );
}
