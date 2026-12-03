
import { redirect } from "next/navigation";
import { createClient } from "../database/supServer";
import CerrarSesion from "../componentes/CerrarSesion";
import Dashboard from "./Dashboard";

export const dynamic = "force-dynamic";

export default async function Admin() {

    const supabase = await createClient();

    const {
        data: { user },
        error
    } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/login");
    }

    if (user.app_metadata?.role !== "admin") {
        redirect("/");
    }

    const [lugares, municipios, categorias] =
        await Promise.all([

            supabase
                .from("lugares")
                .select(`
                    *,
                    municipios(nombre),
                    lugar_categorias(categoria_id)
                `)
                .order("nombre"),

            supabase
                .from("municipios")
                .select("*")
                .order("nombre"),

            supabase
                .from("categorias")
                .select("*")
                .order("nombre")

        ]);

    const errorDatos =
        lugares.error ||
        municipios.error ||
        categorias.error;

    if (errorDatos) {
        return (
            <section className="p-8">
                <p className="text-red-600">
                    Error al consultar la base de datos:
                    {errorDatos.message}
                </p>
                <CerrarSesion />
            </section>
        );
    }

    return (

        <section className="min-h-screen bg-[#F8F5F0]">

            <div className="flex flex-wrap justify-between
                            items-center gap-4 p-6 bg-white
                            border-b border-gray-200">

                <div>
                    <h1 className="text-2xl font-bold text-[#573923]">
                        Panel de administración
                    </h1>

                    <p className="text-sm text-gray-500">
                        Sesión: {user.email}
                    </p>
                </div>

                <CerrarSesion />

            </div>

            <Dashboard
                lugaresIniciales={lugares.data || []}
                municipios={municipios.data || []}
                categorias={categorias.data || []}
            />

        </section>

    );
}
 