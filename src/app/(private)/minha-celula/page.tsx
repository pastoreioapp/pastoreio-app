import type { Metadata } from "next";
import { Perfil } from "@/modules/controleacesso/domain/types";
import PageContainer from "@/ui/components/pages/PageContainer";
import { MinhaCelulaScreen } from "./components/MinhaCelulaScreen";

export const metadata: Metadata = {
  title: "Minha célula | Pastoreio",
  description: "Dados da sua célula",
};

export default function MinhaCelulaPage() {
  return (
    <PageContainer title="Minha célula" allowedRoles={[Perfil.MEMBRO]}>
      <MinhaCelulaScreen />
    </PageContainer>
  );
}