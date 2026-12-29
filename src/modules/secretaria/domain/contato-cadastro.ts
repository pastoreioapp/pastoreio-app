/** E-mail de cadastro em minúsculas, sem validar formato de entrada vazia. */
export function normalizarEmailCadastro(email: string | null | undefined): string | null {
  if (email == null) return null;
  const limpo = email.trim().toLowerCase();
  return limpo.length > 0 ? limpo : null;
}

/** Telefone de cadastro comparado só por dígitos (ignora máscara e DDI). */
export function digitosTelefoneCadastro(telefone: string | null | undefined): string | null {
  if (telefone == null) return null;
  let digitos = telefone.replace(/\D/g, "");
  if (digitos.startsWith("55") && digitos.length > 11) {
    digitos = digitos.slice(2);
  }
  return digitos.length > 0 ? digitos : null;
}

export function contatosCoincidem(
  emailA: string | null | undefined,
  telefoneA: string | null | undefined,
  emailB: string | null | undefined,
  telefoneB: string | null | undefined,
): boolean {
  const eA = normalizarEmailCadastro(emailA);
  const eB = normalizarEmailCadastro(emailB);
  if (eA && eB && eA === eB) return true;

  const tA = digitosTelefoneCadastro(telefoneA);
  const tB = digitosTelefoneCadastro(telefoneB);
  return !!(tA && tB && tA === tB);
}