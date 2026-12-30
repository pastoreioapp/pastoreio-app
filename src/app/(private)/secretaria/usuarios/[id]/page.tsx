import { ProtectedRoute } from "@/ui/components/auth/ProtectedRoute";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UsuarioDetalheScreen } from "./components/UsuarioDetalheScreen";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detalhes do Usuário",
  description: "Conta, papéis e status de acesso",
};

type Props = {
  params: { id: string };
};

export default function UsuarioDetalhePage({ params }: Props) {
  return (
    <ProtectedRoute allowedRoles={SECRETARIA_ROLES}>
      <UsuarioDetalheScreen contaId={params.id} />
    </ProtectedRoute>
  );
}