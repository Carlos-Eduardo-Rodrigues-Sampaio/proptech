# PropTech — Gestor de Manutenção de Condomínios

Aplicativo mobile e web de gestão condominial desenvolvido como projeto integrador. Conecta síndicos e moradores em uma plataforma unificada para abertura e acompanhamento de chamados de manutenção, ordens de serviço e administração de usuários e condomínios.

---

## Sobre o Projeto

O **PropTech** é uma plataforma que reúne síndicos (administradores) e moradores de condomínios. O app permite abrir chamados de manutenção, acompanhar o histórico de status, gerenciar ordens de serviço e administrar usuários e condomínios cadastrados.

### Funcionalidades

- Login com autenticação via JWT (token salvo de forma segura no dispositivo)
- Cadastro de novo usuário (morador)
- **Perfil Síndico (ADMIN):**
  - Dashboard com resumo de chamados e ordens de serviço
  - Listagem, atualização de status e exclusão de chamados
  - Gestão de ordens de serviço
  - Gestão de usuários e condomínios
  - Edição de perfil
- **Perfil Morador:**
  - Abertura de chamados de manutenção
  - Acompanhamento do histórico de status dos próprios chamados
  - Edição de perfil

---

## Tecnologias Utilizadas

| Camada | Tecnologia |
|---|---|
| Frontend | React Native com Expo SDK 54 |
| Backend | Java 17 com Spring Boot 3.1 |
| Banco de dados | H2 (em memória) |
| Autenticação | JWT (JSON Web Token) |
| Navegação | React Navigation (Stack + Bottom Tabs) |

---

## Estrutura do Projeto

```
carlos/
├── proptech-backend/    # API REST em Spring Boot
└── proptech-frontend/   # App mobile/web em React Native/Expo
```

---

## Pré-requisitos

- **Node.js** v18 ou superior
- **Java JDK 17** (obrigatório — o Maven deve usar o JDK 17, não versões mais novas)
- **Maven** (ou usar o `mvnw` incluído no projeto)
- **Expo Go** instalado no celular/emulador para testes em dispositivo

---

## Como Rodar o Backend

### Pelo IntelliJ IDEA

1. Abra a pasta `proptech-backend` no IntelliJ
2. Aguarde o Maven baixar as dependências
3. Clique em **Run** no arquivo `ProptechApplication.java`
4. O servidor inicia na porta **8080**

### Pelo Terminal

```bash
cd proptech-backend
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-21.jdk/Contents/Home mvn spring-boot:run
```

> **Atenção:** é necessário usar o JDK 17 ou 21 explicitamente. Versões mais recentes (Java 22+) causam falha no processamento do Lombok.

Quando aparecer no console:
```
✅ Seed concluído! Admin: admin@proptech.com | Moradores: ana@email.com, joao@email.com, maria@email.com | Senha: 123456
Tomcat started on port(s): 8080 (http)
```
o backend está pronto e os dados de teste já foram inseridos.

### Banco de Dados (H2 Console)

O banco é em memória e é populado automaticamente com dados de exemplo ao iniciar.

Acesse o painel pelo navegador:
```
http://localhost:8080/h2-console
```

Configurações de acesso:
- **JDBC URL:** `jdbc:h2:mem:proptechdb`
- **User:** `sa`
- **Password:** *(deixar em branco)*

> **Atenção:** por ser um banco em memória, os dados são apagados toda vez que o backend é reiniciado.

---

## Como Rodar o Frontend

### Instalar dependências (somente na primeira vez)

```bash
cd proptech-frontend
npm install
```

---

### Rodar na Web (navegador)

```bash
npx expo start --web
```

O app abre automaticamente em `http://localhost:8081`.

> O `DataService.js` detecta automaticamente a plataforma — em `web` e iOS usa `localhost:8080`; no emulador Android usa `10.0.2.2:8080`. Nenhuma alteração necessária.

---

### Rodar no Emulador Android (Android Studio)

1. Abra o Android Studio e inicie um AVD (emulador)
2. Inicie o Expo:
   ```bash
   npx expo start
   ```
3. Pressione `a` no terminal para abrir no emulador Android

> O app usa automaticamente `http://10.0.2.2:8080` como endereço do backend no emulador Android.

---

### Rodar no Celular Físico (Expo Go)

1. Instale o app **Expo Go** no celular (Android ou iOS)
2. Certifique-se de que o celular e o computador estão na **mesma rede Wi-Fi**
3. Descubra o IP local do computador:
   - **Mac/Linux:** `ifconfig | grep "inet "` — procure algo como `192.168.x.x`
   - **Windows:** `ipconfig` — procure o *Endereço IPv4*
4. Defina a variável de ambiente antes de iniciar:
   ```bash
   EXPO_PUBLIC_API_URL=http://192.168.x.x:8080/api npx expo start
   ```
5. Escaneie o QR Code que aparecer no terminal com o Expo Go

---

### Limpar cache (se o app travar ou não atualizar)

```bash
npx expo start --clear
```

---

## Como Testar

### Credenciais de Exemplo (já cadastradas no banco)

**Síndico (ADMIN):**
| Campo | Valor |
|---|---|
| Email | `admin@proptech.com` |
| Senha | `123456` |

**Moradores:**
| Nome | Email | Senha |
|---|---|---|
| Ana Morador | `ana@email.com` | `123456` |
| João Silva | `joao@email.com` | `123456` |
| Maria Costa | `maria@email.com` | `123456` |

### Fluxo de Teste

1. **Login como Síndico** — use `admin@proptech.com` / `123456`
2. **Explorar o Dashboard** — visualize resumo de chamados e ordens de serviço
3. **Gerenciar chamados** — atualize status, crie e exclua chamados
4. **Login como Morador** — use `ana@email.com` / `123456`
5. **Abrir um chamado** — toque em "Novo" na tela de Chamados
6. **Cadastrar novo usuário** — acesse "Criar conta" na tela de Login

### Endpoints da API

| Método | Endpoint | Descrição |
|---|---|---|
| `POST` | `/api/auth/login` | Login (retorna JWT) |
| `POST` | `/api/auth/register` | Cadastro de novo usuário |
| `GET` | `/api/chamados` | Lista chamados (filtros: moradorId, status, condominioId) |
| `POST` | `/api/chamados` | Cria novo chamado |
| `PATCH` | `/api/chamados/{id}/status` | Atualiza status do chamado |
| `DELETE` | `/api/chamados/{id}` | Remove chamado |
| `GET` | `/api/usuarios` | Lista usuários (ADMIN) |
| `POST` | `/api/usuarios` | Cria usuário (ADMIN) |
| `PUT` | `/api/usuarios/{id}` | Atualiza usuário |
| `GET` | `/api/ordens-servico` | Lista ordens de serviço |
| `POST` | `/api/ordens-servico` | Cria ordem de serviço (ADMIN) |
| `PUT` | `/api/ordens-servico/{id}` | Atualiza ordem de serviço (ADMIN) |
| `GET` | `/api/condominios` | Lista condomínios (ADMIN) |

---

## Observações

- O banco de dados H2 é reiniciado junto com o backend — todos os cadastros feitos durante o teste são perdidos ao reiniciar o servidor
- O token JWT expira em **24 horas**; após isso é necessário fazer login novamente
- O Maven **deve** ser executado com JDK 17 ou 21 — versões mais recentes (22+) causam incompatibilidade com o Lombok utilizado no projeto
- Para alterar a porta do backend, edite `proptech-backend/src/main/resources/application.properties` e mude `server.port`
"# proptech" 
