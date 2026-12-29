import { finalizarCadastroConta, resolverDestinoPosLogin } from '@/app/actions/auth'
import { createClient } from '@/shared/supabase/server'
import { NextResponse } from 'next/server'

const JANELA_CONTA_NOVA_MS = 5 * 60 * 1000

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const code = requestUrl.searchParams.get('code')
  const nextParam = requestUrl.searchParams.get('next')
  const origin = requestUrl.origin

  if (code) {
    const supabase = await createClient()
    await supabase.auth.exchangeCodeForSession(code)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      const { data: membro } = await supabase
        .from('membros')
        .select('id')
        .eq('user_id', user.id)
        .eq('deletado', false)
        .maybeSingle()

      const criadoEm = user.created_at ? new Date(user.created_at).getTime() : 0
      const contaRecente = Date.now() - criadoEm < JANELA_CONTA_NOVA_MS

      if (!membro && contaRecente) {
        try {
          const { redirectTo } = await finalizarCadastroConta()
          return NextResponse.redirect(`${origin}${redirectTo}`)
        } catch {
          return NextResponse.redirect(`${origin}/cadastro?erro=associacao`)
        }
      }
    }
  }

  const destino = nextParam ?? (await resolverDestinoPosLogin())
  return NextResponse.redirect(`${origin}${destino}`)
}