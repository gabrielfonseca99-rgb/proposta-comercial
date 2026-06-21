### 1. criar_usuario.php (COMPLETO)
Crie ou atualize o arquivo `criar_usuario.php` na sua hospedagem com o código abaixo:

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
if (!isset($data->email) || !isset($data->password)) {
    echo json_encode(["erro" => "Dados insuficientes (email/senha)"]);
    exit;
}

$email = $data->email;
$name = $data->name ?? '';
$password = password_hash($data->password, PASSWORD_DEFAULT);
$role = $data->role ?? 'CONSULTANT';
// Adicionando a captura do avatar_url que foi enviado do frontend
$avatarUrl = $data->avatarUrl ?? '';

try {
    // 💡 INCLUINDO avatar_url APÓS CRIAR A COLUNA NO BANCO
    $stmt = $pdo->prepare("INSERT INTO profiles (id, email, password, full_name, role, avatar_url) VALUES (UUID(), ?, ?, ?, ?, ?)");
    $stmt->execute([$email, $password, $name, $role, $avatarUrl]);
    
    echo json_encode(["success" => true, "message" => "Usuário criado com sucesso na tabela profiles"]);
} catch (PDOException $e) {
    if ($e->getCode() == 23000) { 
        echo json_encode(["erro" => "Este email já está cadastrado"]);
    } else {
        echo json_encode(["erro" => "Erro ao criar: " . $e->getMessage()]);
    }
}
?>
```

### 2. listar_usuarios.php (COMPLETO)
Crie ou atualize o arquivo correspondente para a listagem:

```php
<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

require_once 'db.php';

try {
    // 💡 Busca as colunas incluindo avatar_url para exibir a foto e ordena por criação
    $stmt = $pdo->query("SELECT id, full_name as name, email, role, avatar_url, created_at FROM profiles ORDER BY created_at DESC");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($users);
} catch (Exception $e) {
    echo json_encode(['erro' => 'Erro: ' . $e->getMessage()]);
}
?>
```

---

### ARQUIVOS PARA AS CONFIGURAÇÕES SINCRONIZADAS ("Data tal")

Para sincronizar as configurações (valores, taxas) entre Portugal e Itália, você precisará adicionar dois novos `.php` no seu servidor e uma nova tabela no banco de dados.

**Passo A: SQL para criar a tabela de configurações no seu banco de dados**
Rode este comando no seu phpMyAdmin / DBeaver:

```sql
CREATE TABLE IF NOT EXISTS system_configs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    config_data JSON NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO system_configs (id, config_data) VALUES (1, '{}') ON DUPLICATE KEY UPDATE id=id;
```

**Passo B: ler_configuracoes.php**
Salve este arquivo no seu servidor:

```php
<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json');

require_once 'db.php';

try {
    $stmt = $pdo->query("SELECT config_data FROM system_configs WHERE id = 1");
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if ($row && $row['config_data']) {
        echo $row['config_data']; // Já retorna o JSON puro
    } else {
        echo json_encode(['isMultiCompany' => true, 'companies' => []]);
    }
} catch (Exception $e) {
    echo json_encode(['erro' => 'Erro: ' . $e->getMessage()]);
}
?>
```

**Passo C: salvar_configuracoes.php**
Salve este arquivo no seu servidor:

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["erro" => "Método não permitido"]);
    exit;
}

require_once 'db.php';

$jsonInput = file_get_contents("php://input");
$data = json_decode($jsonInput);

if (!$data) {
    echo json_encode(["erro" => "Nenhum dado recebido"]);
    exit;
}

try {
    // Atualiza a linha com id=1 na tabela
    $stmt = $pdo->prepare("UPDATE system_configs SET config_data = ? WHERE id = 1");
    $stmt->execute([$jsonInput]);
    
    echo json_encode(["success" => true, "message" => "Configurações atualizadas."]);
} catch (Exception $e) {
    echo json_encode(["erro" => "Erro ao salvar: " . $e->getMessage()]);
}
?>
```
