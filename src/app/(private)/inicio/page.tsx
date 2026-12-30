import type { Metadata } from "next";
import { Perfil } from "@/modules/controleacesso/domain/types";
import PageContainer from "@/ui/components/pages/PageContainer";
import { InicioMembroScreen } from "./components/InicioMembroScreen";

export const metadata: Metadata = {
  title: "Início | Pastoreio",
  description: "Trajetória e próximos passos do membro",
};

export default function InicioPage() {
  return (
    <PageContainer title="Início" allowedRoles={[Perfil.MEMBRO]}>
      <InicioMembroScreen />
    </PageContainer>
  );
}