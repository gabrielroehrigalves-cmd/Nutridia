# NutriDia — guia para pessoas e IAs que vão mudar o app

Leia este arquivo inteiro antes de mudar qualquer coisa.

## 1. O que é
App pessoal, em português do Brasil, para contar calorias e carboidratos, com registro de glicemia e insulina (só para acompanhar; **não** entram na conta de calorias e o app **nunca** sugere dose). Há um "modo sem diabetes" (`D.p.nd`) usado por outra pessoa da família.
É um PWA instalado no iPhone pela "Tela de Início". Medida de referência: tela 402×874 pt (área do app 402×812).

- Site: https://gabrielroehrigalves-cmd.github.io/Nutridia/
- Código: https://github.com/gabrielroehrigalves-cmd/Nutridia
- Publicação: GitHub Pages a partir da branch `main`. **Tudo que entra na `main` vai ao ar.**

## 2. Arquivos
| Arquivo | Função |
|---|---|
| `index.html` | O app inteiro: HTML, CSS e JavaScript, com a tabela TACO embutida. Sem framework, sem build |
| `sw.js` | Service worker (funciona offline; rede primeiro, cópia salva após 4 s). Nome do cache `ndNN` = versão |
| `manifest.webmanifest`, `icon-*.png` | Instalação no celular |
| `lembretes.ics` | Lembretes de calendário |

## 3. Telas
- **Hoje:** medidor com meta e máximo, argolas de carbo/proteína/gordura/fibra, bonequinho em pixels, glicemia, linha do tempo (editar pelo ⋯), avisos.
- **Glicemia:** medidas, insulina, exercício antes/durante/depois, gráfico e resumo. Some no modo sem diabetes.
- **Comida:** favoritas; escrever tudo de uma vez; nome + gramas/ml ou medida caseira; foto do rótulo; foto do prato (IA).
- **Esporte:** atividade da lista ou "outra" (IA), duração até 200 min, print do relógio, dados do relógio.
- **Dias:** histórico, correção de dia mal registrado, relatório semanal.
- **Perfil:** dados, metas, projeção de peso, alimentos salvos, chaves de IA, relógio, cópia de segurança.

## 4. Dados
Tudo fica no aparelho, em `localStorage`, chave `nutridia1` (objeto `D`). Não existe servidor nem login.

| Campo | Conteúdo |
|---|---|
| `D.p` | Perfil. `saveP` refaz campo a campo: **configuração nova vai no nível de cima de `D`** |
| `D.meals`, `D.ex`, `D.gl`, `D.wt` | Refeições, treinos, glicemia/insulina, pesagens |
| `D.sum[dia]` | Resumo do dia (fica mesmo depois que os detalhes são apagados, 30 dias) |
| `D.fd`, `D.custom`, `D.fav`, `D.use` | Alimentos salvos, próprios, favoritas, uso |
| `D.dst` | Correção de status de um dia |
| `D.ai` | Chaves de IA e relógio (`ai.w`). **Fora da cópia de segurança** |
| `D.wl`, `D.wh` | Medidas diárias e treinos vindos do relógio |
| `D.fix` | Migrações já executadas (cada uma roda uma vez) |

Nunca quebre dados antigos: campo novo precisa funcionar quando não existe. `fixD()` limpa dados estranhos.

## 5. Regras de cálculo
- O "dia" começa às 6h e vai até 5h59 (`day()`).
- Basal: Mifflin-St Jeor (`tmbOf`). Gasto diário = basal × fator de atividade (`effPal`). Meta = gasto − déficit, com mínimo de 1500 (homem) / 1200 (mulher) sem passar do gasto.
- Treino anotado: MET × peso, menos o que já está no dia a dia (`burnOf`, `restH`).
- Treino do relógio: usa as calorias **ativas** enviadas (pode trocar pela tabela MET).
- Passos só somam acima de uma base; sem contar duas vezes o treino.
- Cores: verde dentro da meta, amarelo/laranja perto do máximo, vermelho ao passar do máximo (gasto sem déficit + treino). Glicemia acima de 200 é vermelho.
- Alimento: tabela própria/TACO → IA conferida com USDA → USDA. Medidas caseiras em `F` e `PESO`.
- Preferir fontes científicas/oficiais e o próprio app calcular (a pessoa não faz conta).

## 6. Serviços externos
Gemini, Groq, Cerebras, Mistral, OpenRouter (IA, com chave da própria pessoa), USDA FoodData Central, Intervals.icu (relógio: relógio → HUAWEI Health → Intervals.icu → app).

## 7. Regras obrigatórias
1. **Nunca** coloque no repositório (que é público) chave de API, token, senha, peso, gordura corporal, glicemia ou qualquer dado pessoal/de saúde. Testes usam só dados inventados.
2. Não peça para ninguém colar chave no chat. Chave se digita no app.
3. Textos em português simples, como para uma criança. Interface simples e intuitiva.
4. Mudança grande de tela: **mostre imagens das opções antes** de programar.
5. Não mude o modo normal ao mexer no modo sem diabetes (e vice-versa).
6. Não prometa que foi testado no iPhone se não foi.
7. Não use lookbehind em regex.

## 8. Como publicar uma versão
1. Edite `index.html`.
2. Suba o número em `const VER=NN` (em `index.html`) **e** em `'ndNN'` (em `sw.js`). Os dois iguais, senão a atualização automática falha.
3. Confira a sintaxe:
   ```
   node -e "const h=require('fs').readFileSync('index.html','utf8');new Function(h.match(/<script>([\s\S]*)<\/script>/)[1]);console.log('ok')"
   node --check sw.js
   ```
4. Teste em navegador com tela 402×812 e dados inventados (ex.: Playwright). Confira: salvar refeição, treino, glicemia, reabrir o app, offline, dados antigos.
5. Trabalhe em uma branch e abra um pull request; só junte na `main` com o OK do dono.
6. Depois de publicar, confirme a versão em Perfil (leva 1 a 2 minutos).

**Testes:** este repositório ainda não tem testes automáticos. Crie os seus antes de mudanças em cálculo ou dados.

## 9. Como voltar atrás
Cada versão é um commit. Use `git revert <commit>` e publique com um número de versão **maior**.
