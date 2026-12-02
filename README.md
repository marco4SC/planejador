# Planejador Financeiro: web app para iPhone

Funciona como app: ícone na Tela de Início, tela cheia, offline, modo escuro automático e dados salvos no aparelho.

## 1. Publicar (grátis, com HTTPS)
O iPhone só instala web apps servidos por **HTTPS**. O jeito mais simples é o GitHub Pages:
1. Crie um repositório no GitHub (ex.: `planejador`) e envie **todos os arquivos desta pasta** (index.html, sw.js, manifest.webmanifest e a pasta icons).
2. No repositório: **Settings → Pages → Branch: main / root → Save**.
3. Em 1 ou 2 minutos fica em `https://SEU-USUARIO.github.io/planejador/`.

Também funciona no Netlify ou no Vercel (arraste a pasta no site).

## 2. Instalar no iPhone
1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar** (quadrado com seta) → **Adicionar à Tela de Início** → **Adicionar**.
3. Abra pelo ícone **Planejador**.

## Seus dados
- Ficam só no iPhone. Instalado na Tela de Início, o iOS não apaga os dados por inatividade (no Safari comum ele pode apagar após 7 dias sem uso).
- **Ajustes → Fazer backup** abre a folha de compartilhamento: salve em **Arquivos / iCloud Drive**.
- **Restaurar backup** aceita o `.json` deste app e também os arquivos `.planejador` do app de Mac.
- **Exportar planilha** gera um CSV para Numbers ou Excel.

## Acessibilidade
VoiceOver (gráficos com descrição e análise em texto), Texto Grande, modo escuro, botões de 44 pt, áreas seguras do iPhone (notch e Dynamic Island).

## Modo inteligente (opcional)
Em **Ajustes**, cole uma chave da API da Anthropic. Ela fica só no aparelho e é enviada direto para a Anthropic.
Use uma chave com limite de gastos. Sem chave, o modo básico funciona offline.

## Atualizar
Envie os arquivos novos para o repositório. O app busca a versão nova na próxima vez que abrir com internet.
