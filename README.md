# 📋 Todo List App (PHP + MySQL + JS)

Uma aplicação de gerenciamento de tarefas desenvolvida com foco em arquitetura limpa, separação de responsabilidades (Frontend vs Backend) e usabilidade. O projeto utiliza uma API RESTful em PHP puro para comunicação com banco de dados MySQL e uma interface responsiva com HTML5, CSS3 (Bootstrap) e JavaScript moderno (Fetch API).

## 🚀 Funcionalidades

* **CRUD Completo:** Criação, Leitura, Atualização e Exclusão de tarefas.
    * **POST:** Criação de tarefas (Título, Descrição e Data).
    * **GET:** Listagem automática ao abrir a página.
    * **DELETE:** Remoção de tarefas do banco.
    * **PUT:** Edição de conteúdo e marcação de "Concluído".
* **Status de Conclusão:** Checkbox interativo para marcar tarefas como pendentes ou realizadas.
* **Edição Detalhada:** Modal (pop-up) para editar título, descrição e datas sem recarregar a página.
* **Gestão Visual:**
    * Tarefas concluídas são movidas para uma lista separada e riscadas.
    * **Alerta de Atraso:** Tarefas pendentes com data vencida ficam automaticamente com fundo vermelho.
* **Arquitetura Organizada:** Código estruturado em pastas de Backend (API) e Frontend (Cliente).

---

## 🛠️ Tecnologias Utilizadas

* **Backend:** PHP (PDO para segurança no banco de dados).
* **Database:** MySQL / MariaDB.
* **Frontend:** HTML5, CSS3.
* **Framework CSS:** Bootstrap 5 (para responsividade e componentes visuais).
* **Scripting:** JavaScript (Vanilla JS - sem frameworks pesados, uso de `async/await` e `fetch`).
* **Servidor:** Apache (via XAMPP).

---

## 📂 Estrutura do Projeto

O projeto foi desenhado para simular um ambiente profissional onde cliente e servidor estão desacoplados:

``` text
todo-app/
├── backend/               # LÓGICA DO SERVIDOR
│   ├── config/
│   │   └── database.php   # Conexão segura com MySQL usando PDO
│   └── api/
│       └── tasks.php      # Endpoints da API (recebe requisições HTTP)
│
├── frontend/              # INTERFACE DO USUÁRIO
│   ├── css/
│   │   └── style.css      # Estilização personalizada (ex: cor de atraso)
│   ├── js/
│   │   └── app.js         # Lógica do cliente (Fetch API, DOM)
│   └── index.html         # Estrutura visual principal
│
└── README.md              # Documentação do projeto
```

---

## 🧠 Como Funciona (Arquitetura)
**1. Backend (API PHP)**
O arquivo `api/tasks.php` atua como o controlador central. Ele verifica o **Método HTTP** da requisição para decidir a ação:

* **GET:** Consulta o banco (`SELECT`) e retorna um JSON com a lista de tarefas, ordenadas por status e data de criação.
* **POST:** Recebe um JSON, sanitiza os dados (proteção contra XSS) e insere (`INSERT`) no banco.
* **PUT:** Atualiza (`UPDATE`) uma tarefa existente. É usado tanto para editar texto quanto para marcar o checkbox de "concluído".
* **DELETE:** Remove (`DELETE`) uma tarefa baseada no ID recebido via URL.

**2. Banco de Dados**
A conexão (`database.php`) utiliza **PDO**, garantindo tratamento de erros com `try/catch` e prevenindo SQL Injection através de `Prepared Statements`.

**3. Frontend (JavaScript)**
O arquivo `app.js` gerencia toda a interatividade sem recarregar a página (SPA feeling):

* **Fetch API:** Faz as chamadas assíncronas para o backend.
* **Renderização Dinâmica:** A função `renderTasks()` limpa e recria a lista HTML sempre que há mudanças, aplicando classes CSS condicionais (como a cor vermelha para datas vencidas).
* **Event Listeners:** Capturam cliques em botões, envio de formulários e abertura do Modal de edição.

**4. Decisões Técnicas**
* **Rotas:** Optei por utilizar *Query Parameters* (ex: `?id=1`) para garantir que o projeto rode em qualquer instalação padrão do XAMPP sem necessidade de configuração de reescrita de URL (`.htaccess`), facilitando a execução conforme solicitado no desafio.
* **Arquitetura:** Separação estrita entre `backend/` (lógica) e `frontend/` (visual) para demonstrar clareza e organização.

---

## 📝 Instruções de Execução (XAMPP)
Para rodar este projeto em sua máquina local:

**Passo 1: Configurar o Ambiente**
1. Instale e abra o **XAMPP**.
2. Inicie os módulos **Apache** e **MySQL** no painel de controle.

**Passo 2: Banco de Dados**
1. Acesse, pelo seu navegador: `http://localhost/phpmyadmin`.
2. Vá na aba "SQL" e execute o seguinte script para criar o banco e a tabela:

``` sql
CREATE DATABASE todo_list CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE todo_list;

CREATE TABLE tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_completed TINYINT(1) DEFAULT 0,
    due_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Passo 3: Instalação dos Arquivos**
1. Navegue até a pasta de instalação do XAMPP (geralmente `C:\xampp\htdocs`).
2. Crie uma pasta chamada `todo-app`.
3. Coloque os arquivos do projeto dentro dela respeitando a estrutura de pastas mencionada acima.

**Passo 4: Rodar**
1. Abra seu navegador.
2. Acesse: `http://localhost/todo-app/frontend/`
3. Pronto! A aplicação deve estar rodando.

---

## 🔍 Detalhes de Implementação (Highlights)
* **Tratamento de Datas:** O sistema compara a data da tarefa com a data atual do sistema (`new Date()`). Se `due_date < hoje` e a tarefa não estiver concluída, aplica-se a classe `.task-overdue`.

* **Modal de Edição:** Foi Utilizado o componente Modal do Bootstrap, manipulado via JavaScript para carregar os dados da tarefa específica antes de abrir a janela.

---

**Autor:** Bruno Barbosa.