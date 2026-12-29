import type { Metadata } from "next";
import { Perfil } from "@/modules/controleacesso/domain/types";
import PageContainer from "@/ui/components/pages/PageContainer";
import { CursosMembroScreen } from "./components/CursosMembroScreen";

export const metadata: Metadata = {
  title: "Cursos | Pastoreio",
  description: "Inscrições e turmas do membro",
};

export default function CursosMembroPage() {
  return (
    <PageContainer title="Cursos" allowedRoles={[Perfil.MEMBRO]}>
      <CursosMembroScreen />
    </PageContainer>
  );
}