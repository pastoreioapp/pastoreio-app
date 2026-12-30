"use server";

import type {
    UpdateUsuarioDto,
    UpdateUsuarioResultDto,
} from "@/modules/controleacesso/application/dtos";
import { UsuarioService } from "@/modules/controleacesso/application/usuario.service";
import { AvatarRepository } from "@/modules/controleacesso/infra/avatar.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { AssociacaoContaMembroService } from "@/modules/secretaria/application/associacao-conta-membro.service";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import { createClient } from "@/shared/supabase/server";

async function getUsuarioService(): Promise<UsuarioService> {
    const supabase = await createClient();
    const membroRepo = new MembroRepository(supabase);
    const associacao = new AssociacaoContaMembroService(
        membroRepo,
        new MembroService(membroRepo),
    );
    return new UsuarioService(
        new UsuarioRepository(supabase),
        new AvatarRepository(supabase),
        associacao,
    );
}

async function getAuthenticatedUserId(): Promise<string> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Usuário não autenticado");
    }

    return user.id;
}

export async function updateUsuario(
    dados: UpdateUsuarioDto,
    avatarFile?: File,
): Promise<UpdateUsuarioResultDto> {
    const [service, userId] = await Promise.all([
        getUsuarioService(),
        getAuthenticatedUserId(),
    ]);

    return service.update(dados, userId, avatarFile);
}
