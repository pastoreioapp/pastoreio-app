"use client";

import { useEffect, useState } from "react";
import { IconRoute, IconUserCircle } from "@tabler/icons-react";
import { getTrajetoriaMembro } from "@/app/actions/area-membro";
import type { TrajetoriaDoMembroDto } from "@/modules/trajetoria/application/dtos";
import { MembroAreaLayout } from "@/ui/components/area-membro/MembroAreaLayout";
import { MembroEstadoVazio } from "@/ui/components/area-membro/MembroEstadoVazio";
import { ErrorBox } from "@/ui/components/feedback/ErrorBox";
import { LoadingBox } from "@/ui/components/feedback/LoadingBox";
import { useAppAuthentication } from "@/ui/hooks/useAppAuthentication";
import { TrajetoriaTrilhaMembro } from "./TrajetoriaTrilhaMembro";

export function InicioMembroScreen() {
  const { loggedUser } = useAppAuthentication();
  const [data, setData] = useState<TrajetoriaDoMembroDto | null | undefined>(
    undefined,
  );
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const trajetoria = await getTrajetoriaMembro();
        if (ativo) setData(trajetoria);
      } catch (error) {
        if (ativo) {
          setErro(
            error instanceof Error
              ? error.message
              : "Erro ao carregar a trajetória.",
          );
        }
      }
    })();
    return () => {
      ativo = false;
    };
  }, []);

  const totalPassos =
    data?.grupos.reduce((acumulador, grupo) => acumulador + grupo.passos.length, 0) ?? 0;

  const renderConteudo = () => {
    if (erro) {
      return <ErrorBox message={erro} />;
    }

    if (data === undefined) {
      return <LoadingBox />;
    }

    if (data === null) {
      const semCadastro = loggedUser?.membroId == null;
      return (
        <MembroEstadoVazio
          icone={
            semCadastro ? (
              <IconUserCircle size={28} stroke={1.75} />
            ) : (
              <IconRoute size={28} stroke={1.75} />
            )
          }
          titulo={semCadastro ? "Cadastro ainda não vinculado" : "Trajetória indisponível"}
          descricao={
            semCadastro
              ? "Ainda não há cadastro de pessoa vinculado à sua conta. Complete seu perfil para ver sua trajetória."
              : "Nenhuma trajetória ativa está disponível no momento. Você pode continuar acessando Cursos e Agenda pelo menu."
          }
        />
      );
    }

    if (totalPassos === 0) {
      return (
        <MembroEstadoVazio
          icone={<IconRoute size={28} stroke={1.75} />}
          titulo="Nenhum passo disponível"
          descricao="Nenhum passo da trajetória está disponível no momento."
        />
      );
    }

    return <TrajetoriaTrilhaMembro trajetoria={data} />;
  };

  return (
    <MembroAreaLayout variant="saudacao" nome={loggedUser?.nome}>
      {renderConteudo()}
    </MembroAreaLayout>
  );
}
