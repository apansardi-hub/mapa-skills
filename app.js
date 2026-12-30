(() => {
  // js/rules.js
  var EIXOS = [
    { n: 1, nome: "Elétrica e comandos", curto: "Elétrica" },
    { n: 2, nome: "Automação (PLC, IHM, redes e robótica)", curto: "Automação" },
    { n: 3, nome: "Diagnóstico e capacidade analítica", curto: "Diagnóstico" },
    { n: 4, nome: "Segurança (NR-10, LOTO)", curto: "Segurança" },
    { n: 5, nome: "Documentação e CMMS", curto: "Documentação" },
    { n: 6, nome: "Comportamento e comunicação", curto: "Comportamento" },
    { n: 7, nome: "Autonomia nas decisões", curto: "Autonomia" }
  ];
  var K_EXC = "Trabalhar com excelência";
  var K_CERTO = "Fazer a coisa certa";
  var K_RES = "Entregar resultados";
  var K_TEC = "Alavancar tecnologia e inovação";
  var K_CRESC = "Mentalidade de crescimento";
  var K_CLI = "Colocar o cliente em primeiro lugar";
  var K_AGIR = "Agir rapidamente";
  var K_PESSOAS = "Valorizar nossas pessoas";
  var K_PSI = "Estimular segurança psicológica";
  var K_FUND = "Atuar como fundador";
  var PRINCIPIOS_POR_EIXO = [
    [K_EXC, K_CERTO, K_RES],
    [K_TEC, K_EXC, K_CRESC],
    [K_CLI, K_AGIR, K_RES, K_EXC],
    [K_CERTO, K_PESSOAS, K_PSI],
    [K_FUND, K_CLI, K_RES, K_EXC],
    [K_PESSOAS, K_PSI, K_CLI, K_CRESC],
    [K_FUND, K_AGIR, K_CERTO, K_RES, K_CRESC]
  ];
  var ESCALA = ["Não conhece", "Conhece, precisa de supervisão", "Executa sozinho", "Resolve problema difícil e ensina", "Referência da planta, cria padrão"];
  var CARGOS = ["Pleno", "Sênior"];
  var STATUS_DEV = ["Não iniciado", "Em andamento", "Concluído", "Reprogramado"];
  var PERFIS_INICIAIS = { Pleno: [4, 3, 3, 4, 3, 3, 3], "Sênior": [4, 4, 5, 5, 4, 4, 4] };
  var PARAMETROS_PADRAO = { nivel_apto: 4, minimo_aptos: 2, seguranca_minima: 4, autonomia_minima: 3, linha_quadrante: 3.5 };
  var SEGURANCA_RISCO = 3;
  var EPS = 1e-9;
  var ge = (a, b) => a >= b - EPS;
  var vazio = (v) => v === null || v === void 0 || v === "";
  var media = (lista) => {
    const v = lista.filter((x) => !vazio(x));
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  function lerNota(texto2) {
    const t = String(texto2 ?? "").trim().replace(",", ".");
    if (t === "") return { valor: null, erro: null };
    const v = Number(t);
    if (!Number.isFinite(v) || v < 1 || v > 5) return { valor: null, erro: "A nota deve estar entre 1 e 5." };
    if (!Number.isInteger(v * 2)) return { valor: null, erro: "Use notas inteiras ou meios pontos (ex.: 3,5)." };
    return { valor: v, erro: null };
  }
  var exigeEvidencia = (nota) => nota === 1 || nota === 5;
  function notaPonderada(notas, avaliadores) {
    let soma = 0, pesos = 0;
    for (const n of notas) {
      if (vazio(n.nota)) continue;
      const peso = Number(avaliadores.find((a) => a.id === n.avaliador_id)?.peso_percentual) || 0;
      soma += n.nota * peso;
      pesos += peso;
    }
    return pesos > 0 ? soma / pesos : null;
  }
  function notasFinais(avaliacoes, avaliadores, trimestre, tecnicoId) {
    const doTec = avaliacoes.filter((a) => a.trimestre === trimestre && a.tecnico_id === tecnicoId);
    return EIXOS.map((e) => notaPonderada(doTec.filter((a) => a.eixo === e.n), avaliadores));
  }
  function classificar(x, y, linha) {
    if (x === null || y === null) return "Sem avaliação";
    if (ge(x, 4) && ge(y, 4)) return "Referência / Mentor";
    if (ge(x, 4) && !ge(y, linha)) return "Especialista";
    if (ge(x, linha) && ge(y, linha)) return "Operacional confiável";
    return "Em desenvolvimento";
  }
  function resumo(notas, linha) {
    const x = media(notas.slice(0, 3)), y = media(notas.slice(5, 7));
    return {
      notas,
      media: media(notas),
      x,
      y,
      classificacao: classificar(x, y, linha),
      avaliados: notas.filter((n) => !vazio(n)).length,
      parcial: notas.some((n) => !vazio(n)) && notas.some(vazio),
      risco: !vazio(notas[3]) && !ge(notas[3], SEGURANCA_RISCO)
    };
  }
  function situacaoGap(gap) {
    if (gap === null) return "Sem avaliação";
    if (ge(gap, 0)) return "Atende ao perfil";
    return ge(gap, -0.5) ? "Gap pequeno" : "Gap crítico";
  }
  var gaps = (notas, perfil) => notas.map((n, i) => vazio(n) || !perfil ? null : n - perfil[i]);
  function maiorGap(notas, perfil) {
    if (!perfil) return { texto: "Definir o cargo", valor: null, eixo: null };
    const g = gaps(notas, perfil), validos = g.filter((v) => v !== null);
    if (!validos.length) return { texto: "Sem avaliação", valor: null, eixo: null };
    const min = Math.min(...validos);
    if (ge(min, 0)) return { texto: "— atende ao perfil do cargo", valor: min, eixo: null };
    const i = g.indexOf(min);
    return { texto: EIXOS[i].nome, valor: min, eixo: i + 1 };
  }
  function cobertura(equipe, p) {
    return EIXOS.map((eixo, i) => {
      const col = equipe.map((n) => n[i]).filter((v) => !vazio(v));
      const aptos = col.filter((v) => ge(v, p.nivel_apto)).length;
      return {
        eixo,
        aptos,
        nivel3: col.filter((v) => ge(v, 3)).length,
        media: media(col),
        avaliados: col.length,
        alerta: col.length > 0 && aptos < p.minimo_aptos,
        situacao: !col.length ? "Sem avaliações ainda" : aptos < p.minimo_aptos ? `ALERTA — menos de ${p.minimo_aptos} aptos` : "Cobertura ok"
      };
    });
  }
  var fmtMin = (v) => String(v).replace(".", ",");
  function cobreSozinho(notas, p) {
    const seg2 = notas[3], aut = notas[6];
    if (vazio(seg2) || vazio(aut)) return { status: "Sem avaliação", motivo: "Avaliar Segurança e Autonomia primeiro" };
    const falhas = [];
    if (!ge(seg2, p.seguranca_minima)) falhas.push(`Segurança ${formatar(seg2)} abaixo do mínimo ${fmtMin(p.seguranca_minima)}`);
    if (!ge(aut, p.autonomia_minima)) falhas.push(`Autonomia ${formatar(aut)} abaixo do mínimo ${fmtMin(p.autonomia_minima)}`);
    return falhas.length ? { status: "NÃO", motivo: falhas.join("; ") } : { status: "SIM", motivo: "Atende Segurança e Autonomia mínimas" };
  }
  function formatar(v) {
    if (vazio(v)) return "—";
    let r = Math.round(v * 100) / 100;
    if (r > v + 1e-9 && Number.isInteger(r * 2)) r = Math.floor(v * 100) / 100;
    return r.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  }
  var trimestreDe = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-T${Math.floor(d.getMonth() / 3) + 1}`;
  function somarTrimestre(t, n) {
    const [a, q] = t.split("-T").map(Number), total = a * 4 + (q - 1) + n;
    return `${Math.floor(total / 4)}-T${total % 4 + 1}`;
  }
  var trimestreValido = (t) => /^\d{4}-T[1-4]$/.test(t);

  // js/schema.js
  var H = EIXOS.map((e) => `nota_${e.n}`);
  var SCHEMA = {
    Tecnicos: { k: ["id"], cols: ["id", "nome", "cargo", "observacoes", "ativo", "data_cadastro", "versao"], num: ["versao"] },
    Avaliadores: { k: ["id"], cols: ["id", "nome", "email", "peso_percentual", "ativo", "versao"], num: ["peso_percentual", "versao"] },
    Usuarios: { k: ["email"], cols: ["email", "perfil_acesso", "ativo", "versao"], num: ["versao"] },
    Criterios: { k: ["eixo", "nivel"], cols: ["eixo", "nome_eixo", "nivel", "descricao", "principios_kof"], num: ["eixo", "nivel"] },
    PrincipiosKOF: { k: ["principio"], cols: ["principio", "onde_avaliado", "evidencia_positiva", "sinal_alerta"], num: [] },
    Avaliacoes: { k: ["id"], cols: ["id", "trimestre", "tecnico_id", "eixo", "avaliador_id", "nota", "evidencia", "data", "lancado_por", "versao"], num: ["eixo", "nota", "versao"] },
    PerfisRequeridos: { k: ["cargo", "eixo"], cols: ["cargo", "eixo", "nota_minima", "versao"], num: ["eixo", "nota_minima", "versao"] },
    Parametros: { k: ["chave"], cols: ["chave", "valor", "versao"], num: ["versao"] },
    Desenvolvimento: { k: ["tecnico_id", "trimestre"], cols: ["tecnico_id", "trimestre", "maior_gap", "meta", "acao", "responsavel", "prazo", "status", "versao"], num: ["versao"] },
    Historico: { k: ["trimestre", "tecnico_id"], cols: ["trimestre", "tecnico_id", "tecnico_nome", "cargo", ...H, "media", "x", "y", "classificacao", "observacoes", "versao"], num: [...H, "media", "x", "y", "versao"] },
    Auditoria: { k: ["id"], cols: ["id", "quando", "quem", "acao", "registro", "valor_anterior", "valor_novo"], num: [] }
  };
  var chaveDe = (tabela, linha) => SCHEMA[tabela].k.map((c) => linha[c]).join("|");
  function deValores(tabela, valores) {
    const { cols, num } = SCHEMA[tabela];
    return Object.fromEntries(cols.map((c, i) => {
      const v = valores[i];
      if (num.includes(c)) return [c, v === "" || v === null || v === void 0 ? null : Number(v)];
      return [c, v === null || v === void 0 ? "" : String(v)];
    }));
  }
  var tabelasVazias = () => Object.fromEntries(Object.keys(SCHEMA).map((t) => [t, []]));

  // js/erros.js
  var ErroConflito = class extends Error {
    constructor(atual) {
      super("Este registro foi alterado por outra pessoa. A tela foi atualizada: confira e salve novamente.");
      this.name = "ErroConflito";
      this.atual = atual;
    }
  };
  var ErroRegra = class extends Error {
    constructor(msg) {
      super(msg);
      this.name = "ErroRegra";
    }
  };

  // js/repo.js
  var PERFIS_ACESSO = ["Administrador", "Avaliador", "Consulta"];
  var novoId = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  var TABELAS_TELA = Object.keys(SCHEMA).filter((t) => t !== "Auditoria");
  var idAvaliacao = (tri2, tec, eixo, ava) => `${tri2}|${tec}|${eixo}|${ava}`;
  function criarRepo(store2, usuario, aoSalvar = () => {
  }) {
    let db = null;
    const email = () => usuario.email.toLowerCase();
    const repo2 = {
      get db() {
        return db;
      },
      store: store2,
      async carregar() {
        db = await store2.carregar(TABELAS_TELA);
        return db;
      },
      lerAuditoria: async () => (await store2.carregar(["Auditoria"])).Auditoria,
      // ---- consultas ----
      param(chave) {
        const v = db.Parametros.find((p) => p.chave === chave)?.valor;
        if (chave === "trimestre_atual") return trimestreValido(v) ? v : trimestreDe();
        if (chave === "fechamento") return v ? JSON.parse(v) : null;
        return v === void 0 || v === "" ? PARAMETROS_PADRAO[chave] : Number(v);
      },
      get parametros() {
        return Object.fromEntries(Object.keys(PARAMETROS_PADRAO).map((k) => [k, repo2.param(k)]));
      },
      perfilDo(cargo) {
        if (!CARGOS.includes(cargo)) return null;
        return EIXOS.map((e) => db.PerfisRequeridos.find((p) => p.cargo === cargo && p.eixo === e.n)?.nota_minima ?? PERFIS_INICIAIS[cargo][e.n - 1]);
      },
      tecnicosAtivos: () => db.Tecnicos.filter((t) => t.ativo === "sim").sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true })),
      fechado: (tri2) => db.Historico.some((h) => h.trimestre === tri2) && tri2 < repo2.param("trimestre_atual"),
      trimestres() {
        const atual = repo2.param("trimestre_atual");
        return [.../* @__PURE__ */ new Set([atual, ...db.Historico.map((h) => h.trimestre), ...db.Avaliacoes.map((a) => a.trimestre)])].sort().reverse();
      },
      /** Resultado de um técnico: notas ao vivo, ou do Histórico se o trimestre já foi fechado. */
      resultado(tri2, tec) {
        const linha = repo2.param("linha_quadrante");
        const h = repo2.fechado(tri2) && db.Historico.find((x) => x.trimestre === tri2 && x.tecnico_id === tec.id);
        const notas = h ? EIXOS.map((e) => h[`nota_${e.n}`]) : notasFinais(db.Avaliacoes, db.Avaliadores, tri2, tec.id);
        return resumo(notas, linha);
      },
      equipe(tri2) {
        if (repo2.fechado(tri2)) {
          return db.Historico.filter((h) => h.trimestre === tri2).map((h) => {
            const t = db.Tecnicos.find((x) => x.id === h.tecnico_id) || { id: h.tecnico_id, nome: h.tecnico_nome, cargo: h.cargo };
            const tec = { ...t, cargo: h.cargo };
            return { tec, ...repo2.resultado(tri2, tec) };
          }).sort((a, b) => a.tec.nome.localeCompare(b.tec.nome, "pt-BR", { numeric: true }));
        }
        return repo2.tecnicosAtivos().map((tec) => ({ tec, ...repo2.resultado(tri2, tec) }));
      },
      // ---- permissões ----
      get perfil() {
        const u = db.Usuarios.find((x) => x.email.toLowerCase() === email() && x.ativo === "sim");
        return u?.perfil_acesso || null;
      },
      get avaliador() {
        return db.Avaliadores.find((a) => a.email && a.email.toLowerCase() === email()) || null;
      },
      podeAdmin: () => repo2.perfil === "Administrador",
      podeLancar(avaliadorId) {
        const a = db.Avaliadores.find((x) => x.id === avaliadorId);
        if (!a || a.ativo !== "sim") return false;
        if (repo2.podeAdmin()) return true;
        return repo2.perfil === "Avaliador" && repo2.avaliador?.id === avaliadorId;
      },
      exigirAdmin() {
        if (!repo2.podeAdmin()) throw new ErroRegra("Ação permitida somente ao Administrador.");
      },
      // ---- gravação genérica com versão + auditoria ----
      async auditar(entradas) {
        const quando = (/* @__PURE__ */ new Date()).toISOString();
        await store2.inserir("Auditoria", entradas.map((e) => ({
          id: novoId("aud"),
          quando,
          quem: usuario.email,
          acao: e.acao,
          registro: e.registro,
          valor_anterior: e.antes ? JSON.stringify(e.antes) : "",
          valor_novo: e.depois ? JSON.stringify(e.depois) : ""
        })));
      },
      /** vista = versão que a tela exibia quando o usuário começou a editar (detecta conflito). */
      async _gravar(tabela, dados, { vista } = {}) {
        const chave = chaveDe(tabela, dados);
        const anterior = db[tabela].find((r) => chaveDe(tabela, r) === chave) || null;
        const esperada = vista ?? anterior?.versao ?? 0;
        const linha = { ...anterior, ...dados, versao: esperada + 1 };
        try {
          await store2.salvar(tabela, linha, esperada);
        } catch (e) {
          if (e instanceof ErroConflito) await repo2.carregar();
          throw e;
        }
        if (anterior) Object.assign(anterior, linha);
        else db[tabela].push(linha);
        return linha;
      },
      async gravar(tabela, dados, opcoes2) {
        const chave = chaveDe(tabela, dados);
        const antes = db[tabela].find((r) => chaveDe(tabela, r) === chave);
        const copia = antes ? { ...antes } : null;
        const linha = await repo2._gravar(tabela, dados, opcoes2);
        await repo2.auditar([{ acao: copia ? "alterar" : "incluir", registro: `${tabela}:${chave}`, antes: copia, depois: linha }]);
        aoSalvar();
        return linha;
      },
      // ---- cadastros ----
      async salvarTecnico(t, vista) {
        repo2.exigirAdmin();
        const nome = (t.nome || "").trim();
        if (nome.length < 2) throw new ErroRegra("Informe o nome do técnico (mínimo 2 letras).");
        if (!CARGOS.includes(t.cargo)) throw new ErroRegra("Escolha o cargo: Pleno ou Sênior.");
        if (db.Tecnicos.some((x) => x.id !== t.id && x.nome.toLowerCase() === nome.toLowerCase())) throw new ErroRegra("Já existe um técnico com esse nome.");
        return repo2.gravar("Tecnicos", { id: t.id || novoId("tec"), nome, cargo: t.cargo, observacoes: (t.observacoes || "").trim(), ativo: t.ativo || "sim", ...t.id ? {} : { data_cadastro: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) } }, { vista });
      },
      async salvarAvaliador(a, vista) {
        repo2.exigirAdmin();
        const nome = (a.nome || "").trim(), peso = Number(String(a.peso_percentual).replace(",", "."));
        if (nome.length < 2) throw new ErroRegra("Informe o nome do avaliador.");
        if (String(a.peso_percentual).trim() === "" || !Number.isFinite(peso) || peso < 0 || peso > 100) throw new ErroRegra("O peso deve ser um número de 0 a 100.");
        const mail = (a.email || "").trim().toLowerCase();
        if (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new ErroRegra("E-mail inválido.");
        if (db.Avaliadores.some((x) => x.id !== a.id && (x.nome.toLowerCase() === nome.toLowerCase() || mail && x.email.toLowerCase() === mail))) throw new ErroRegra("Já existe avaliador com esse nome ou e-mail.");
        return repo2.gravar("Avaliadores", { id: a.id || novoId("ava"), nome, email: mail, peso_percentual: peso, ativo: a.ativo || "sim" }, { vista });
      },
      async salvarUsuario(u, vista) {
        repo2.exigirAdmin();
        const mail = (u.email || "").trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new ErroRegra("E-mail inválido.");
        if (!PERFIS_ACESSO.includes(u.perfil_acesso)) throw new ErroRegra("Escolha o perfil de acesso.");
        const restam = db.Usuarios.filter((x) => x.email !== mail && x.ativo === "sim" && x.perfil_acesso === "Administrador").length;
        if (!restam && (u.perfil_acesso !== "Administrador" || u.ativo === "não")) throw new ErroRegra("É preciso manter ao menos um Administrador ativo.");
        return repo2.gravar("Usuarios", { email: mail, perfil_acesso: u.perfil_acesso, ativo: u.ativo || "sim" }, { vista });
      },
      /** Primeiro acesso a um arquivo sem nenhum usuário: quem entrou vira Administrador. */
      async assumirAdministrador() {
        await repo2.carregar();
        if (db.Usuarios.length) throw new ErroRegra("Já existe um administrador.");
        await repo2.gravar("Usuarios", { email: email(), perfil_acesso: "Administrador", ativo: "sim" });
      },
      async salvarPerfil(cargo, eixo, valor, vista) {
        repo2.exigirAdmin();
        const { valor: v, erro } = lerNota(valor);
        if (erro || v === null) throw new ErroRegra(`Perfil ${cargo}, eixo ${eixo}: informe um valor de 1 a 5.`);
        return repo2.gravar("PerfisRequeridos", { cargo, eixo, nota_minima: v }, { vista });
      },
      async salvarParametro(chave, valor, vista) {
        repo2.exigirAdmin();
        const v = Number(String(valor).replace(",", "."));
        if (chave === "trimestre_atual") {
          if (!trimestreValido(valor)) throw new ErroRegra("Trimestre deve estar no formato 2027-T1.");
          return repo2.gravar("Parametros", { chave, valor }, { vista });
        }
        if (String(valor).trim() === "" || !Number.isFinite(v)) throw new ErroRegra("Informe um número.");
        if (chave === "minimo_aptos" ? !(Number.isInteger(v) && v >= 0) : !(v >= 1 && v <= 5)) throw new ErroRegra(chave === "minimo_aptos" ? "Mínimo de aptos deve ser um inteiro, 0 ou mais." : "O valor deve estar entre 1 e 5.");
        return repo2.gravar("Parametros", { chave, valor: String(v) }, { vista });
      },
      // ---- avaliação ----
      /** itens: [{eixo, avaliador_id, nota (texto), evidencia, vista}] — só os alterados. Valida tudo antes de gravar. */
      async salvarNotas(tri2, tecId, itens) {
        if (!trimestreValido(tri2)) throw new ErroRegra("Trimestre inválido.");
        const validos = itens.map((it) => {
          const eixo = EIXOS[it.eixo - 1].curto;
          if (!repo2.podeLancar(it.avaliador_id)) throw new ErroRegra("Você só pode lançar as próprias notas.");
          const { valor, erro } = lerNota(it.nota);
          const evidencia = (it.evidencia || "").trim();
          if (erro) throw new ErroRegra(`${eixo}: ${erro}`);
          if (exigeEvidencia(valor) && !evidencia) throw new ErroRegra(`${eixo}: nota ${valor} exige evidência (fato + impacto + resultado).`);
          return { ...it, nota: valor, evidencia };
        });
        Object.assign(db, await store2.carregar(["Parametros", "Historico", "Avaliacoes"]));
        if (repo2.param("fechamento")) throw new ErroRegra("Há um fechamento de trimestre em andamento. Tente novamente depois.");
        if (repo2.fechado(tri2)) throw new ErroRegra(`O trimestre ${tri2} já foi fechado.`);
        const auditoria = [];
        try {
          for (const it of validos) {
            const id = idAvaliacao(tri2, tecId, it.eixo, it.avaliador_id);
            const antes = db.Avaliacoes.find((a) => a.id === id);
            const copia = antes ? { ...antes } : null;
            const linha = await repo2._gravar("Avaliacoes", { id, trimestre: tri2, tecnico_id: tecId, eixo: it.eixo, avaliador_id: it.avaliador_id, nota: it.nota, evidencia: it.evidencia, data: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), lancado_por: usuario.email }, { vista: it.vista });
            auditoria.push({ acao: copia ? "alterar nota" : "lançar nota", registro: `Avaliacoes:${id}`, antes: copia, depois: linha });
          }
        } finally {
          if (auditoria.length) await repo2.auditar(auditoria);
        }
        aoSalvar();
      },
      async salvarDesenvolvimento(d, vista) {
        repo2.exigirAdmin();
        if (d.status && !STATUS_DEV.includes(d.status)) throw new ErroRegra("Status inválido.");
        if (d.prazo && !/^\d{4}-\d{2}-\d{2}$/.test(d.prazo)) throw new ErroRegra("Prazo inválido.");
        return repo2.gravar("Desenvolvimento", d, { vista });
      },
      // ---- fechamento ----
      previaFechamento() {
        const tri2 = repo2.param("fechamento")?.trimestre || repo2.param("trimestre_atual");
        const equipe = repo2.tecnicosAtivos().map((tec) => ({ tec, ...resumo(notasFinais(db.Avaliacoes, db.Avaliadores, tri2, tec.id), repo2.param("linha_quadrante")) }));
        return { tri: tri2, comNotas: equipe.filter((e) => e.avaliados), semNotas: equipe.filter((e) => !e.avaliados), parciais: equipe.filter((e) => e.parcial), retomada: repo2.param("fechamento") };
      },
      /** Copia notas finais para o Histórico e limpa as notas do trimestre. Retomável se interrompido. */
      async fecharTrimestre() {
        await repo2.carregar();
        repo2.exigirAdmin();
        const { tri: tri2, comNotas, retomada } = repo2.previaFechamento();
        if (!retomada && !comNotas.length) throw new ErroRegra(`Não há notas lançadas em ${tri2}.`);
        const trava = async (fase2) => repo2._gravar("Parametros", { chave: "fechamento", valor: fase2 ? JSON.stringify({ trimestre: tri2, fase: fase2 }) : "" });
        const nomeBackup = await store2.backup(`fechamento-${tri2}`);
        let fase = retomada?.fase || "historico";
        if (fase === "historico") {
          await trava("historico");
          Object.assign(db, await store2.carregar(["Avaliacoes", "Historico", "Desenvolvimento"]));
          for (const e of repo2.previaFechamento().comNotas) {
            await repo2._gravar("Historico", {
              trimestre: tri2,
              tecnico_id: e.tec.id,
              tecnico_nome: e.tec.nome,
              cargo: e.tec.cargo,
              ...Object.fromEntries(e.notas.map((n, i) => [`nota_${i + 1}`, n])),
              media: e.media,
              x: e.x,
              y: e.y,
              classificacao: e.classificacao
            });
            const gap = maiorGap(e.notas, repo2.perfilDo(e.tec.cargo));
            await repo2._gravar("Desenvolvimento", { tecnico_id: e.tec.id, trimestre: tri2, maior_gap: gap.texto });
          }
          fase = "limpeza";
          await trava("limpeza");
        }
        Object.assign(db, await store2.carregar(["Avaliacoes"]));
        const apagar = db.Avaliacoes.filter((a) => a.trimestre === tri2).map((a) => a.id);
        await store2.remover("Avaliacoes", apagar);
        const proximo = somarTrimestre(tri2, 1);
        await repo2._gravar("Parametros", { chave: "trimestre_atual", valor: proximo });
        await trava("");
        await repo2.auditar([{ acao: "fechar trimestre", registro: tri2, depois: { tecnicos: comNotas.length, notas_apagadas: apagar.length, backup: nomeBackup, proximo } }]);
        await repo2.carregar();
        aoSalvar();
        return { tri: tri2, proximo, backup: nomeBackup };
      },
      /** Importação: aplica linhas (insere/atualiza por chave) depois de um backup. */
      async importar(tabelas) {
        repo2.exigirAdmin();
        const nomeBackup = await store2.backup("importacao");
        await repo2.carregar();
        const resumoImp = {};
        for (const [tabela, linhas] of Object.entries(tabelas)) {
          if (!SCHEMA[tabela] || tabela === "Auditoria") continue;
          const novas = [];
          for (const l of linhas) {
            const atual = db[tabela].find((r) => chaveDe(tabela, r) === chaveDe(tabela, l));
            const versionada = SCHEMA[tabela].cols.includes("versao");
            if (!atual) {
              novas.push(versionada ? { ...l, versao: 1 } : l);
              continue;
            }
            if (SCHEMA[tabela].cols.every((c) => c === "versao" || !(c in l) || String(l[c] ?? "") === String(atual[c] ?? ""))) continue;
            if (versionada) await repo2._gravar(tabela, l);
            resumoImp[tabela] = (resumoImp[tabela] || 0) + 1;
          }
          if (novas.length) {
            await store2.inserir(tabela, novas);
            db[tabela].push(...novas);
            resumoImp[tabela] = (resumoImp[tabela] || 0) + novas.length;
          }
        }
        await repo2.auditar([{ acao: "importar Excel", registro: "várias tabelas", depois: { ...resumoImp, backup: nomeBackup } }]);
        await repo2.carregar();
        aoSalvar();
        return { resumo: resumoImp, backup: nomeBackup };
      }
    };
    return repo2;
  }

  // js/criterios.js
  var DESCRICOES = [
    [
      "Não conhece comandos elétricos; não lê diagrama e não reconhece risco/impacto da intervenção.",
      "Conhece contator, relé e botoeira; monta partida simples com supervisão, diagrama na mão e conferência do serviço.",
      "Monta e corrige partidas direta, estrela-triângulo e reversão; lê diagrama, mede com autonomia e entrega o equipamento testado, sem retrabalho.",
      "Resolve falha intermitente em painel, dimensiona proteção/cabo, orienta colegas e propõe correção definitiva em vez de apenas restabelecer.",
      "Referência em elétrica da planta: define padrão de painel, revisa projeto, treina a equipe e eleva a confiabilidade do processo."
    ],
    [
      "Não conhece PLC, IHM, redes nem robô; não sabe preservar programa/backup nem escalar com informação útil.",
      "Navega na IHM e no teach pendant, reconhece alarme, registra código/horário e chama ajuda sem agravar a falha.",
      "Monitora PLC online, força sinal com critério e registro, recupera robô de alarme comum, troca schedule e usa a tecnologia para reduzir tempo de parada.",
      "Altera lógica/tela de IHM, diagnostica rede PROFINET/Ethernet-IP, faz backup/restore e masterização; testa, documenta e compartilha a solução.",
      "Referência em automação: identifica oportunidade, projeta melhoria/inovação, define padrão de programa/backup e forma os demais."
    ],
    [
      "Troca peça por tentativa, sem método, sem medir impacto e sem comunicar previsão à produção.",
      "Segue roteiro conhecido, mede o óbvio antes de trocar componente e informa o que já foi verificado.",
      "Usa diagrama, histórico e medição para isolar causa em falha conhecida; prioriza a linha/cliente interno e age rápido sem pular segurança.",
      "Ataca falha nova/intermitente com hipótese e teste; separa causa elétrica, mecânica e de processo com dados e confirma a causa raiz.",
      "Referência em análise: conduz RCA de parada crítica, cria roteiro/padrão e elimina recorrência com resultado mensurável."
    ],
    [
      "Desconhece NR-10/LOTO ou descumpre procedimento. ELIMINATÓRIO: não cobre turno sozinho.",
      "Conhece as regras, mas precisa ser lembrado de bloquear, testar ausência de tensão, usar EPI e reportar risco.",
      "Executa LOTO completo sozinho: bloqueia, etiqueta, testa ausência de tensão e usa EPI sem exceção, mesmo sob pressão da produção.",
      "Fiscaliza bloqueio dos outros, identifica energia residual/pneumática, para serviço inseguro e acolhe alerta de colega sem retaliação.",
      "Referência em segurança: audita procedimento, treina equipe, fortalece relato de quase-acidente e propõe melhoria de bloqueio."
    ],
    [
      "Não abre nem fecha OS; não registra causa, ação, peça ou pendência para o próximo turno.",
      "Fecha OS com ajuda; registro incompleto, sem causa/peça/tempo e sem deixar claro o que falta.",
      "Abre e fecha OS no CMMS com causa, ação, tempo e peça; deixa histórico utilizável e trata o próximo turno/produção como cliente.",
      "Registro vira referência: anexa foto/medição, aponta recorrência, sugere preventivo e acompanha pendência até fechar.",
      "Define padrão de registro da área, usa dados do CMMS para priorizar melhoria e cuida do ativo como se fosse dono."
    ],
    [
      "Conflita, some na parada, retém informação ou não passa o turno; desestimula colegas a falar.",
      "Trabalha bem quando cobrado; passagem de turno e comunicação ainda falham, principalmente sob pressão.",
      "Passa turno completo, pede e oferece ajuda, comunica parada/risco com clareza e trata produção e colegas com respeito.",
      "Acalma situação de pressão, coordena colegas, escuta antes de concluir, reconhece contribuição e é procurado pela produção.",
      "Referência de comportamento: mentora colegas, cria ambiente seguro para reportar erro/risco e representa a manutenção na área."
    ],
    [
      "Não decide nada sozinho; espera ordem até no rotineiro e não assume consequência da escolha.",
      "Decide o rotineiro conhecido, mas trava, demora a escalar ou decide sem considerar segurança, custo e impacto.",
      "Decide sozinho no corretivo conhecido, age com rapidez e critério, sabe escalar e registra a decisão.",
      "Decide em parada crítica com informação incompleta, prioriza segurança e cliente, mobiliza recursos e sustenta a escolha com fatos.",
      "Referência de decisão: chefia confia turno/emergência a ele; antecipa risco, forma os demais e entrega resultado sustentável."
    ]
  ];
  var PRINCIPIOS = [
    {
      "principio": "1. Colocar o cliente em primeiro lugar",
      "onde": "Diagnóstico; Documentação; Comportamento",
      "evidencia": "Entende impacto na produção/cliente, comunica previsão, prioriza retorno seguro e confirma entrega.",
      "alerta": "Resolve “sua parte” e abandona a linha sem retorno, teste ou passagem."
    },
    {
      "principio": "2. Valorizar nossas pessoas",
      "onde": "Segurança; Comportamento",
      "evidencia": "Ajuda, ensina, reconhece, respeita limite do colega e não expõe ninguém a risco.",
      "alerta": "Ironiza dúvida, retém conhecimento ou pressiona colega a pular procedimento."
    },
    {
      "principio": "3. Fazer a coisa certa",
      "onde": "Elétrica; Segurança; Autonomia",
      "evidencia": "Cumpre LOTO/NR-10, não faz gambiarra, registra a verdade e para quando há risco.",
      "alerta": "Força sinal sem registro, burla intertravamento ou esconde erro."
    },
    {
      "principio": "4. Atuar como fundador",
      "onde": "Documentação; Autonomia",
      "evidencia": "Cuida do ativo, antecipa problema, acompanha pendência e pensa em custo/confiabilidade.",
      "alerta": "Só executa ordem, deixa pendência sem dono e não se importa com recorrência."
    },
    {
      "principio": "5. Promover mentalidade de crescimento",
      "onde": "Automação; Comportamento; Autonomia",
      "evidencia": "Busca aprender, aceita feedback, compartilha aprendizado e tenta melhoria com teste controlado.",
      "alerta": "Rejeita tecnologia/feedback ou repete o mesmo erro sem aprender."
    },
    {
      "principio": "6. Estimular segurança psicológica",
      "onde": "Segurança; Comportamento",
      "evidencia": "Escuta alerta, agradece reporte, admite erro e convida colega a falar antes do acidente.",
      "alerta": "Culpa quem reporta, ridiculariza dúvida ou pune quem para serviço inseguro."
    },
    {
      "principio": "7. Trabalhar com excelência",
      "onde": "Elétrica; Automação; Diagnóstico; Documentação",
      "evidencia": "Serviço testado, acabado, padronizado, sem retrabalho e com registro completo.",
      "alerta": "Entrega provisório como definitivo, sem teste, limpeza, identificação ou registro."
    },
    {
      "principio": "8. Alavancar tecnologia e inovação",
      "onde": "Automação",
      "evidencia": "Usa PLC/IHM/rede/robô/dados para diagnosticar, prevenir falha e reduzir parada.",
      "alerta": "Ignora alarme/dado disponível ou altera programa sem backup, teste e registro."
    },
    {
      "principio": "9. Agir rapidamente",
      "onde": "Diagnóstico; Autonomia",
      "evidencia": "Responde pronto, prioriza, escala cedo e decide com critério, sem sacrificar segurança.",
      "alerta": "Demora a atender/escalar ou corre e pula bloqueio, medição e comunicação."
    },
    {
      "principio": "10. Entregar resultados",
      "onde": "Todos os eixos",
      "evidencia": "Fecha o ciclo: causa tratada, equipamento testado, produção informada, OS completa e recorrência acompanhada.",
      "alerta": "Troca peça e vai embora sem testar, confirmar causa ou fechar registro."
    }
  ];

  // js/seed.js
  function dadosIniciais(hoje = /* @__PURE__ */ new Date()) {
    const d = tabelasVazias(), data = hoje.toISOString().slice(0, 10);
    for (let i = 1; i <= 11; i++) {
      const nn = String(i).padStart(2, "0");
      d.Tecnicos.push({ id: `tec-${nn}`, nome: `Técnico ${nn}`, cargo: "", observacoes: "", ativo: "sim", data_cadastro: data, versao: 1 });
    }
    d.Avaliadores.push({ id: "ava-anderson", nome: "Anderson", email: "", peso_percentual: 60, ativo: "sim", versao: 1 });
    EIXOS.forEach((e, i) => DESCRICOES[i].forEach((descricao, n) => d.Criterios.push({ eixo: e.n, nome_eixo: e.nome, nivel: n + 1, descricao, principios_kof: PRINCIPIOS_POR_EIXO[i].join(" • ") })));
    d.PrincipiosKOF = PRINCIPIOS.map((p) => ({ principio: p.principio, onde_avaliado: p.onde, evidencia_positiva: p.evidencia, sinal_alerta: p.alerta }));
    for (const cargo of CARGOS) PERFIS_INICIAIS[cargo].forEach((nota_minima, i) => d.PerfisRequeridos.push({ cargo, eixo: i + 1, nota_minima, versao: 1 }));
    for (const [chave, valor] of Object.entries(PARAMETROS_PADRAO)) d.Parametros.push({ chave, valor: String(valor), versao: 1 });
    d.Parametros.push({ chave: "trimestre_atual", valor: trimestreDe(hoje), versao: 1 });
    d.Parametros.push({ chave: "fechamento", valor: "", versao: 1 });
    return d;
  }

  // js/store-local.js
  var CHAVE = "mapa-skills-demo";
  var BACKUPS = "mapa-skills-demo-backups";
  function criarStoreLocal(storage = localStorage) {
    const ler = () => {
      const salvo2 = storage.getItem(CHAVE);
      if (salvo2) return { ...tabelasVazias(), ...JSON.parse(salvo2) };
      const novo = dadosIniciais();
      storage.setItem(CHAVE, JSON.stringify(novo));
      return novo;
    };
    const gravar = (d) => storage.setItem(CHAVE, JSON.stringify(d));
    return {
      demo: true,
      async carregar(tabelas) {
        const d = ler();
        return Object.fromEntries(tabelas.map((t) => [t, d[t]]));
      },
      /** Insere ou atualiza pela chave. esperada = versão lida antes (0 = registro novo). */
      async salvar(tabela, linha, esperada) {
        const d = ler(), k = chaveDe(tabela, linha), i = d[tabela].findIndex((r) => chaveDe(tabela, r) === k);
        const atual = i >= 0 ? d[tabela][i] : null;
        if (esperada !== null && (atual?.versao ?? 0) !== esperada) throw new ErroConflito(atual);
        if (i >= 0) d[tabela][i] = linha;
        else d[tabela].push(linha);
        gravar(d);
      },
      async inserir(tabela, linhas) {
        const d = ler();
        d[tabela].push(...linhas);
        gravar(d);
      },
      async remover(tabela, chaves) {
        const d = ler(), s = new Set(chaves);
        d[tabela] = d[tabela].filter((r) => !s.has(chaveDe(tabela, r)));
        gravar(d);
      },
      async backup(rotulo) {
        const lista = JSON.parse(storage.getItem(BACKUPS) || "[]");
        const nome = `backup-${(/* @__PURE__ */ new Date()).toISOString().replace(/[:.]/g, "-")}-${rotulo}`;
        lista.push({ nome, dados: ler() });
        storage.setItem(BACKUPS, JSON.stringify(lista.slice(-5)));
        return nome;
      },
      reiniciar() {
        storage.removeItem(CHAVE);
        storage.removeItem(BACKUPS);
      }
    };
  }

  // js/ui/util.js
  var Html = class {
    constructor(s) {
      this.s = s;
    }
    toString() {
      return this.s;
    }
  };
  var esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  var interpola = (v) => v instanceof Html ? v.s : Array.isArray(v) ? v.map(interpola).join("") : v === null || v === void 0 || v === false ? "" : esc(v);
  var html = (partes, ...valores) => new Html(partes.reduce((a, p, i) => a + p + (i < valores.length ? interpola(valores[i]) : ""), ""));
  var $ = (s, el = document) => el.querySelector(s);
  var $$ = (s, el = document) => [...el.querySelectorAll(s)];
  var render = (el, conteudo) => {
    el.innerHTML = conteudo.toString();
  };
  var opcoes = (lista, atual) => lista.map((o) => {
    const [v, t] = Array.isArray(o) ? o : [o, o];
    return html`<option value="${v}" ${String(v) === String(atual) ? "selected" : ""}>${t}</option>`;
  });
  var classeNota = (n) => vazio(n) ? "sem" : `n${Math.min(5, Math.max(1, Math.floor(n + 1e-9)))}`;
  function toast(msg, tipo = "ok") {
    const el = document.createElement("div");
    el.className = `toast ${tipo}`;
    el.textContent = msg;
    el.setAttribute("role", tipo === "erro" ? "alert" : "status");
    $("#toasts").append(el);
    setTimeout(() => el.remove(), tipo === "erro" ? 9e3 : 4e3);
  }

  // app/graficos.js
  var pt = (i, v, c, r) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / 7;
    return [c[0] + Math.cos(a) * r * (v / 5), c[1] + Math.sin(a) * r * (v / 5)];
  };
  var poli = (vals, c, r) => vals.map((v, i) => pt(i, vazio(v) ? 0 : v, c, r).map((n) => n.toFixed(1)).join(",")).join(" ");
  function radar(notas, perfil) {
    const c = [180, 130], r = 76;
    return html`<svg class="grafico" viewBox="0 0 360 260" role="img" aria-label="Radar: nota final e perfil do cargo">
    ${[1, 2, 3, 4, 5].map((n) => html`<polygon class="grade" points="${poli(Array(7).fill(n), c, r)}"/>`)}
    ${EIXOS.map((e, i) => {
      const [x, y] = pt(i, 5, c, r), [tx, ty] = pt(i, 5.9, c, r);
      return html`<line class="grade" x1="${c[0]}" y1="${c[1]}" x2="${x}" y2="${y}"/><text x="${tx}" y="${ty + 4}" text-anchor="${Math.abs(tx - c[0]) < 12 ? "middle" : tx > c[0] ? "start" : "end"}">${e.curto}</text>`;
    })}
    <polygon class="area" points="${poli(notas, c, r)}"/>
    ${perfil ? html`<polygon class="alvo" points="${poli(perfil, c, r)}"/>` : ""}
    ${notas.map((v, i) => {
      if (vazio(v)) return "";
      const [x, y] = pt(i, v, c, r);
      return html`<circle class="ponto" cx="${x}" cy="${y}" r="3.5"/>`;
    })}
  </svg>`;
  }
  var iniciais = (nome) => {
    const num = nome.match(/\d+$/);
    if (num) return num[0];
    const p = nome.trim().split(/\s+/);
    return (p[0][0] + (p.length > 1 ? p.at(-1)[0] : p[0][1] || "")).toUpperCase();
  };
  function quadrante(itens, linha) {
    const X = (v) => 34 + (v - 1) / 4 * 312, Y = (v) => 292 - (v - 1) / 4 * 280;
    const usados = {};
    return html`<svg class="grafico" viewBox="0 0 360 325" role="img" aria-label="Quadrante da equipe">
    <rect class="fundo" x="34" y="12" width="312" height="280" rx="8"/>
    <rect class="zona" x="${X(4)}" y="${Y(5)}" width="${X(5) - X(4)}" height="${Y(4) - Y(5)}"/>
    ${[1, 2, 3, 4, 5].map((n) => html`<text x="${X(n)}" y="308" text-anchor="middle">${n}</text><text x="24" y="${Y(n) + 4}" text-anchor="end">${n}</text>`)}
    <line class="ref" x1="${X(linha)}" y1="12" x2="${X(linha)}" y2="292"/><line class="ref" x1="34" y1="${Y(linha)}" x2="346" y2="${Y(linha)}"/>
    <text class="rotulo" x="342" y="26" text-anchor="end">Referência</text><text class="rotulo" x="342" y="286" text-anchor="end">Especialista</text><text class="rotulo" x="40" y="286">Em desenvolvimento</text>
    <text x="190" y="323" text-anchor="middle">Técnica (X)</text><text transform="translate(9 152) rotate(-90)" text-anchor="middle">Autonomia (Y)</text>
    ${itens.filter((e) => e.x !== null && e.y !== null).map((e) => {
      const k = `${e.x.toFixed(1)}|${e.y.toFixed(1)}`, n = (usados[k] = (usados[k] || 0) + 1) - 1;
      const cx = X(e.x) + n % 4 * 17, cy = Y(e.y) + Math.floor(n / 4) * 17;
      return html`<a href="#tec/${e.tec.id}"><circle class="${e.risco ? "bolha risco" : "bolha"}" cx="${cx}" cy="${cy}" r="11"><title>${e.tec.nome}: X ${formatar(e.x)}, Y ${formatar(e.y)}</title></circle><text class="sigla" x="${cx}" y="${cy + 3.5}" text-anchor="middle">${iniciais(e.tec.nome)}</text></a>`;
    })}
  </svg>`;
  }

  // js/xlsx-io.js
  var CAPACIDADE = { tecnicos: 25, avaliadores: 5, historico: 100 };
  var NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  var colNum = (l) => [...l].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  var colLetra = (n) => (n > 26 ? colLetra(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + (n - 1) % 26);
  var carimbo = () => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  var salvador = null;
  var definirBaixar = (fn) => {
    salvador = fn;
  };
  function montar(repo2, tri2) {
    const db = repo2.db, ordem = (a, b) => a.nome.localeCompare(b.nome, "pt-BR", { numeric: true });
    const equipe = repo2.fechado(tri2) ? repo2.equipe(tri2).map((e) => e.tec).sort(ordem) : repo2.tecnicosAtivos();
    const notas = db.Avaliacoes.filter((a) => a.trimestre === tri2);
    const avaliadores = db.Avaliadores.filter((a) => a.ativo === "sim" || notas.some((n) => n.avaliador_id === a.id));
    const historico = [...db.Historico].sort((a, b) => a.trimestre.localeCompare(b.trimestre) || a.tecnico_nome.localeCompare(b.tecnico_nome, "pt-BR", { numeric: true }));
    const nota = (tec, eixo, ava) => notas.find((n) => n.tecnico_id === tec && n.eixo === eixo && n.avaliador_id === ava);
    const evidencia = (tec, eixo) => avaliadores.map((a) => {
      const n = nota(tec, eixo, a.id);
      return n?.evidencia ? `${a.nome}: ${n.evidencia}` : "";
    }).filter(Boolean).join("\n");
    const dev = (tec) => db.Desenvolvimento.find((d) => d.tecnico_id === tec && d.trimestre === tri2) || {};
    return { equipe, avaliadores, historico, nota, evidencia, dev };
  }
  function escreverCelula(doc, ref, valor) {
    const [, letras, linha] = ref.match(/^([A-Z]+)(\d+)$/);
    const dados = doc.getElementsByTagNameNS(NS, "sheetData")[0];
    const linhas = [...dados.getElementsByTagNameNS(NS, "row")];
    let row = linhas.find((r) => r.getAttribute("r") === linha);
    if (!row) {
      row = doc.createElementNS(NS, "row");
      row.setAttribute("r", linha);
      dados.insertBefore(row, linhas.find((r) => Number(r.getAttribute("r")) > Number(linha)) || null);
    }
    const celulas = [...row.getElementsByTagNameNS(NS, "c")];
    let c = celulas.find((x) => x.getAttribute("r") === ref);
    if (!c) {
      c = doc.createElementNS(NS, "c");
      c.setAttribute("r", ref);
      row.insertBefore(c, celulas.find((x) => colNum(x.getAttribute("r").replace(/\d/g, "")) > colNum(letras)) || null);
    }
    while (c.firstChild) c.firstChild.remove();
    c.removeAttribute("t");
    if (valor === null || valor === void 0 || valor === "") return;
    if (typeof valor === "number") {
      const v = doc.createElementNS(NS, "v");
      v.textContent = String(valor);
      c.append(v);
      return;
    }
    c.setAttribute("t", "inlineStr");
    const is = doc.createElementNS(NS, "is"), t = doc.createElementNS(NS, "t");
    t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve");
    t.textContent = String(valor).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
    is.append(t);
    c.append(is);
  }
  async function preencherModelo(modelo, abas) {
    const zip = await window.JSZip.loadAsync(modelo), parser = new DOMParser(), ser = new XMLSerializer();
    const xml = async (p) => parser.parseFromString(await zip.file(p).async("string"), "application/xml");
    const wb = await xml("xl/workbook.xml"), rels = await xml("xl/_rels/workbook.xml.rels");
    const destino = new Map([...rels.getElementsByTagName("Relationship")].map((r) => [r.getAttribute("Id"), r.getAttribute("Target")]));
    for (const s of wb.getElementsByTagNameNS(NS, "sheet")) {
      const celulas = abas[s.getAttribute("name")];
      if (!celulas) continue;
      const alvo = destino.get(s.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id"));
      const caminho = alvo.startsWith("/") ? alvo.slice(1) : `xl/${alvo}`;
      const doc = await xml(caminho);
      for (const [ref, v] of celulas) escreverCelula(doc, ref, v);
      zip.file(caminho, ser.serializeToString(doc));
    }
    let calc = wb.getElementsByTagNameNS(NS, "calcPr")[0];
    if (!calc) {
      calc = wb.createElementNS(NS, "calcPr");
      wb.documentElement.append(calc);
    }
    calc.setAttribute("fullCalcOnLoad", "1");
    zip.file("xl/workbook.xml", ser.serializeToString(wb));
    return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
  }
  function celulasDoModelo(repo2, tri2, m) {
    const p = repo2.parametros, cad = [], aval = [], dev = [], hist = [];
    for (let i = 0; i < CAPACIDADE.tecnicos; i++) {
      const t = m.equipe[i], r = 4 + i;
      cad.push([`A${r}`, t?.nome], [`B${r}`, t?.cargo], [`C${r}`, t?.observacoes]);
      const d = t ? m.dev(t.id) : {};
      dev.push([`E${r}`, d.meta], [`F${r}`, d.acao], [`G${r}`, d.responsavel], [`H${r}`, d.prazo?.split("-").reverse().join("/")], [`I${r}`, d.status]);
      EIXOS.forEach((e, k) => {
        const linha = 4 + i * 7 + k;
        for (let a = 0; a < CAPACIDADE.avaliadores; a++) {
          const n = t && m.avaliadores[a] ? m.nota(t.id, e.n, m.avaliadores[a].id) : null;
          aval.push([`${colLetra(4 + a)}${linha}`, n?.nota]);
        }
        aval.push([`J${linha}`, t ? m.evidencia(t.id, e.n) : ""]);
      });
    }
    for (let a = 0; a < CAPACIDADE.avaliadores; a++) {
      cad.push([`E${5 + a}`, m.avaliadores[a]?.nome], [`F${5 + a}`, m.avaliadores[a]?.peso_percentual]);
    }
    EIXOS.forEach((e, i) => cad.push([`F${14 + i}`, repo2.perfilDo("Pleno")[i]], [`G${14 + i}`, repo2.perfilDo("Sênior")[i]]));
    [p.nivel_apto, p.minimo_aptos, p.seguranca_minima, p.autonomia_minima, p.linha_quadrante].forEach((v, i) => cad.push([`F${23 + i}`, v]));
    for (let i = 0; i < CAPACIDADE.historico; i++) {
      const h = m.historico[i], r = 5 + i;
      hist.push([`A${r}`, h?.trimestre], [`B${r}`, h?.tecnico_nome], [`C${r}`, h?.cargo], [`O${r}`, h?.observacoes]);
      EIXOS.forEach((e, k) => hist.push([`${colLetra(4 + k)}${r}`, h?.[`nota_${e.n}`]]));
    }
    return { Cadastro: cad, "Avaliação": aval, Desenvolvimento: dev, "Histórico": hist, "Resultado individual": [["B3", m.equipe[0]?.nome]] };
  }
  async function gerarExpandida(repo2, tri2, m) {
    const wb = new window.ExcelJS.Workbook(), p = repo2.parametros;
    const aba = (nome, linhas2, larguras = []) => {
      const ws = wb.addWorksheet(nome);
      linhas2.forEach((l) => ws.addRow(l.map((v) => v === void 0 || v === "" ? null : v)));
      larguras.forEach((w, i) => {
        ws.getColumn(i + 1).width = w;
      });
      return ws;
    };
    const nomes = EIXOS.map((e) => e.nome), curtos = EIXOS.map((e) => e.curto);
    const linhas = repo2.equipe(tri2);
    aba("Instruções", [["Mapa de Skills — Manutenção Elétrica"], [`Exportação em ${carimbo()} • trimestre ${tri2}. Acima da capacidade do modelo: somente valores, sem fórmulas nem gráficos.`]], [110]);
    const cad = [["Cadastro e configuração"], [], ["Técnico", "Cargo", "Observações"]];
    m.equipe.forEach((t) => cad.push([t.nome, t.cargo, t.observacoes]));
    const por = (r2, c, vals) => {
      while (cad.length < r2) cad.push([]);
      vals.forEach((v, i) => {
        cad[r2 - 1][c - 1 + i] = v;
      });
    };
    por(4, 5, ["Avaliador", "Peso (%)"]);
    m.avaliadores.forEach((a, i) => por(5 + i, 5, [a.nome, a.peso_percentual]));
    let r = 7 + m.avaliadores.length;
    por(r, 5, ["Eixo", "Pleno", "Sênior"]);
    nomes.forEach((n, i) => por(r + 1 + i, 5, [n, repo2.perfilDo("Pleno")[i], repo2.perfilDo("Sênior")[i]]));
    r += 10;
    [["Nível mínimo para ser “apto” numa skill", p.nivel_apto], ["Mínimo de aptos por skill (abaixo = alerta)", p.minimo_aptos], ["Segurança mínima p/ cobrir turno sozinho", p.seguranca_minima], ["Autonomia mínima p/ cobrir turno sozinho", p.autonomia_minima], ["Linha de referência do quadrante", p.linha_quadrante]].forEach(([k, v], i) => por(r + i, 5, [k, v]));
    aba("Cadastro", cad, [24, 12, 30, 4, 46, 10, 10]);
    aba("Critérios", [
      ["Critérios de avaliação"],
      [],
      ["Eixo", ...ESCALA.map((t, i) => `${i + 1} — ${t}`), "Princípios KOF"],
      ...EIXOS.map((e, i) => [e.nome, ...[1, 2, 3, 4, 5].map((n) => repo2.db.Criterios.find((c) => c.eixo === e.n && c.nivel === n)?.descricao), PRINCIPIOS_POR_EIXO[i].join(" • ")])
    ], [30, 30, 30, 30, 30, 30, 40]);
    aba("Avaliação", [
      ["Avaliação do trimestre — notas por avaliador"],
      [`Trimestre ${tri2}`],
      ["Técnico", "Cargo", "Eixo", ...m.avaliadores.map((a) => a.nome), "Nota final\n(ponderada)", "Evidência / exemplo do trimestre"],
      ...m.equipe.flatMap((t) => {
        const res = repo2.resultado(tri2, t);
        return EIXOS.map((e, i) => [t.nome, t.cargo, e.nome, ...m.avaliadores.map((a) => m.nota(t.id, e.n, a.id)?.nota), res.notas[i], m.evidencia(t.id, e.n)]);
      })
    ], [24, 10, 40]);
    aba("Resultado individual", [["Resultado individual"], [], ["Técnico", "Cargo", "Média", "X", "Y", "Classificação"], ...linhas.map((e) => [e.tec.nome, e.tec.cargo, e.media, e.x, e.y, e.classificacao])], [24, 12, 10, 10, 10, 24]);
    aba("Equipe", [
      ["Equipe — heatmap e quadrante"],
      [],
      ["Técnico", "Cargo", ...curtos, "Média", "X\nTécnica", "Y\nAuton./comp.", "Classificação", "Alerta de segurança"],
      ...linhas.map((e) => [e.tec.nome, e.tec.cargo, ...e.notas, e.media, e.x, e.y, e.classificacao, e.risco ? "RISCO — Segurança < 3" : "—"])
    ], [24, 12]);
    aba("Cobertura e Escala", [
      ["Cobertura e escala"],
      [],
      ["Eixo / skill", "Aptos", "Em nível ≥ 3", "Média da\nequipe", "Situação"],
      ...cobertura(linhas.map((e) => e.notas), p).map((c) => [c.eixo.nome, c.aptos, c.nivel3, c.media, c.situacao]),
      [],
      ["Quem pode cobrir um turno sozinho"],
      ["Técnico", "Segurança", "Autonomia", "Pode cobrir\nsozinho?", "Motivo"],
      ...linhas.map((e) => {
        const c = cobreSozinho(e.notas, p);
        return [e.tec.nome, e.notas[3], e.notas[6], c.status, c.motivo];
      })
    ], [40, 12, 14, 14, 44]);
    aba("Desenvolvimento", [
      ["Plano de desenvolvimento do trimestre"],
      [],
      ["Técnico", "Cargo", "Maior gap (eixo)", "Valor\ndo gap", "Meta do trimestre", "Ação", "Responsável", "Prazo", "Status"],
      ...linhas.map((e) => {
        const g = maiorGap(e.notas, repo2.perfilDo(e.tec.cargo)), d = m.dev(e.tec.id);
        return [e.tec.nome, e.tec.cargo, g.texto, g.valor, d.meta, d.acao, d.responsavel, d.prazo?.split("-").reverse().join("/"), d.status];
      })
    ], [24, 10, 36, 10, 30, 30, 18, 12, 16]);
    aba("Histórico", [
      ["Histórico trimestral"],
      [],
      [],
      ["Trimestre", "Técnico", "Cargo", ...curtos, "Média", "X\nTécnica", "Y\nAuton./comp.", "Classificação", "Observações"],
      ...m.historico.map((h) => [h.trimestre, h.tecnico_nome, h.cargo, ...EIXOS.map((e) => h[`nota_${e.n}`]), h.media, h.x, h.y, h.classificacao, h.observacoes])
    ], [12, 24, 10]);
    return new Uint8Array(await wb.xlsx.writeBuffer());
  }
  var lerModelo = async () => {
    const resposta = await fetch("dados/modelo-planilha.xlsx");
    if (!resposta.ok) throw new Error("Modelo da planilha não encontrado em dados/modelo-planilha.xlsx.");
    return resposta.arrayBuffer();
  };
  var definirModelo = (fn) => {
    lerModelo = fn;
  };
  async function exportarPlanilha(repo2, tri2) {
    const m = montar(repo2, tri2);
    const excede = m.equipe.length > CAPACIDADE.tecnicos || m.avaliadores.length > CAPACIDADE.avaliadores || m.historico.length > CAPACIDADE.historico;
    const nome = `mapa-skills-${tri2}-${carimbo()}.xlsx`;
    if (excede) return { nome, bytes: await gerarExpandida(repo2, tri2, m), aviso: "Acima da capacidade do modelo (25 técnicos, 5 avaliadores, 100 linhas de histórico): exportado com as mesmas abas e colunas, somente valores." };
    const modelo = await lerModelo();
    const semCargo = m.equipe.filter((t) => !t.cargo).length;
    return { nome, bytes: await preencherModelo(modelo, celulasDoModelo(repo2, tri2, m)), aviso: semCargo ? `${semCargo} técnico(s) sem cargo: as fórmulas da planilha os comparam com o perfil Pleno.` : "" };
  }
  async function exportarDados(db) {
    const wb = new window.ExcelJS.Workbook();
    for (const [nome, { cols }] of Object.entries(SCHEMA)) {
      const ws = wb.addWorksheet(nome);
      ws.addRow(cols);
      for (const l of db[nome] || []) ws.addRow(cols.map((c) => l[c] === "" || l[c] === void 0 ? null : l[c]));
    }
    return { nome: `mapa-skills-dados-${carimbo()}.xlsx`, bytes: new Uint8Array(await wb.xlsx.writeBuffer()) };
  }
  function texto(cell) {
    let v = cell.value;
    if (v && typeof v === "object" && !(v instanceof Date)) v = v.richText ? v.richText.map((t) => t.text).join("") : v.result ?? v.text ?? "";
    if (v instanceof Date) return v.toISOString().slice(0, 10);
    return v === null || v === void 0 ? "" : String(v).trim();
  }
  var slug = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  var dataIso = (s) => /^\d{2}\/\d{2}\/\d{4}$/.test(s) ? s.split("/").reverse().join("-") : /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "";
  async function semDesenhos(buffer) {
    const zip = await window.JSZip.loadAsync(buffer);
    for (const caminho of Object.keys(zip.files)) {
      if (/^xl\/(drawings|charts)\//.test(caminho)) zip.remove(caminho);
      else if (/^xl\/worksheets\/[^/]+\.xml$/.test(caminho)) zip.file(caminho, (await zip.file(caminho).async("string")).replace(/<(legacyD|d)rawing\b[^>]*\/>/g, ""));
      else if (/^xl\/worksheets\/_rels\//.test(caminho)) zip.file(caminho, (await zip.file(caminho).async("string")).replace(/<Relationship\b[^>]*(drawing|comments)[^>]*\/>/gi, ""));
    }
    return zip.generateAsync({ type: "arraybuffer" });
  }
  async function lerImportacao(buffer, repo2, tri2) {
    const wb = new window.ExcelJS.Workbook();
    try {
      await wb.xlsx.load(await semDesenhos(buffer));
    } catch {
      throw new Error("Não foi possível ler o arquivo. Envie um .xlsx válido.");
    }
    if (wb.getWorksheet("Tecnicos")) return lerDados(wb, repo2);
    if (wb.getWorksheet("Cadastro") && wb.getWorksheet("Avaliação")) return lerPlanilha(wb, repo2, tri2);
    throw new Error("Arquivo não reconhecido: esperava a planilha do Mapa de Skills ou uma exportação de dados.");
  }
  function lerDados(wb, repo2) {
    const tabelas = {};
    for (const [nome, { cols }] of Object.entries(SCHEMA)) {
      const ws = wb.getWorksheet(nome);
      if (!ws || ["Auditoria", "Usuarios"].includes(nome)) continue;
      const cab = cols.map((_, i) => texto(ws.getRow(1).getCell(i + 1)));
      if (cab.join() !== cols.join()) throw new Error(`Aba ${nome}: colunas diferentes do esperado (${cols.join(", ")}).`);
      tabelas[nome] = [];
      for (let r = 2; r <= ws.rowCount; r++) {
        const v = cols.map((_, i) => texto(ws.getRow(r).getCell(i + 1)));
        if (v.some(Boolean)) tabelas[nome].push(deValores(nome, v));
      }
    }
    for (const n of tabelas.Avaliacoes || []) if (lerNota(n.nota).erro) throw new Error(`Nota inválida no arquivo: ${n.nota} (${n.id}).`);
    if (tabelas.Parametros) tabelas.Parametros = tabelas.Parametros.filter((p) => p.chave !== "fechamento");
    if (tabelas.Avaliadores) tabelas.Avaliadores = tabelas.Avaliadores.map((a) => {
      const atual = repo2.db.Avaliadores.find((x) => x.id === a.id);
      return { ...a, email: atual?.email || (a.email.endsWith("@demo.local") ? "" : a.email) };
    });
    return { tabelas, avisos: [], descricao: `Exportação de dados: ${tabelas.Tecnicos?.length || 0} técnico(s), ${tabelas.Avaliacoes?.length || 0} nota(s), ${tabelas.Historico?.length || 0} linha(s) de histórico. Acessos não são importados.` };
  }
  function lerPlanilha(wb, repo2, tri2) {
    const avisos = [], db = repo2.db;
    const t = { Tecnicos: [], Avaliadores: [], PerfisRequeridos: [], Parametros: [], Avaliacoes: [], Desenvolvimento: [], Historico: [] };
    const cad = wb.getWorksheet("Cadastro"), aval = wb.getWorksheet("Avaliação");
    const em = (ws, r, c) => texto(ws.getRow(r).getCell(c));
    const igual = (a, b) => a.toLocaleLowerCase("pt-BR") === b.toLocaleLowerCase("pt-BR");
    const nota = (s, onde) => {
      const { valor, erro } = lerNota(s);
      if (erro) avisos.push(`${onde}: "${s}" ignorado (${erro})`);
      return valor;
    };
    const tecPorNome = /* @__PURE__ */ new Map(), tecDaLinha = [];
    const tecnico2 = (nome, cargo = "", obs = "") => {
      const k = nome.toLocaleLowerCase("pt-BR");
      if (!tecPorNome.has(k)) {
        const atual = db.Tecnicos.find((x) => igual(x.nome, nome));
        const reg = atual ? { id: atual.id, nome: atual.nome } : { id: slug("tec"), nome, cargo: "", observacoes: "", ativo: "sim", data_cadastro: carimbo() };
        if (CARGOS.includes(cargo)) reg.cargo = cargo;
        if (obs) reg.observacoes = obs;
        tecPorNome.set(k, reg);
        t.Tecnicos.push(reg);
      }
      return tecPorNome.get(k);
    };
    for (let r = 4; r <= cad.rowCount; r++) if (em(cad, r, 1)) tecDaLinha[r - 4] = tecnico2(em(cad, r, 1), em(cad, r, 2), em(cad, r, 3));
    let colFinal = 4;
    while (colFinal < 200 && !em(aval, 3, colFinal).startsWith("Nota final")) colFinal++;
    if (colFinal >= 200) throw new Error('Aba Avaliação: coluna "Nota final" não encontrada na linha 3.');
    const avaliadores = [];
    for (let r = 5; r <= cad.rowCount && em(cad, r, 5) && !em(cad, r, 5).startsWith("Nota final") && !em(cad, r, 5).startsWith("Perfil"); r++) {
      avaliadores.push({ nome: em(cad, r, 5), peso: Number(em(cad, r, 6).replace(",", ".")) || 0, coluna: 4 + avaliadores.length });
    }
    for (const a of avaliadores) {
      let temNota = false;
      for (let r = 4; r <= aval.rowCount; r++) if (em(aval, r, a.coluna)) {
        temNota = true;
        break;
      }
      const atual = db.Avaliadores.find((x) => igual(x.nome, a.nome));
      if (!atual && !temNota && /^Avaliador \d+$/.test(a.nome)) continue;
      a.id = atual?.id || slug("ava");
      t.Avaliadores.push(atual ? { id: a.id, peso_percentual: a.peso } : { id: a.id, nome: a.nome, email: "", peso_percentual: a.peso, ativo: "sim" });
    }
    for (let r = 4; r <= aval.rowCount; r++) {
      const i = Math.floor((r - 4) / 7), eixo = (r - 4) % 7 + 1;
      const nome = em(aval, r, 1), tec = nome ? tecnico2(nome) : tecDaLinha[i];
      if (!tec) continue;
      const evidencias = em(aval, r, colFinal + 1);
      const lancadas = avaliadores.filter((a) => a.id && em(aval, r, a.coluna));
      for (const a of lancadas) {
        const valor = nota(em(aval, r, a.coluna), `${tec.nome}, eixo ${eixo}`);
        if (valor === null) continue;
        const prefixo = evidencias.split("\n").find((l) => l.startsWith(`${a.nome}: `));
        const semPrefixo = !avaliadores.some((x) => evidencias.includes(`${x.nome}: `));
        const evidencia = prefixo ? prefixo.slice(a.nome.length + 2) : semPrefixo && a === lancadas[0] ? evidencias : "";
        if (exigeEvidencia(valor) && !evidencia) avisos.push(`${tec.nome}, eixo ${eixo}: nota ${valor} sem evidência.`);
        t.Avaliacoes.push({ id: idAvaliacao(tri2, tec.id, eixo, a.id), trimestre: tri2, tecnico_id: tec.id, eixo, avaliador_id: a.id, nota: valor, evidencia, data: carimbo(), lancado_por: "importação" });
      }
    }
    for (let r = 1; r <= cad.rowCount; r++) {
      if (em(cad, r, 5) === "Eixo") {
        for (let k = 1; k <= 7; k++) CARGOS.forEach((cargo, c) => {
          const v = nota(em(cad, r + k, 6 + c), `Perfil ${cargo}, eixo ${k}`);
          if (v !== null) t.PerfisRequeridos.push({ cargo, eixo: k, nota_minima: v });
        });
      }
      const rotulo = em(cad, r, 5), valor = em(cad, r, 6).replace(",", ".");
      const chave = [["Nível mínimo", "nivel_apto"], ["Mínimo de aptos", "minimo_aptos"], ["Segurança mínima", "seguranca_minima"], ["Autonomia mínima", "autonomia_minima"], ["Linha de referência", "linha_quadrante"]].find(([p]) => rotulo.startsWith(p))?.[1];
      if (chave && valor !== "" && Number.isFinite(Number(valor))) t.Parametros.push({ chave, valor: String(Number(valor)) });
    }
    const dev = wb.getWorksheet("Desenvolvimento");
    if (dev) for (let r = 4; r <= dev.rowCount; r++) {
      const [meta, acao, responsavel, prazo, status] = [5, 6, 7, 8, 9].map((c) => em(dev, r, c));
      const nome = em(dev, r, 1), tec = nome ? tecnico2(nome) : tecDaLinha[r - 4];
      if (tec && (meta || acao || responsavel || prazo || status)) t.Desenvolvimento.push({ tecnico_id: tec.id, trimestre: tri2, meta, acao, responsavel, prazo: dataIso(prazo), status: STATUS_DEV.includes(status) ? status : "" });
    }
    const hist = wb.getWorksheet("Histórico");
    if (hist) for (let r = 5; r <= hist.rowCount; r++) {
      const periodo = em(hist, r, 1);
      const notas = EIXOS.map((_, k) => nota(em(hist, r, 4 + k), `Histórico linha ${r}`));
      if (!notas.some((n) => n !== null)) continue;
      const nome = em(hist, r, 2), tec = nome ? tecnico2(nome) : tecDaLinha[(r - 5) % 25];
      if (!tec || !trimestreValido(periodo)) {
        avisos.push(`Histórico linha ${r}: trimestre ou técnico inválido.`);
        continue;
      }
      const res = resumo(notas, repo2.param("linha_quadrante"));
      const cargo = CARGOS.includes(em(hist, r, 3)) ? em(hist, r, 3) : "";
      t.Historico.push({ trimestre: periodo, tecnico_id: tec.id, tecnico_nome: tec.nome, cargo, ...Object.fromEntries(notas.map((n, i) => [`nota_${i + 1}`, n])), media: res.media, x: res.x, y: res.y, classificacao: res.classificacao, observacoes: em(hist, r, 15) });
    }
    return { tabelas: t, avisos: avisos.slice(0, 8), descricao: `Planilha: ${t.Tecnicos.length} técnico(s), ${t.Avaliadores.length} avaliador(es), ${t.Avaliacoes.length} nota(s) (entram no trimestre ${tri2}), ${t.Historico.length} linha(s) de histórico.` };
  }

  // app/documentos.js
  var carregados = {};
  var script = (src) => carregados[src] || (carregados[src] = new Promise((ok, erro) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => {
      delete carregados[src];
      s.remove();
      erro(new Error("Não foi possível carregar. Abra o app uma vez com internet."));
    };
    document.head.append(s);
  }));
  async function entregar(bytes, nome) {
    const tipo = nome.endsWith(".pdf") ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const arquivo = new File([bytes], nome, { type: tipo });
    if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo] });
        return true;
      } catch (e) {
        if (e.name === "AbortError") return false;
      }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(arquivo);
    a.download = nome;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    return true;
  }
  async function prepararExcel() {
    await script("excel.js");
    definirBaixar(entregar);
    definirModelo(async () => Uint8Array.from(atob(window.MODELO), (c) => c.charCodeAt(0)));
  }
  async function gerarExcel(repo2, tri2, tipo) {
    await prepararExcel();
    if (tipo === "planilha") return exportarPlanilha(repo2, tri2);
    return exportarDados({ ...repo2.db, Auditoria: await repo2.lerAuditoria() });
  }
  async function lerExcel(buffer, repo2, tri2) {
    await prepararExcel();
    return lerImportacao(buffer, repo2, tri2);
  }
  async function gerarPdf(tri2, e, perfil, dev) {
    await script("pdf.js");
    const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
    const limpo = (s) => String(s).replace(/≥/g, ">=").replace(/—/g, "-").replace(/[“”]/g, '"');
    const t = (s, x, y2, o) => doc.text(limpo(s), x, y2, o);
    doc.setFillColor(20, 45, 74).rect(0, 0, 210, 26, "F");
    doc.setTextColor(255).setFont("helvetica", "bold").setFontSize(16);
    t(e.tec.nome, 14, 12);
    doc.setFontSize(10).setFont("helvetica", "normal");
    t(`Devolutiva ${tri2}  |  Cargo: ${e.tec.cargo || "a definir"}  |  Média ${formatar(e.media)}  |  ${e.classificacao}`, 14, 20);
    doc.setTextColor(0);
    let y = 34;
    if (e.risco) {
      doc.setTextColor(185, 28, 28).setFont("helvetica", "bold");
      t(`RISCO - Segurança abaixo de 3 (nota ${formatar(e.notas[3])})`, 14, y);
      doc.setTextColor(0);
      y += 4;
    }
    const c = [105, y + 48], raio = 36;
    const pt2 = (i, v) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 7;
      return [c[0] + Math.cos(a) * raio * (v / 5), c[1] + Math.sin(a) * raio * (v / 5)];
    };
    const poligono = (vals) => vals.forEach((v, i) => doc.line(...pt2(i, v || 0), ...pt2((i + 1) % 7, vals[(i + 1) % 7] || 0)));
    doc.setDrawColor(210).setLineWidth(0.2);
    [1, 2, 3, 4, 5].forEach((n) => poligono(Array(7).fill(n)));
    doc.setFont("helvetica", "normal").setFontSize(8);
    EIXOS.forEach((eixo, i) => {
      const [x, yy] = pt2(i, 5.9);
      t(eixo.curto, x, yy + 1, { align: Math.abs(x - c[0]) < 4 ? "center" : x > c[0] ? "left" : "right" });
    });
    if (perfil) {
      doc.setDrawColor(217, 119, 6).setLineWidth(0.7).setLineDashPattern([2, 1.5], 0);
      poligono(perfil);
      doc.setLineDashPattern([], 0);
    }
    doc.setDrawColor(31, 78, 121).setLineWidth(1);
    poligono(e.notas);
    y += 96;
    doc.setFontSize(10);
    const cols = [14, 104, 126, 150, 166], g = gaps(e.notas, perfil);
    const linha = (v, negrito) => {
      doc.setFont("helvetica", negrito ? "bold" : "normal");
      v.forEach((s, i) => t(s, cols[i], y));
      doc.setDrawColor(215).setLineWidth(0.2).line(14, y + 2.5, 196, y + 2.5);
      y += 8;
    };
    linha(["Eixo", "Nota", "Requerido", "Gap", "Situação"], true);
    EIXOS.forEach((eixo, i) => linha([eixo.nome, formatar(e.notas[i]), perfil ? formatar(perfil[i]) : "-", g[i] === null ? "-" : (Math.round(g[i] * 100) / 100).toLocaleString("pt-BR"), perfil ? situacaoGap(g[i]) : "Cargo a definir"]));
    y += 4;
    doc.setFont("helvetica", "bold");
    t(`Técnica (X) ${formatar(e.x)}   |   Autonomia (Y) ${formatar(e.y)}`, 14, y);
    y += 9;
    if (dev?.meta || dev?.acao) {
      t("Plano de desenvolvimento", 14, y);
      y += 6;
      doc.setFont("helvetica", "normal");
      for (const [rotulo, v] of [["Meta", dev.meta], ["Ação", dev.acao], ["Responsável", dev.responsavel], ["Prazo", dev.prazo?.split("-").reverse().join("/")]]) {
        if (!v) continue;
        const partes = doc.splitTextToSize(limpo(`${rotulo}: ${v}`), 182);
        doc.text(partes, 14, y);
        y += partes.length * 5 + 1;
      }
    }
    return { bytes: doc.output("arraybuffer"), nome: `devolutiva-${tri2}-${e.tec.nome.replace(/[^\p{L}\p{N}]+/gu, "-")}.pdf` };
  }

  // app/main.js
  var EU = "eu@aparelho.local";
  var f = formatar;
  var repo;
  var store;
  var sel = { tri: null, aba: "lista", busca: "", avaliador: null, pendente: {} };
  var tri = () => sel.tri && repo.trimestres().includes(sel.tri) ? sel.tri : repo.param("trimestre_atual");
  var salvo = () => {
    const el = $("#salvo");
    el.textContent = `✓ salvo ${(/* @__PURE__ */ new Date()).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
  };
  var tecnico = (id) => repo.db.Tecnicos.find((t) => t.id === id);
  async function tentar(acao) {
    try {
      await acao();
      return true;
    } catch (e) {
      console.error(e);
      toast(e.name === "QuotaExceededError" ? "Memória do app cheia. Exporte os dados." : e.message, "erro");
      return false;
    }
  }
  async function renomear(t, nome) {
    nome = nome.trim();
    if (nome.length < 2) throw new Error("O nome precisa de pelo menos 2 letras.");
    if (repo.db.Tecnicos.some((x) => x.id !== t.id && x.nome.toLowerCase() === nome.toLowerCase())) throw new Error("Já existe um técnico com esse nome.");
    await repo.gravar("Tecnicos", { id: t.id, nome });
  }
  var campoTec = (t, campo, valor) => repo.gravar("Tecnicos", { id: t.id, [campo]: valor });
  function confirmar(titulo, texto2, acao = "Confirmar") {
    const d = $("#dialogo");
    render(d, html`<h2>${titulo}</h2><p>${texto2}</p><div class="linha"><button class="btn sec" id="nao">Cancelar</button><button class="btn" id="sim">${acao}</button></div>`);
    d.showModal();
    return new Promise((r) => {
      let ok = false;
      $("#sim", d).onclick = () => {
        ok = true;
        d.close();
      };
      $("#nao", d).onclick = () => d.close();
      d.addEventListener("close", () => r(ok), { once: true });
    });
  }
  async function oferecer({ bytes, nome, aviso }) {
    const ok = await confirmar("Arquivo pronto", `${nome}. ${aviso || ""}`, "Salvar / enviar");
    if (ok && await entregar(bytes, nome) && nome.includes("dados")) localStorage.setItem("ultimo-backup", String(Date.now()));
  }
  var avatar = (t, risco) => html`<span class="avatar ${risco ? "risco" : ""}">${iniciais(t.nome)}</span>`;
  var seg = (nome, atual, itens) => html`<div class="seg" data-seg="${nome}">${itens.map(([v, r]) => html`<button data-v="${v}" class="${v === atual ? "on" : ""}">${r}</button>`)}</div>`;
  var seletorTri = () => repo.trimestres().length > 1 ? html`<select class="tri" id="tri" aria-label="Trimestre">${opcoes(repo.trimestres(), tri())}</select>` : html`<span class="tri">${tri()}</span>`;
  var alertaRisco = () => {
    const n = repo.equipe(tri()).filter((e) => e.risco);
    return n.length ? html`<a class="aviso perigo" href="#tec/${n[0].tec.id}">⚠ Segurança abaixo de 3: ${n.map((e) => e.tec.nome).join(", ")}</a>` : "";
  };
  var volta = (para, titulo) => html`<div class="topo-tela"><a class="voltar" href="#${para}" aria-label="Voltar">‹</a><h1>${titulo}</h1></div>`;
  var cartaoTec = (e, destino) => html`<a class="cartao pessoa" href="#${destino}/${e.tec.id}">${avatar(e.tec, e.risco)}
  <span class="meio"><b>${e.tec.nome}</b><small>${e.tec.cargo || "cargo a definir"} • ${e.avaliados ? `${e.classificacao}${e.parcial ? ` (${e.avaliados}/7)` : ""}` : "sem avaliação"}</small>
  <span class="barrinhas">${e.notas.map((n) => html`<i class="${classeNota(n)}"></i>`)}</span></span><span class="media">${e.avaliados ? f(e.media) : "›"}</span></a>`;
  var telas = {
    inicio() {
      const eq = repo.equipe(tri()), p = repo.parametros, feitos = eq.filter((e) => e.avaliados === 7).length;
      const cob = cobertura(eq.map((e) => e.notas), p).filter((c) => c.alerta), prox = eq.find((e) => e.avaliados < 7);
      const ultimo = Number(localStorage.getItem("ultimo-backup") || 0);
      const semNome = repo.tecnicosAtivos().filter((t) => /^Técnico \d+$/.test(t.nome)).length;
      return html`<div class="topo-tela"><h1>Início</h1>${seletorTri()}</div>${alertaRisco()}
      ${semNome ? html`<a class="aviso destaque" href="#nomes">✎ Comece por aqui: coloque os nomes e cargos da equipe (${semNome} sem nome)</a>` : ""}
      <div class="cartao progresso"><div><b>${feitos}<small>/${eq.length}</small></b><span>técnicos avaliados nos 7 eixos</span></div>
        <div class="trilho"><i style="width:${eq.length ? 100 * feitos / eq.length : 0}%"></i></div>
        ${prox && !repo.fechado(tri()) ? html`<a class="btn largo" href="#avaliar/${prox.tec.id}">Avaliar ${prox.tec.nome}</a>` : ""}</div>
      <div class="numeros"><a class="cartao ${eq.some((e) => e.risco) ? "vermelho" : ""}" href="#equipe"><b>${eq.filter((e) => e.risco).length}</b><span>riscos de segurança</span></a>
        <a class="cartao ${cob.length ? "ambar" : ""}" href="#cobertura"><b>${cob.length}</b><span>skills sem cobertura</span></a>
        <a class="cartao" href="#cobertura"><b>${eq.filter((e) => cobreSozinho(e.notas, p).status === "SIM").length}</b><span>cobrem turno sozinhos</span></a></div>
      <div class="cartao"><h2>Quadrante</h2>${quadrante(eq, p.linha_quadrante)}</div>
      ${eq.some((e) => e.avaliados) && Date.now() - ultimo > 30 * 864e5 ? html`<a class="aviso" href="#dados">Faça uma cópia de segurança: os dados ficam só neste aparelho.</a>` : ""}`;
    },
    equipe() {
      const eq = repo.equipe(tri()), lista = eq.filter((e) => e.tec.nome.toLowerCase().includes(sel.busca.toLowerCase()));
      const inativos = repo.db.Tecnicos.filter((t) => t.ativo !== "sim");
      return html`<div class="topo-tela"><h1>Equipe</h1>${seletorTri()}</div>${alertaRisco()}
      ${seg("aba", sel.aba, [["lista", "Lista"], ["calor", "Mapa de calor"], ["quadrante", "Quadrante"]])}
      ${sel.aba === "lista" ? html`<div class="linha"><input id="busca" type="search" placeholder="Buscar nome" value="${sel.busca}"><a class="btn sec" href="#nomes">✎ Nomes</a></div>
        <div id="lista">${lista.map((e) => cartaoTec(e, "tec"))}</div><button class="btn sec largo" id="novo">+ Novo técnico</button>
        ${inativos.length ? html`<h2>Desativados</h2>${inativos.map((t) => html`<a class="cartao pessoa apagado" href="#tec/${t.id}">${avatar(t)}<span class="meio"><b>${t.nome}</b></span><span class="media">›</span></a>`)}` : ""}` : sel.aba === "calor" ? html`<div class="cartao rolagem"><table class="calor"><thead><tr><th>Técnico</th>${EIXOS.map((e) => html`<th>${e.curto.slice(0, 4)}.</th>`)}</tr></thead>
        <tbody>${eq.map((e) => html`<tr><th><a href="#tec/${e.tec.id}">${e.tec.nome}</a></th>${e.notas.map((n) => html`<td class="${classeNota(n)}">${f(n)}</td>`)}</tr>`)}</tbody></table></div>` : html`<div class="cartao">${quadrante(eq, repo.parametros.linha_quadrante)}<p class="suave">Vermelho = risco de segurança. Toque numa bolinha para abrir o técnico.</p></div>`}`;
    },
    nomes() {
      return html`${volta("equipe", "Nomes e cargos")}<p class="suave">Toque no nome e digite. Salva sozinho.</p>
      ${repo.tecnicosAtivos().map((t) => html`<div class="cartao edita" data-id="${t.id}"><input class="nome" value="${t.nome}" aria-label="Nome" autocomplete="off" enterkeyhint="next">
        ${seg("cargo", t.cargo, [["Pleno", "Pleno"], ["Sênior", "Sênior"]])}</div>`)}
      <button class="btn sec largo" id="novo">+ Novo técnico</button>`;
    },
    tec(id) {
      const t = tecnico(id);
      if (!t) return html`${volta("equipe", "Técnico não encontrado")}`;
      const e = repo.equipe(tri()).find((x) => x.tec.id === id) || { tec: t, ...repo.resultado(tri(), t) };
      const perfil = repo.perfilDo(e.tec.cargo), g = gaps(e.notas, perfil), turno = cobreSozinho(e.notas, repo.parametros), maior = maiorGap(e.notas, perfil);
      const d = repo.db.Desenvolvimento.find((x) => x.tecnico_id === id && x.trimestre === tri()) || {};
      const hist = repo.db.Historico.filter((h) => h.tecnico_id === id).sort((a, b) => b.trimestre.localeCompare(a.trimestre));
      return html`${volta("equipe", t.nome)}${e.risco ? html`<div class="aviso perigo">⚠ Segurança abaixo de 3</div>` : ""}
      <div class="cartao edita" data-id="${t.id}"><label>Nome<input class="nome" value="${t.nome}" autocomplete="off"></label>${seg("cargo", t.cargo, [["Pleno", "Pleno"], ["Sênior", "Sênior"]])}
        <label>Observações<textarea class="obs" rows="2">${t.observacoes}</textarea></label></div>
      <div class="linha">${repo.fechado(tri()) || t.ativo !== "sim" ? "" : html`<a class="btn" href="#avaliar/${id}">Lançar notas</a>`}<button class="btn sec" id="pdf">Enviar PDF</button></div>
      <div class="cartao"><h2>${tri()} • ${e.classificacao}</h2>${radar(e.notas, perfil)}<p class="legenda"><i class="l1"></i>Nota final <i class="l2"></i>Perfil do cargo</p>
        <div class="numeros tres"><div><b>${f(e.media)}</b><span>média</span></div><div><b>${f(e.x)}</b><span>técnica</span></div><div><b>${f(e.y)}</b><span>autonomia</span></div></div>
        <table><tbody>${EIXOS.map((x, i) => html`<tr><td>${x.curto}<small>${perfil ? `pede ${f(perfil[i])} • ${situacaoGap(g[i])}` : "defina o cargo"}</small></td><td class="nota ${classeNota(e.notas[i])}">${f(e.notas[i])}</td></tr>`)}</tbody></table>
        <p><b>Cobre turno sozinho: ${turno.status}</b><br><span class="suave">${turno.motivo}</span></p></div>
      <div class="cartao dev" data-id="${id}"><h2>Desenvolvimento</h2><p>Maior gap: <b>${maior.texto}</b></p>
        <label>Meta do trimestre<textarea name="meta" rows="2">${d.meta}</textarea></label><label>Ação<textarea name="acao" rows="2">${d.acao}</textarea></label>
        <label>Responsável<input name="responsavel" value="${d.responsavel}"></label><label>Prazo<input type="date" name="prazo" value="${d.prazo}"></label>
        <label>Status<select name="status">${opcoes([["", "—"], ...STATUS_DEV], d.status)}</select></label></div>
      ${hist.length ? html`<div class="cartao"><h2>Evolução</h2><table><thead><tr><th>Trim.</th><th>Média</th><th>X</th><th>Y</th><th>Classificação</th></tr></thead><tbody>${hist.map((h) => html`<tr><td>${h.trimestre}</td><td>${f(h.media)}</td><td>${f(h.x)}</td><td>${f(h.y)}</td><td>${h.classificacao}</td></tr>`)}</tbody></table></div>` : ""}
      <button class="btn texto" id="ativo">${t.ativo === "sim" ? "Desativar técnico" : "Reativar técnico"}</button>`;
    },
    avaliar(id) {
      const ativos = repo.tecnicosAtivos(), atual = repo.param("trimestre_atual");
      if (!id) return html`<div class="topo-tela"><h1>Avaliar</h1><span class="tri">${atual}</span></div>${ativos.map((t2) => cartaoTec({ tec: t2, ...repo.resultado(atual, t2) }, "avaliar"))}`;
      const i = ativos.findIndex((t2) => t2.id === id), t = ativos[i];
      if (!t) return html`${volta("avaliar", "Técnico indisponível")}`;
      const avals = repo.db.Avaliadores.filter((a) => a.ativo === "sim");
      if (!avals.some((a) => a.id === sel.avaliador)) sel.avaliador = avals[0]?.id;
      const res = repo.resultado(atual, t);
      return html`${volta("avaliar", t.nome)}
      <div class="linha passa"><a class="btn sec" href="#avaliar/${ativos[(i - 1 + ativos.length) % ativos.length].id}">‹ anterior</a><span>${res.avaliados}/7 • média ${f(res.media)}</span><a class="btn sec" href="#avaliar/${ativos[(i + 1) % ativos.length].id}">próximo ›</a></div>
      <p class="suave">Quem está avaliando</p>${seg("avaliador", sel.avaliador, avals.map((a) => [a.id, `${a.nome} ${a.peso_percentual}%`]))}
      ${EIXOS.map((x, k) => {
        const n = repo.db.Avaliacoes.find((a) => a.id === idAvaliacao(atual, id, x.n, sel.avaliador));
        const chave = `${id}|${x.n}|${sel.avaliador}`, nota = sel.pendente[chave] ?? n?.nota ?? null;
        const desc = repo.db.Criterios.filter((c) => c.eixo === x.n).sort((a, b) => a.nivel - b.nivel);
        return html`<div class="cartao eixo" data-eixo="${x.n}" data-tec="${id}"><div class="cab"><h2>${x.n}. ${x.nome}</h2><span class="final ${classeNota(res.notas[k])}" title="Nota final ponderada">${f(res.notas[k])}</span></div>
          <p class="kof">${PRINCIPIOS_POR_EIXO[k].join(" • ")}</p>
          <div class="notas">${[1, 2, 3, 4, 5, 1.5, 2.5, 3.5, 4.5].map((v) => html`<button data-nota="${v}" class="${v === nota ? `on ${classeNota(v)}` : ""} ${v % 1 ? "meio" : ""}">${String(v).replace(".", ",")}</button>`)}</div>
          ${nota !== null ? html`<p class="descricao"><b>${String(nota).replace(".", ",")} — ${nota % 1 ? `entre ${Math.floor(nota)} e ${Math.ceil(nota)}` : ESCALA[nota - 1]}.</b> ${desc[Math.floor(nota) - 1].descricao}</p>` : ""}
          <details><summary>Ver os 5 níveis</summary><ol>${desc.map((c) => html`<li>${c.descricao}</li>`)}</ol></details>
          <textarea rows="2" class="${sel.pendente[chave] !== void 0 ? "falta" : ""}" placeholder="${exigeEvidencia(nota) ? "Evidência obrigatória: fato + impacto + resultado" : "Evidência (opcional)"}">${n?.evidencia || ""}</textarea>
          ${sel.pendente[chave] !== void 0 ? html`<p class="erro">Ainda não salvo: a nota ${nota} exige evidência.</p>` : ""}</div>`;
      })}
      <a class="btn largo" href="#avaliar/${ativos[(i + 1) % ativos.length].id}">Próximo técnico ›</a>`;
    },
    cobertura() {
      const eq = repo.equipe(tri()), p = repo.parametros, turno = eq.map((e) => ({ ...e, ...cobreSozinho(e.notas, p) }));
      const ordem = { SIM: 0, "NÃO": 1, "Sem avaliação": 2 };
      return html`<div class="topo-tela"><h1>Cobertura</h1>${seletorTri()}</div>${alertaRisco()}
      <div class="cartao"><h2>Aptos por skill (nota ≥ ${f(p.nivel_apto)})</h2>${cobertura(eq.map((e) => e.notas), p).map((c, i) => html`<div class="skill ${c.alerta ? "alerta" : ""}">
        <div class="cab"><b>${c.eixo.curto}</b><span>${c.aptos} apto(s)</span></div><div class="trilho"><i style="width:${eq.length ? 100 * c.aptos / eq.length : 0}%"></i></div>
        <small>${c.situacao} • nível ≥3: ${c.nivel3} • média ${f(c.media)}${c.aptos ? ` • ${eq.filter((e) => e.notas[i] !== null && ge(e.notas[i], p.nivel_apto)).map((e) => e.tec.nome).join(", ")}` : ""}</small></div>`)}</div>
      <div class="cartao"><h2>Quem cobre turno sozinho</h2><p class="suave">Segurança ≥ ${f(p.seguranca_minima)} e Autonomia ≥ ${f(p.autonomia_minima)}</p>
        ${turno.sort((a, b) => ordem[a.status] - ordem[b.status]).map((e) => html`<a class="turno" href="#tec/${e.tec.id}"><span class="selo ${e.status === "SIM" ? "ok" : e.status === "NÃO" ? "nao" : ""}">${e.status === "Sem avaliação" ? "—" : e.status}</span><span><b>${e.tec.nome}</b><small>${e.motivo}</small></span></a>`)}</div>`;
    },
    mais() {
      return html`<div class="topo-tela"><h1>Mais</h1></div>${[["desenvolvimento", "Desenvolvimento", "Maior gap, metas e status"], ["historico", "Histórico", "Evolução por trimestre"], ["avaliadores", "Avaliadores", "Nomes e pesos"], ["criterios", "Critérios e Princípios KOF", "Os 7 eixos, níveis 1 a 5"], ["ajustes", "Perfis e parâmetros", "Notas mínimas por cargo"], ["dados", "Backup, Excel e fechar trimestre", "Importar, exportar, encerrar"], ["ajuda", "Ajuda", "Como o cálculo funciona"]].map(([r, n, d]) => html`<a class="cartao pessoa" href="#${r}"><span class="meio"><b>${n}</b><small>${d}</small></span><span class="media">›</span></a>`)}`;
    },
    desenvolvimento() {
      return html`${volta("mais", "Desenvolvimento")}${repo.equipe(tri()).map((e) => {
        const d = repo.db.Desenvolvimento.find((x) => x.tecnico_id === e.tec.id && x.trimestre === tri()) || {};
        return html`<a class="cartao pessoa" href="#tec/${e.tec.id}">${avatar(e.tec, e.risco)}<span class="meio"><b>${e.tec.nome}</b><small>Gap: ${maiorGap(e.notas, repo.perfilDo(e.tec.cargo)).texto}</small><small>${d.meta ? `Meta: ${d.meta}` : "sem meta"}${d.status ? ` • ${d.status}` : ""}</small></span><span class="media">›</span></a>`;
      })}`;
    },
    historico() {
      const tris = [...new Set(repo.db.Historico.map((h) => h.trimestre))].sort().reverse();
      return html`${volta("mais", "Histórico")}${tris.length ? tris.map((t) => html`<div class="cartao"><h2>${t}</h2><table><thead><tr><th>Técnico</th><th>Média</th><th>X</th><th>Y</th><th>Classificação</th></tr></thead><tbody>${repo.db.Historico.filter((h) => h.trimestre === t).map((h) => html`<tr><td><a href="#tec/${h.tecnico_id}">${tecnico(h.tecnico_id)?.nome || h.tecnico_nome}</a></td><td>${f(h.media)}</td><td>${f(h.x)}</td><td>${f(h.y)}</td><td>${h.classificacao}</td></tr>`)}</tbody></table></div>`) : html`<p class="suave">Aparece depois do primeiro fechamento de trimestre.</p>`}`;
    },
    avaliadores() {
      const a = repo.db.Avaliadores, ativos = a.filter((x) => x.ativo === "sim"), soma = ativos.reduce((s, x) => s + x.peso_percentual, 0);
      return html`${volta("mais", "Avaliadores")}<div class="aviso">Soma dos pesos: <b>${soma.toLocaleString("pt-BR")}%</b>. Não precisa ser 100.</div>
      ${ativos.some((x) => !(x.peso_percentual > 0)) ? html`<div class="aviso perigo">Há avaliador ativo sem peso: a nota dele não entra.</div>` : ""}
      ${a.map((x) => html`<div class="cartao avaliador ${x.ativo === "sim" ? "" : "apagado"}" data-id="${x.id}"><label>Nome<input name="nome" value="${x.nome}"></label><label>Peso (%)<input name="peso_percentual" inputmode="decimal" value="${String(x.peso_percentual).replace(".", ",")}"></label>
        <button class="btn texto" data-ativo>${x.ativo === "sim" ? "Desativar" : "Reativar"}</button></div>`)}<button class="btn sec largo" id="novo-aval">+ Novo avaliador</button>`;
    },
    criterios() {
      return html`${volta("mais", "Critérios e KOF")}${EIXOS.map((e, i) => html`<div class="cartao"><h2>${e.n}. ${e.nome}</h2><p class="kof">${PRINCIPIOS_POR_EIXO[i].join(" • ")}</p>${repo.db.Criterios.filter((c) => c.eixo === e.n).sort((a, b) => a.nivel - b.nivel).map((c) => html`<div class="nivel"><span class="n${c.nivel}">${c.nivel}</span><p><b>${ESCALA[c.nivel - 1]}.</b> ${c.descricao}</p></div>`)}</div>`)}
      <h2>Como avaliar cada Princípio KOF</h2>${repo.db.PrincipiosKOF.map((p) => html`<div class="cartao"><h2>${p.principio}</h2><p class="kof">${p.onde_avaliado}</p><p>✅ ${p.evidencia_positiva}</p><p>⚠ ${p.sinal_alerta}</p></div>`)}`;
    },
    ajustes() {
      const P = { nivel_apto: "Nota para ser apto", minimo_aptos: "Mínimo de aptos por skill", seguranca_minima: "Segurança mínima p/ turno", autonomia_minima: "Autonomia mínima p/ turno", linha_quadrante: "Linha do quadrante", trimestre_atual: "Trimestre em avaliação" };
      return html`${volta("mais", "Perfis e parâmetros")}<div class="cartao"><h2>Perfil requerido</h2><table class="perfis"><thead><tr><th>Eixo</th>${CARGOS.map((c) => html`<th>${c}</th>`)}</tr></thead><tbody>${EIXOS.map((e) => html`<tr><td>${e.curto}</td>${CARGOS.map((c) => html`<td><input inputmode="decimal" data-perfil="${c}|${e.n}" value="${String(repo.perfilDo(c)[e.n - 1]).replace(".", ",")}" aria-label="${c} ${e.curto}"></td>`)}</tr>`)}</tbody></table></div>
      <div class="cartao">${Object.entries(P).map(([k, r]) => html`<label>${r}<input data-param="${k}" value="${String(repo.param(k)).replace(".", ",")}"></label>`)}</div>`;
    },
    dados() {
      const p = repo.previaFechamento(), ultimo = Number(localStorage.getItem("ultimo-backup") || 0);
      return html`${volta("mais", "Backup e Excel")}<div class="cartao"><h2>Cópia de segurança</h2><p class="suave">Os dados ficam só neste aparelho. Última cópia: ${ultimo ? new Date(ultimo).toLocaleDateString("pt-BR") : "nunca"}.</p>
        <button class="btn largo" data-exp="dados">Fazer cópia agora</button></div>
      <div class="cartao"><h2>Excel</h2><button class="btn sec largo" data-exp="planilha">Exportar no formato da planilha</button><label>Importar (planilha ou cópia de segurança)<input type="file" id="arq" accept=".xlsx"></label></div>
      <div class="cartao"><h2>Fechar trimestre ${p.tri}</h2><p>${p.comNotas.length} com notas, ${p.semNotas.length} sem notas, ${p.parciais.length} parciais.</p><p class="suave">Grava as notas finais no Histórico e limpa as notas. Faça uma cópia antes.</p><button class="btn perigo largo" id="fechar">Fechar trimestre</button></div>`;
    },
    ajuda() {
      return html`${volta("mais", "Ajuda")}<div class="cartao"><h2>Escala</h2><ol>${ESCALA.map((x) => html`<li>${x}</li>`)}</ol><p>Meios pontos permitidos. Nota 1 ou 5 exige evidência. Toque de novo na nota para apagar.</p></div>
      <div class="cartao"><h2>Nota final</h2><p>Média ponderada só de quem lançou nota no eixo. Ex.: 4 (peso 60) e 2 (peso 10) = 3,71.</p></div>
      <div class="cartao"><h2>Quadrante</h2><p>Técnica (X) = eixos 1 a 3. Autonomia (Y) = eixos 6 e 7.</p><p>Referência/Mentor: X ≥4 e Y ≥4. Especialista: X ≥4 e Y &lt;3,5. Operacional confiável: X ≥3,5 e Y ≥3,5. Demais: Em desenvolvimento.</p></div>
      <div class="cartao"><h2>Segurança</h2><p>Abaixo de 3 é eliminatória. Cobrir turno sozinho: Segurança ≥4 e Autonomia ≥3. "Agir rapidamente" nunca autoriza pular LOTO.</p></div>
      <div class="cartao"><h2>Seus dados</h2><p>Ficam só neste aparelho; o app não envia nada. Apagar os dados do navegador apaga as avaliações, por isso faça cópias.</p></div>`;
    }
  };
  var rota = () => {
    const [r, id] = location.hash.slice(1).split("/");
    return [telas[r] ? r : "inicio", id];
  };
  var ABA = { tec: "equipe", nomes: "equipe", desenvolvimento: "mais", historico: "mais", avaliadores: "mais", criterios: "mais", ajustes: "mais", dados: "mais", ajuda: "mais" };
  function desenhar(manterRolagem = true) {
    const [r, id] = rota(), y = window.scrollY;
    const el = document.createElement("main");
    el.id = "tela";
    $("#tela").replaceWith(el);
    render(el, telas[r](id));
    $$("nav a").forEach((a) => a.classList.toggle("on", a.hash === `#${ABA[r] || r}`));
    window.scrollTo(0, manterRolagem ? y : 0);
    ligar(el);
  }
  function ligar(el) {
    const clique = (s, fn) => $$(s, el).forEach((b) => {
      b.onclick = () => fn(b);
    });
    const t = $("#tri", el);
    if (t) t.onchange = () => {
      sel.tri = t.value;
      desenhar();
    };
    clique("[data-seg] button", async (b) => {
      const nome = b.parentElement.dataset.seg, v = b.dataset.v;
      if (nome === "cargo") {
        const c = b.closest("[data-id]");
        if (!await tentar(() => campoTec(tecnico(c.dataset.id), "cargo", v))) return;
      } else sel[nome] = v;
      desenhar();
    });
    clique("#novo", async () => {
      let n = repo.db.Tecnicos.length + 1;
      while (repo.db.Tecnicos.some((x) => x.nome === `Técnico ${String(n).padStart(2, "0")}`)) n++;
      const id = `tec-${Date.now().toString(36)}`;
      if (await tentar(() => repo.gravar("Tecnicos", { id, nome: `Técnico ${String(n).padStart(2, "0")}`, cargo: "", observacoes: "", ativo: "sim", data_cadastro: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) }))) location.hash = `tec/${id}`;
    });
    $$("input.nome", el).forEach((i) => {
      i.onfocus = () => {
        if (/^Técnico \d+$/.test(i.value)) i.select();
      };
      i.onchange = async () => {
        const reg = tecnico(i.closest("[data-id]").dataset.id);
        if (!await tentar(() => renomear(reg, i.value))) i.value = reg.nome;
        else {
          const h = $("h1", el);
          if (rota()[0] === "tec") h.textContent = reg.nome;
        }
      };
      i.onkeydown = (ev) => {
        if (ev.key === "Enter") {
          const todos = $$("input.nome", el), prox = todos[todos.indexOf(i) + 1];
          prox ? prox.focus() : i.blur();
        }
      };
    });
    $$("textarea.obs", el).forEach((i) => {
      i.onchange = () => tentar(() => campoTec(tecnico(i.closest("[data-id]").dataset.id), "observacoes", i.value.trim()));
    });
    const busca = $("#busca", el);
    if (busca) busca.oninput = () => {
      sel.busca = busca.value;
      const q = busca.value.toLowerCase();
      $$("#lista .pessoa", el).forEach((c) => {
        c.hidden = !$("b", c).textContent.toLowerCase().includes(q);
      });
    };
    $$(".eixo", el).forEach((c) => {
      const eixo = Number(c.dataset.eixo), id = c.dataset.tec, ta = $("textarea", c), chave = `${id}|${eixo}|${sel.avaliador}`, atual = repo.param("trimestre_atual");
      const registro = () => repo.db.Avaliacoes.find((a) => a.id === idAvaliacao(atual, id, eixo, sel.avaliador));
      let espera;
      const gravar = async (nota) => {
        clearTimeout(espera);
        const evidencia = ta.value.trim();
        if (exigeEvidencia(nota) && !evidencia) {
          sel.pendente[chave] = nota;
          desenhar();
          $(`.eixo[data-eixo="${eixo}"] textarea`).focus();
          return;
        }
        delete sel.pendente[chave];
        await tentar(() => repo.salvarNotas(atual, id, [{ eixo, avaliador_id: sel.avaliador, nota: nota ?? "", evidencia, vista: registro()?.versao ?? 0 }]));
        desenhar();
      };
      $$("[data-nota]", c).forEach((b) => {
        b.onpointerdown = () => clearTimeout(espera);
        b.onclick = () => gravar(b.classList.contains("on") ? null : Number(b.dataset.nota));
      });
      ta.onchange = () => {
        const nota = sel.pendente[chave] ?? registro()?.nota ?? null;
        if (nota !== null) espera = setTimeout(() => gravar(nota), 250);
        else toast("Escolha a nota para salvar a evidência.", "erro");
      };
    });
    $$(".dev [name]", el).forEach((i) => {
      i.onchange = () => {
        const c = i.closest(".dev"), id = c.dataset.id;
        tentar(() => repo.salvarDesenvolvimento({ tecnico_id: id, trimestre: tri(), ...Object.fromEntries($$("[name]", c).map((x) => [x.name, x.value])) }));
      };
    });
    clique("#ativo", async () => {
      const reg = tecnico(rota()[1]);
      if (await tentar(() => campoTec(reg, "ativo", reg.ativo === "sim" ? "não" : "sim"))) desenhar();
    });
    clique("#pdf", () => tentar(async () => {
      const id = rota()[1], reg = tecnico(id), e = repo.equipe(tri()).find((x) => x.tec.id === id) || { tec: reg, ...repo.resultado(tri(), reg) };
      await oferecer(await gerarPdf(tri(), e, repo.perfilDo(e.tec.cargo), repo.db.Desenvolvimento.find((x) => x.tecnico_id === id && x.trimestre === tri())));
    }));
    $$(".avaliador", el).forEach((c) => {
      const a = repo.db.Avaliadores.find((x) => x.id === c.dataset.id);
      $$("input", c).forEach((i) => {
        i.onchange = async () => {
          if (await tentar(() => repo.salvarAvaliador({ ...a, [i.name]: i.value }))) desenhar();
          else i.value = a[i.name];
        };
      });
      $("[data-ativo]", c).onclick = async () => {
        if (await tentar(() => repo.gravar("Avaliadores", { id: a.id, ativo: a.ativo === "sim" ? "não" : "sim" }))) desenhar();
      };
    });
    clique("#novo-aval", async () => {
      let n = repo.db.Avaliadores.length + 1;
      while (repo.db.Avaliadores.some((x) => x.nome === `Avaliador ${n}`)) n++;
      if (await tentar(() => repo.salvarAvaliador({ nome: `Avaliador ${n}`, peso_percentual: 10 }))) desenhar();
    });
    $$("[data-perfil]", el).forEach((i) => {
      i.onchange = async () => {
        const [c, e] = i.dataset.perfil.split("|");
        if (!await tentar(() => repo.salvarPerfil(c, Number(e), i.value))) i.value = repo.perfilDo(c)[e - 1];
      };
    });
    $$("[data-param]", el).forEach((i) => {
      i.onchange = async () => {
        if (!await tentar(() => repo.salvarParametro(i.dataset.param, i.value.trim()))) i.value = repo.param(i.dataset.param);
      };
    });
    clique("[data-exp]", (b) => tentar(async () => {
      b.disabled = true;
      try {
        await oferecer(await gerarExcel(repo, tri(), b.dataset.exp));
      } finally {
        b.disabled = false;
      }
      desenhar();
    }));
    const arq = $("#arq", el);
    if (arq) arq.onchange = () => tentar(async () => {
      const a = arq.files[0];
      arq.value = "";
      if (!a) return;
      const { tabelas, avisos, descricao } = await lerExcel(await a.arrayBuffer(), repo, repo.param("trimestre_atual"));
      if (!await confirmar("Importar?", `${descricao} ${avisos.join(" ")}`, "Importar")) return;
      await repo.importar(tabelas);
      toast("Importação concluída.");
      desenhar();
    });
    clique("#fechar", async () => {
      const p = repo.previaFechamento();
      if (!await confirmar(`Fechar ${p.tri}?`, `${p.comNotas.length} técnico(s) vão para o Histórico e as notas do trimestre serão apagadas. ${p.parciais.length ? `${p.parciais.length} com avaliação parcial.` : ""}`, "Fechar")) return;
      if (await tentar(async () => {
        const r = await repo.fecharTrimestre();
        toast(`${r.tri} fechado. Agora: ${r.proximo}.`);
        sel.tri = null;
      })) desenhar();
    });
  }
  async function iniciar() {
    store = criarStoreLocal(localStorage);
    repo = criarRepo(store, { email: EU }, salvo);
    await repo.carregar();
    if (!repo.db.Usuarios.length) {
      await store.salvar("Usuarios", { email: EU, perfil_acesso: "Administrador", ativo: "sim", versao: 1 }, null);
      await repo.carregar();
    }
    navigator.storage?.persist?.();
    window.addEventListener("hashchange", () => desenhar(false));
    window.addEventListener("storage", async () => {
      await repo.carregar();
      desenhar();
    });
    desenhar(false);
    navigator.serviceWorker?.register("sw.js").catch(() => {
    });
  }
  iniciar().catch((e) => {
    console.error(e);
    $("#tela").textContent = `Não foi possível abrir: ${e.message}. Verifique se o navegador não está em modo anônimo.`;
  });
})();
