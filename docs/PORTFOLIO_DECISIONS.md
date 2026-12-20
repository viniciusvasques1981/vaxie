# Vaxie — Registro de Decisões Estratégicas para Portfólio (2022 → 2026)

> Documento de apoio para atualização do case **Vaxie** no portfólio, registrando a evolução do produto diante do avanço do **Meu SUS Digital** e as decisões de arquitetura, UX e navegação adotadas.

---

## 1. Mudança de Cenário: O Avanço do App do SUS
Quando o Vaxie foi concebido em **2022** (certificação UX do Google), o ConecteSUS ainda enfrentava falhas de integração, atrasos no registro de doses e foco quase exclusivo na COVID-19.

Nos últimos anos, o aplicativo oficial do governo (**Meu SUS Digital**) evoluiu significativamente na centralização da caderneta nacional básica no Brasil. Diante disso, competir frente a frente como "mais um app genérico de carteira de vacinação" faria o Vaxie virar um **coadjuvante redundante** para o cidadão brasileiro.

### Decisão Estratégica: De "Substituto" para "Complemento de Lacunas"
Em vez de encerrar o projeto ou insistir em replicar o básico que o SUS já entrega, o Vaxie foi reposicionado para **cobrir exatamente os gaps que o app oficial do SUS não cumpre**:

1. **Gap de Viagem Internacional (Requisitos por País):**
   - O app do SUS registra o que você tomou no Brasil, mas não orienta sobre o que cada país exige ou recomenda na imigração (ex.: Febre Amarela / CIVP, regras sanitárias, quarentena).
   - O Vaxie cruza o histórico do usuário com regras internacionais por país e região.
2. **Linha do Tempo Longitudinal do PNI 2026 ("Você está aqui"):**
   - Transforma os PDFs estáticos do Calendário Nacional de Vacinação (Criança, Adolescente/Jovem, Adulto, Gestante e Idoso) em uma **linha do tempo única do nascimento até a terceira idade**, calculando a idade exata do perfil e destacando o marco **"Você está aqui"**.
3. **Educação Clara ("O que cada vacina faz"):**
   - Aba dedicada (**Guia**) explicando em linguagem acessível quais doenças cada vacina evita, esquema de doses e reações esperadas — reduzindo hesitação e dúvidas comuns na UBS.
4. **Localizador Rápido de Postos de Saúde (UBS):**
   - Busca direta por cidade/bairro com abertura de rota no mapa e contato da unidade.
5. **Gestão Multi-Perfil & Portabilidade (Mães, Cuidadores e Pacientes):**
   - Permite gerenciar dependentes (bebês, idosos) e importar dados de saúde do **Apple Saúde (iOS)** / **Health Connect (Android)**, além de backup via foto/OCR offline.

---

## 3. Decisões Recentes de Produto, Idioma e Navegação (Dez/2026)

| Decisão | O que mudou | Por quê |
| :--- | :--- | :--- |
| **Foco 100% Brasil (`pt-BR`)** | Remoção das versões em inglês e espanhol e dos seletores de idioma | Priorizar a jornada real do usuário brasileiro com terminologia do PNI/SUS sem ruído visual |
| **Nova ordem de navegação** | Barra reorganizada para: **Vacinas → Alertas → Guia → Postos → Viagem** | Mostrar primeiro o que importa no dia a dia no Brasil (ver vacinas e ciclo PNI, entender o que a vacina faz, achar um posto) e deixar o planejamento de viagem ao final |
| **Linha do Tempo PNI 2026** | Integração dos 5 calendários oficiais 2026 com marcador automático **"Você está aqui"** | Dar visão imediata de passado, fase atual e próximos ciclos (0 meses a 60+ anos + gestação) |
| **Refinamento de Design & Motion** | Aplicação das 7 skills de design (`interface-review`, `better-layout`, `better-accessibility`, `emil-design-eng`, `animate`, `animation-systems`, `web-design-engineer`) | Garantir alvos de toque de `44px+`, focus trap em bottom sheets, paralaxe GPU-acelerada nas imagens hero e suporte completo a `prefers-reduced-motion` |

---

## 4. Texto Pronto para Atualizar o Portfólio (Resumo de Case)

> **Por que o Vaxie evoluiu além da ideia original (2022 → 2026)**  
> Entre 2022 e 2026, o aplicativo oficial do SUS (**Meu SUS Digital**) avançou muito na digitalização da caderneta básica no Brasil — o que naturalmente colocaria qualquer carteira vacinal genérica no papel de coadjuvante.  
>  
> Em vez de competir pelo mesmo espaço, reposicionei o Vaxie para atuar nas **lacunas que o app governamental ainda não resolve**: planejamento sanitário para viagens internacionais por país, linha do tempo longitudinal do PNI do nascimento à terceira idade com marcador **"Você está aqui"**, guia claro explicando o que cada vacina faz, localizador rápido de postos de saúde e gestão multi-perfil para mães e cuidadores.  
>  
> Na etapa de produto em React/PWA, priorizei integralmente a experiência brasileira (`pt-BR`) e reorganizei a navegação pela ordem real de valor no dia a dia: **Vacinas e Ciclo → Alertas → Guia de Vacinas → Postos de Saúde → Viagem**.
