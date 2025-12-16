<?php

// 1. Configurações de Cabeçalho (Headers)
// Permite que o navegador entenda que a resposta é um JSON
header("Content-Type: application/json; charset=UTF-8");
// Permite requisições de outras origens (CORS) para separar Front e Back
header("Access-Control-Allow-Origin: *"); 
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// 2. Incluir a conexão com o banco
include_once '../config/database.php';

// 3. Identificar o método da requisição (GET, POST, PUT ou DELETE)
$method = $_SERVER['REQUEST_METHOD'];

// Para métodos PUT e POST (JSON), lemos os dados da entrada
$inputData = json_decode(file_get_contents("php://input"), true);

switch ($method) {
    
    // --- LEITURA (READ) ---
    case 'GET':
        // Busca todas as tarefas, ordenando da mais recente para a mais antiga
        $query = "SELECT * FROM tasks ORDER BY is_completed ASC, created_at DESC";
        $stmt = $conn->prepare($query);
        $stmt->execute();
        
        // Transforma o resultado do banco em um array PHP
        $tasks = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        // Devolve como JSON para o frontend
        echo json_encode($tasks);
        break;

    // --- CRIAÇÃO (CREATE) ---
    case 'POST':
        if (!empty($inputData['title'])) {
            $query = "INSERT INTO tasks (title, description, due_date) VALUES (:title, :description, :due_date)";
            $stmt = $conn->prepare($query);

            // Limpa e vincula os dados para evitar injeção de SQL
            $title = htmlspecialchars(strip_tags($inputData['title']));
            $desc  = isset($inputData['description']) ? htmlspecialchars(strip_tags($inputData['description'])) : '';
            $date  = isset($inputData['due_date']) ? $inputData['due_date'] : null;

            $stmt->bindParam(':title', $title);
            $stmt->bindParam(':description', $desc);
            $stmt->bindParam(':due_date', $date);

            if ($stmt->execute()) {
                http_response_code(201); // 201 = Criado
                echo json_encode(["message" => "Tarefa criada com sucesso!"]);
            } else {
                http_response_code(503); // Erro de serviço
                echo json_encode(["message" => "Não foi possível criar a tarefa."]);
            }
        } else {
            http_response_code(400); // Bad Request
            echo json_encode(["message" => "Dados incompletos. O título é obrigatório."]);
        }
        break;

    // --- ATUALIZAÇÃO (UPDATE) ---
    case 'PUT':
        // O PUT serve tanto para editar texto quanto para marcar como concluída
        if (!empty($inputData['id'])) {
            // Montada a query dinamicamente dependendo do que for enviado
            $query = "UPDATE tasks SET 
                      title = :title, 
                      description = :description, 
                      due_date = :due_date,
                      is_completed = :is_completed 
                      WHERE id = :id";
            
            $stmt = $conn->prepare($query);

            $id          = htmlspecialchars(strip_tags($inputData['id']));
            $title       = htmlspecialchars(strip_tags($inputData['title']));
            $desc        = htmlspecialchars(strip_tags($inputData['description']));
            $date        = $inputData['due_date']; // Datas geralmente não precisam de strip_tags se validadas, mas aqui aceito string
            $is_completed = $inputData['is_completed'];

            $stmt->bindParam(':id', $id);
            $stmt->bindParam(':title', $title);
            $stmt->bindParam(':description', $desc);
            $stmt->bindParam(':due_date', $date);
            $stmt->bindParam(':is_completed', $is_completed);

            if ($stmt->execute()) {
                echo json_encode(["message" => "Tarefa atualizada."]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Erro ao atualizar."]);
            }
        }
        break;

    // --- EXCLUSÃO (DELETE) ---
    case 'DELETE':
        // O ID pode vir na URL (?id=1) ou no corpo JSON. É priorizada a URL para DELETE.
        $id = isset($_GET['id']) ? $_GET['id'] : (isset($inputData['id']) ? $inputData['id'] : null);

        if (!empty($id)) {
            $query = "DELETE FROM tasks WHERE id = :id";
            $stmt = $conn->prepare($query);
            $stmt->bindParam(':id', $id);

            if ($stmt->execute()) {
                echo json_encode(["message" => "Tarefa excluída."]);
            } else {
                http_response_code(503);
                echo json_encode(["message" => "Erro ao excluir."]);
            }
        }
        break;
}
?>