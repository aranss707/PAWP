"use client";

import { useRouter } from "next/navigation";
import { createClient } from "../database/supabase";

export default function CerrarSesion() {

    const router = useRouter();

    const cerrarSesion = async () => {

        const supabase = createClient();

        const { error } = await supabase.auth.signOut();

        if (error) {
            alert("No se pudo cerrar la sesión.");
            return;
        }

        router.replace("/login");
        router.refresh();

    };

    return (

        <button
            onClick={cerrarSesion}
            className="bg-[#704B31] text-white px-5 py-2 rounded-lg hover:bg-[#573923]"
        >
            Cerrar sesión
        </button>

    );
}