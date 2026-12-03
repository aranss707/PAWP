"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../database/supabase";

export default function Login() {

    const router = useRouter();

    const [correo, setCorreo] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);
    const [mostrarPassword, setMostrarPassword] = useState(false);

    const iniciarSesion = async (e) => {

        e.preventDefault();

        setError("");
        setCargando(true);

        try {

            const supabase = createClient();

            const { error } = await supabase.auth.signInWithPassword({
                email: correo,
                password: password
            });

            if (error) {
                setError("Correo o contraseña incorrectos.");
                return;
            }

            router.replace("/admin");


        } catch (error) {

            setError("No se pudo iniciar sesión. Inténtalo nuevamente.");

        } finally {

            setCargando(false);

        }
    };

    return (

        <section className="min-h-[80vh] flex items-center justify-center bg-[#FAF6EF] px-4 py-12">

            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-center text-[#573923] mb-3">
                    Bienvenido
                </h1>

                <p className="text-center text-gray-500 mb-8">
                    Accede al panel de administración de CacaoExpress.
                </p>

                <form onSubmit={iniciarSesion} className="space-y-5">

                    <div>

                        <label
                            htmlFor="correo"
                            className="block mb-2 font-medium text-[#573923]"
                        >
                            Correo electrónico
                        </label>

                        <input
                            id="correo"
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            placeholder="correo@ejemplo.com"
                            autoComplete="email"
                            required
                            className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#704B31]"
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="password"
                            className="block mb-2 font-medium text-[#573923]"
                        >
                            Contraseña
                        </label>

                        <div className="relative">

                            <input
                                id="password"
                                type={mostrarPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                placeholder="••••••••"
                                required
                                className="w-full border border-gray-300 rounded-lg p-3 pr-20 outline-none focus:border-[#704B31]"
                            />

                            <button
                                type="button"
                                onClick={() => setMostrarPassword(!mostrarPassword)}
                                className="absolute right-3 top-3 text-sm text-gray-500"
                            >
                                {mostrarPassword ? "Ocultar" : "Mostrar"}
                            </button>

                        </div>

                    </div>

                    {error && (
                        <p role="alert" className="text-red-600 text-sm bg-red-50 p-3 rounded-lg">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={cargando}
                        className="w-full bg-[#704B31] hover:bg-[#573923] text-white rounded-lg py-3 transition-colors disabled:opacity-50"
                    >
                        {cargando ? "Iniciando sesión..." : "Iniciar sesión"}
                    </button>

                </form>

                <p className="text-xs text-gray-500 text-center mt-6">
                    Acceso exclusivo para administradores
                </p>

            </div>

        </section>
    );
}