<?php

// Definições do banco de dados (XAMPP padrão)
$host = 'localhost';
$db_name = 'todo_list';
$username = 'root';
$password = ''; // No XAMPP, senha padrão vazia

try {
    // Criação da conexão usando PDO
    $conn = new PDO("mysql:host=$host;dbname=$db_name", $username, $password);
    
    // Configura o PDO para lançar exceções em caso de erro (bom para debug)
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Define o charset para evitar problemas com acentuação
    $conn->exec("set names utf8mb4");

} catch(PDOException $e) {
    // Se der erro, para tudo e mostra a mensagem
    echo "Erro na conexão: " . $e->getMessage();
    exit;
}
?>