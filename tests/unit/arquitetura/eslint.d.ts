declare module "eslint" {
  export class ESLint {
    constructor(options: { cwd: string; useEslintrc: boolean });
    lintText(
      codigo: string,
      options: { filePath: string },
    ): Promise<Array<{ messages: Array<{ ruleId?: string | null }> }>>;
  }
}
