"use server";

import type { LoggedUserResponse } from "@/modules/controleacesso/domain/types";
import { getCurrentUser, signOutUser } from "@/modules/controleacesso/application/auth.service";
import { resolvePostLoginPath } from "@/modules/controleacesso/domain/navigation";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { AssociacaoContaMembroService } from "@/modules/secretaria/application/associacao-conta-membro.service";
import { MembroService } from "@/modules/secretaria/application/membro.service";
import { MembroRepository } from "@/modules/secretaria/infra/membro.repository";
import { ContaAuthRepository } from "@/modules/controleacesso/infra/conta-auth.repository";
import { createAdminClient } from "@/shared/supabase/admin";
import { createClient } from "@/shared/supabase/server";

export async function getLoggedUser(): Promise<LoggedUserResponse | null> {
    const supabase = await createClient();
    return getCurrentUser(supabase);
}

export async function signOut(): Promise<void> {
    const supabase = await createClient();
    await signOutUser(supabase);
}

export async function finalizarCadastroConta(): Promise<{ redirectTo: string }> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("Usuário não autenticado.");
    }

    const membroRepo = new MembroRepository(supabase);
    const associacao = new AssociacaoContaMembroService(
        membroRepo,
        new MembroService(membroRepo),
    );

    const nome =
        (user.user_metadata?.full_name as string | undefined) ??
        (user.user_metadata?.name as string | undefined) ??
        null;

    try {
        await associacao.associarOuCriarCadastro(
            {
                userId: user.id,
                nome,
                email: user.email ?? null,
                telefone: user.phone ?? null,
            },
            user.id,
        );
    } catch (error) {
        await signOutUser(supabase);
        try {
            const admin = createAdminClient();
            await new ContaAuthRepository(admin).delete(user.id);
        } catch {
            // Sem chave de serviço a conta pode permanecer órfã; a sessão já foi encerrada.
        }
        throw error;
    }

    const profiles = await new UserProfileRepository(supabase).findProfiles(
        user.id,
    );
    return { redirectTo: resolvePostLoginPath(profiles) };
}

export async function resolverDestinoPosLogin(): Promise<string> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
        return "/login";
    }
    const profiles = await new UserProfileRepository(supabase).findProfiles(
        user.id,
    );
    return resolvePostLoginPath(profiles);
}
