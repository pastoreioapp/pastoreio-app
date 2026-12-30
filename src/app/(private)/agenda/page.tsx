import type { Metadata } from "next";
import { Perfil } from "@/modules/controleacesso/domain/types";
import PageContainer from "@/ui/components/pages/PageContainer";
import { AgendaMembroScreen } from "./components/AgendaMembroScreen";

export const metadata: Metadata = {
  title: "Agenda | Pastoreio",
  description: "Agenda pessoal do membro",
};

export default function AgendaMembroPage() {
  return (
    <PageContainer title="Agenda" allowedRoles={[Perfil.MEMBRO]}>
      <AgendaMembroScreen />
    </PageContainer>
  );
}