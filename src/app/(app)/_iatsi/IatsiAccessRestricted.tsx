import { ShieldAlert } from "lucide-react";
import EmptyState from "@/components/ds/EmptyState";

// Mismo bloqueo que ya usa /precios: si alguien fuerza ?tab=iatsi en la
// URL sin ser admin, no se corre ninguna consulta a iatsi_*, se muestra
// esta pantalla en el lugar del contenido del módulo.
export default function IatsiAccessRestricted() {
  return (
    <div className="font-inter flex min-h-[50vh] items-center justify-center">
      <EmptyState
        icon={ShieldAlert}
        title="Acceso restringido a administradores"
        description="Esta sección muestra ventas, costos, márgenes y deudas confidenciales. Si creés que deberías tener acceso, pedile a un administrador que te lo habilite."
      />
    </div>
  );
}
