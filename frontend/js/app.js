// Endereço da API PHP
// Como estamos em /frontend, subimos um nível (..) e entramos em /backend
const API_URL = '../backend/api/tasks.php';

// Variável global para guardar as tarefas carregadas (ajuda na edição)
let currentTasks = [];

// --- 1. INICIALIZAÇÃO ---
// Quando a página termina de carregar, busca-se as tarefas
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
});

// --- 2. COMUNICAÇÃO COM O BACKEND ---

// BUSCAR (GET)
async function fetchTasks() {
    try {
        const response = await fetch(API_URL);
        const tasks = await response.json();
        currentTasks = tasks; // Guarda na memória
        renderTasks(tasks);
    } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
    }
}

// ADICIONAR (POST)
const form = document.getElementById('form-task');
form.addEventListener('submit', async (e) => {
    e.preventDefault(); // Impede a página de recarregar

    const title = document.getElementById('task-title').value;
    const desc = document.getElementById('task-desc').value;
    const date = document.getElementById('task-date').value;

    const data = { title: title, description: desc, due_date: date };

    try {
        await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify(data)
        });
        
        form.reset(); // Limpa o formulário
        fetchTasks(); // Recarrega a lista
    } catch (error) {
        alert('Erro ao criar tarefa');
    }
});

// DELETAR (DELETE)
async function deleteTask(id) {
    if(!confirm('Tem a certeza que deseja excluir esta tarefa?')) return;

    try {
        // Para DELETE, é enviado o ID na URL
        await fetch(`${API_URL}?id=${id}`, { method: 'DELETE' });
        fetchTasks();
    } catch (error) {
        alert('Erro ao excluir');
    }
}

// ALTERAR STATUS (PUT - Checkbox)
async function toggleTaskStatus(id, currentStatus) {
    const newStatus = currentStatus == 1 ? 0 : 1; // Inverte (se 1 vira 0, se 0 vira 1)
    
    // Encontrando a tarefa original para não perder o título/descrição ao atualizar
    const task = currentTasks.find(t => t.id == id);
    
    const data = {
        id: id,
        title: task.title,
        description: task.description,
        due_date: task.due_date,
        is_completed: newStatus
    };

    await updateTaskRequest(data);
}

// SALVAR EDIÇÃO DO MODAL (PUT - Detalhes)
document.getElementById('btn-save-edit').addEventListener('click', async () => {
    const id = document.getElementById('edit-id').value;
    const title = document.getElementById('edit-title').value;
    const desc = document.getElementById('edit-desc').value;
    const date = document.getElementById('edit-date').value;
    
    // Recupera o status atual para não resetar a tarefa para "pendente" ao editar texto
    const task = currentTasks.find(t => t.id == id);

    const data = {
        id: id,
        title: title,
        description: desc,
        due_date: date,
        is_completed: task.is_completed
    };

    await updateTaskRequest(data);
    
    // Fecha o modal usando o Bootstrap
    const modalEl = document.getElementById('editModal');
    const modal = bootstrap.Modal.getInstance(modalEl);
    modal.hide();
});

// Função auxiliar para updates (usada tanto no checkbox quanto no modal)
async function updateTaskRequest(data) {
    try {
        await fetch(API_URL, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
        fetchTasks();
    } catch (error) {
        alert('Erro ao atualizar');
    }
}

// --- 3. RENDERIZAÇÃO NA TELA ---

function renderTasks(tasks) {
    const pendingList = document.getElementById('pending-list');
    const completedList = document.getElementById('completed-list');
    
    pendingList.innerHTML = '';
    completedList.innerHTML = '';

    // Data de hoje para cálculo de atraso (formato YYYY-MM-DD)
    const today = new Date().toISOString().split('T')[0];

    tasks.forEach(task => {
        const isCompleted = task.is_completed == 1;
        
        // Lógica: Se tiver data, não for concluída e data for menor que hoje -> Atrasada
        let overdueClass = '';
        let dateBadge = '';
        
        if (task.due_date) {
            // Formata data para PT-BR visualmente
            const dateObj = new Date(task.due_date);
            const dateFormatted = dateObj.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
            dateBadge = `<small class="badge bg-light text-dark border ms-2">📅 ${dateFormatted}</small>`;

            if (!isCompleted && task.due_date < today) {
                overdueClass = 'task-overdue'; // Classe vermelha definida no CSS
                dateBadge = `<small class="badge bg-danger text-white ms-2">⚠️ ${dateFormatted}</small>`;
            }
        }

        // Cria o HTML de cada item da lista
        const li = document.createElement('li');
        li.className = `list-group-item d-flex align-items-center justify-content-between ${overdueClass}`;
        
        // Coluna da Esquerda (Checkbox + Texto)
        const leftCol = document.createElement('div');
        leftCol.className = 'd-flex align-items-center flex-grow-1';
        
        // 1. Checkbox (Bolinha)
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'form-check-input me-3';
        check.checked = isCompleted;
        check.onclick = () => toggleTaskStatus(task.id, task.is_completed);

        // 2. Textos (Título e Descrição) - Clicar aqui abre o modal
        const infoDiv = document.createElement('div');
        infoDiv.className = 'cursor-pointer';
        infoDiv.onclick = () => openEditModal(task.id); // Função para abrir modal
        
        const titleClass = isCompleted ? 'completed-text mb-0' : 'mb-0 fw-bold';
        
        infoDiv.innerHTML = `
            <p class="${titleClass}">${task.title} ${dateBadge}</p>
            <small class="text-muted" style="display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden;">
                ${task.description || ''}
            </small>
        `;

        leftCol.appendChild(check);
        leftCol.appendChild(infoDiv);

        // Coluna da Direita (Botão Deletar)
        const btnDelete = document.createElement('button');
        btnDelete.className = 'btn btn-outline-danger btn-sm ms-2 btn-delete';
        btnDelete.innerHTML = '🗑️';
        btnDelete.onclick = () => deleteTask(task.id);

        li.appendChild(leftCol);
        li.appendChild(btnDelete);

        // Decide em qual lista jogar
        if (isCompleted) {
            completedList.appendChild(li);
        } else {
            pendingList.appendChild(li);
        }
    });
}

// Preenche o modal com os dados da tarefa clicada
function openEditModal(id) {
    const task = currentTasks.find(t => t.id == id);
    if (!task) return;

    document.getElementById('edit-id').value = task.id;
    document.getElementById('edit-title').value = task.title;
    document.getElementById('edit-desc').value = task.description;
    document.getElementById('edit-date').value = task.due_date;

    // Abre o modal usando Bootstrap
    const modalEl = document.getElementById('editModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
}